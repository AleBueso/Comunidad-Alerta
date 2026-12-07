/* =========================================================
   COMUNIDAD ALERTA
   FRONTEND PRINCIPAL - DASHBOARD
========================================================= */


/* =========================================================
   AUTENTICACIÓN
========================================================= */

const token = localStorage.getItem("token");
const usuarioGuardado = localStorage.getItem("usuario");

let usuarioSesion = null;


if (!token || !usuarioGuardado) {

    cerrarSesionYRedirigir();

} else {

    try {

        usuarioSesion = JSON.parse(usuarioGuardado);

    } catch (error) {

        cerrarSesionYRedirigir();

    }

}


/* =========================================================
   ELEMENTOS DE USUARIO
========================================================= */

const nombreUsuario =
    document.getElementById("nombreUsuario");

const rolUsuario =
    document.getElementById("rolUsuario");

const nombreUsuarioMobile =
    document.getElementById("nombreUsuarioMobile");

const rolUsuarioMobile =
    document.getElementById("rolUsuarioMobile");

const avatarUsuario =
    document.querySelector(".avatar-usuario");

const btnCerrarSesion =
    document.getElementById("btnCerrarSesion");

const btnCerrarSesionMobile =
    document.getElementById("btnCerrarSesionMobile");


/* =========================================================
   ESTADÍSTICAS
========================================================= */

const statTotalReportes =
    document.getElementById("statTotalReportes");

const statCriticos =
    document.getElementById("statCriticos");

const statResueltos =
    document.getElementById("statResueltos");

const statMisReportes =
    document.getElementById("statMisReportes");


/* =========================================================
   FORMULARIO
========================================================= */

const formReporte =
    document.getElementById("formReporte");

const categoriaSelect =
    document.getElementById("categoria");

const mensaje =
    document.getElementById("mensaje");

const btnEnviar =
    document.getElementById("btnEnviar");


/* =========================================================
   MAPA
========================================================= */

const btnMiUbicacion =
    document.getElementById("btnMiUbicacion");

const latitudInput =
    document.getElementById("latitud");

const longitudInput =
    document.getElementById("longitud");

const estadoUbicacion =
    document.getElementById("estadoUbicacion");

const coordenadasSeleccionadas =
    document.getElementById("coordenadasSeleccionadas");


/* =========================================================
   EVIDENCIA
========================================================= */

const evidenciaInput =
    document.getElementById("evidencia");

const contenedorVistaPrevia =
    document.getElementById("contenedorVistaPrevia");

const imagenVistaPrevia =
    document.getElementById("imagenVistaPrevia");

const btnQuitarEvidencia =
    document.getElementById("btnQuitarEvidencia");


/* =========================================================
   REPORTES
========================================================= */

const listaReportes =
    document.getElementById("listaReportes");

const btnActualizar =
    document.getElementById("btnActualizar");

const btnTodosReportes =
    document.getElementById("btnTodosReportes");

const btnMisReportes =
    document.getElementById("btnMisReportes");

const menuMisReportes =
    document.getElementById("menuMisReportes");

const reportesSection =
    document.getElementById("reportesSection");


let vistaReportes = "todos";


/* =========================================================
   NAVEGACIÓN
========================================================= */

const navItems =
    document.querySelectorAll(".nav-item");

const mobileNavItems =
    document.querySelectorAll(".mobile-nav-item");


/* =========================================================
   MAPA LEAFLET
========================================================= */

const mapa = L.map("map").setView(
    [15.2, -86.5],
    7
);


L.tileLayer(
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        maxZoom: 19,

        attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }
).addTo(mapa);


const capaReportes =
    L.layerGroup().addTo(mapa);


let marcadorSeleccion = null;


/* =========================================================
   SELECCIONAR UBICACIÓN EN EL MAPA
========================================================= */

mapa.on(
    "click",
    function (evento) {

        seleccionarUbicacion(
            evento.latlng.lat,
            evento.latlng.lng
        );

    }
);


function seleccionarUbicacion(
    latitud,
    longitud,
    centrar = false
) {

    latitudInput.value =
        Number(latitud).toFixed(7);

    longitudInput.value =
        Number(longitud).toFixed(7);


    if (marcadorSeleccion) {

        marcadorSeleccion.setLatLng(
            [
                latitud,
                longitud
            ]
        );

    } else {

        marcadorSeleccion =
            L.marker(
                [
                    latitud,
                    longitud
                ],
                {
                    draggable: true
                }
            )
                .addTo(mapa);


        marcadorSeleccion.bindPopup(
            "Ubicación seleccionada para el nuevo reporte"
        );


        marcadorSeleccion.on(
            "dragend",
            function () {

                const posicion =
                    marcadorSeleccion.getLatLng();


                seleccionarUbicacion(
                    posicion.lat,
                    posicion.lng
                );

            }
        );

    }


    marcadorSeleccion.openPopup();


    estadoUbicacion.textContent =
        "Ubicación seleccionada";


    coordenadasSeleccionadas.textContent =
        `Latitud: ${Number(latitud).toFixed(6)} | Longitud: ${Number(longitud).toFixed(6)}`;


    if (centrar) {

        mapa.setView(
            [
                latitud,
                longitud
            ],
            16
        );

    }

}


/* =========================================================
   GEOLOCALIZACIÓN
   ANDROID: CAPACITOR GEOLOCATION
   WEB: NAVIGATOR.GEOLOCATION
========================================================= */

if (btnMiUbicacion) {

    btnMiUbicacion.addEventListener(
        "click",
        async function () {

            btnMiUbicacion.disabled = true;

            btnMiUbicacion.textContent =
                "Buscando ubicación...";


            estadoUbicacion.textContent =
                "Obteniendo ubicación del dispositivo...";


            try {

                /* =========================================
                   DETECTAR CAPACITOR / ANDROID
                ========================================== */

                const capacitor =
                    window.Capacitor;


                const esAndroidNativo =
                    capacitor &&
                    typeof capacitor.isNativePlatform === "function" &&
                    capacitor.isNativePlatform();


                const geolocationNativa =
                    capacitor &&
                    capacitor.Plugins &&
                    capacitor.Plugins.Geolocation;


                /* =========================================
                   ANDROID NATIVO
                ========================================== */

                if (
                    esAndroidNativo &&
                    geolocationNativa
                ) {

                    console.log(
                        "Usando geolocalización nativa de Capacitor"
                    );


                    /* -----------------------------------------
                       REVISAR PERMISOS
                    ------------------------------------------ */

                    let permisos =
                        await geolocationNativa.checkPermissions();


                    console.log(
                        "Permisos actuales:",
                        permisos
                    );


                    const permisoPreciso =
                        permisos.location;


                    const permisoAproximado =
                        permisos.coarseLocation;


                    /* -----------------------------------------
                       SOLICITAR PERMISOS
                    ------------------------------------------ */

                    if (
                        permisoPreciso !== "granted" &&
                        permisoAproximado !== "granted"
                    ) {

                        permisos =
                            await geolocationNativa.requestPermissions({
                                permissions: [
                                    "location",
                                    "coarseLocation"
                                ]
                            });


                        console.log(
                            "Permisos después de solicitar:",
                            permisos
                        );

                    }


                    /* -----------------------------------------
                       VALIDAR PERMISO
                    ------------------------------------------ */

                    if (
                        permisos.location !== "granted" &&
                        permisos.coarseLocation !== "granted"
                    ) {

                        throw new Error(
                            "Debes permitir el acceso a la ubicación para utilizar esta función."
                        );

                    }


                    /* -----------------------------------------
                       OBTENER GPS
                    ------------------------------------------ */

                    const posicion =
                        await geolocationNativa.getCurrentPosition({

                            enableHighAccuracy: true,

                            timeout: 20000,

                            maximumAge: 0

                        });


                    if (
                        !posicion ||
                        !posicion.coords
                    ) {

                        throw new Error(
                            "El teléfono no devolvió coordenadas."
                        );

                    }


                    const latitud =
                        posicion.coords.latitude;


                    const longitud =
                        posicion.coords.longitude;


                    console.log(
                        "Ubicación Android:",
                        latitud,
                        longitud
                    );


                    seleccionarUbicacion(
                        latitud,
                        longitud,
                        true
                    );


                    estadoUbicacion.textContent =
                        "Ubicación obtenida correctamente";


                    limpiarMensaje();


                    return;

                }


                /* =========================================
                   NAVEGADOR WEB / PWA
                ========================================== */

                console.log(
                    "Usando geolocalización del navegador"
                );


                if (!navigator.geolocation) {

                    throw new Error(
                        "Tu dispositivo o navegador no permite obtener la ubicación."
                    );

                }


                const posicionWeb =
                    await new Promise(
                        function (resolve, reject) {

                            navigator.geolocation.getCurrentPosition(

                                resolve,

                                reject,

                                {
                                    enableHighAccuracy: true,

                                    timeout: 20000,

                                    maximumAge: 0
                                }

                            );

                        }
                    );


                seleccionarUbicacion(
                    posicionWeb.coords.latitude,
                    posicionWeb.coords.longitude,
                    true
                );


                estadoUbicacion.textContent =
                    "Ubicación obtenida correctamente";


                limpiarMensaje();


            } catch (error) {

                console.error(
                    "Error obteniendo ubicación:",
                    error
                );


                let mensajeError =
                    "No se pudo obtener tu ubicación.";


                /*
                    Errores típicos del navegador
                */

                if (
                    error &&
                    error.code === 1
                ) {

                    mensajeError =
                        "El permiso de ubicación fue rechazado.";

                } else if (
                    error &&
                    error.code === 2
                ) {

                    mensajeError =
                        "No se pudo determinar tu ubicación. Verifica que el GPS esté activado.";

                } else if (
                    error &&
                    error.code === 3
                ) {

                    mensajeError =
                        "La búsqueda de tu ubicación tardó demasiado. Intenta nuevamente.";

                } else if (
                    error &&
                    error.message
                ) {

                    mensajeError =
                        error.message;

                }


                estadoUbicacion.textContent =
                    "Ubicación no disponible";


                mostrarError(
                    `${mensajeError} También puedes seleccionar la ubicación manualmente en el mapa.`
                );


            } finally {

                btnMiUbicacion.disabled =
                    false;


                btnMiUbicacion.textContent =
                    "Usar mi ubicación";

            }

        }
    );

}


/* =========================================================
   VISTA PREVIA DE EVIDENCIA
========================================================= */

if (evidenciaInput) {

    evidenciaInput.addEventListener(
        "change",
        function () {

            const archivo =
                evidenciaInput.files[0];


            if (!archivo) {

                limpiarVistaEvidencia();

                return;

            }


            const tiposPermitidos = [
                "image/jpeg",
                "image/png",
                "image/webp"
            ];


            if (
                !tiposPermitidos.includes(
                    archivo.type
                )
            ) {

                mostrarError(
                    "Solo se permiten fotografías JPG, PNG o WEBP."
                );


                evidenciaInput.value = "";


                limpiarVistaEvidencia();

                return;

            }


            const maximo =
                5 * 1024 * 1024;


            if (
                archivo.size >
                maximo
            ) {

                mostrarError(
                    "La fotografía no puede superar los 5 MB."
                );


                evidenciaInput.value = "";


                limpiarVistaEvidencia();

                return;

            }


            const urlTemporal =
                URL.createObjectURL(
                    archivo
                );


            imagenVistaPrevia.src =
                urlTemporal;


            contenedorVistaPrevia
                .classList
                .remove("oculto");


            limpiarMensaje();

        }
    );

}


/* =========================================================
   QUITAR EVIDENCIA
========================================================= */

if (btnQuitarEvidencia) {

    btnQuitarEvidencia.addEventListener(
        "click",
        function () {

            evidenciaInput.value = "";


            limpiarVistaEvidencia();

        }
    );

}


function limpiarVistaEvidencia() {

    if (
        !imagenVistaPrevia ||
        !contenedorVistaPrevia
    ) {

        return;

    }


    const urlActual =
        imagenVistaPrevia
            .getAttribute("src");


    if (
        urlActual &&
        urlActual.startsWith("blob:")
    ) {

        URL.revokeObjectURL(
            urlActual
        );

    }


    imagenVistaPrevia
        .removeAttribute("src");


    contenedorVistaPrevia
        .classList
        .add("oculto");

}


/* =========================================================
   VERIFICAR SESIÓN
========================================================= */

async function verificarSesion() {

    try {

        const respuesta =
            await fetch(
                "/api/auth/me",
                {
                    headers: {

                        Authorization:
                            `Bearer ${token}`

                    },

                    cache:
                        "no-store"
                }
            );


        if (!respuesta.ok) {

            throw new Error(
                "Sesión no válida"
            );

        }


        mostrarUsuario();


        return true;

    } catch (error) {

        console.error(
            "Sesión inválida:",
            error
        );


        cerrarSesionYRedirigir();


        return false;

    }

}


/* =========================================================
   MOSTRAR USUARIO
========================================================= */

function mostrarUsuario() {

    if (!usuarioSesion) {

        return;

    }


    const nombre =
        usuarioSesion.nombre ||
        "Usuario";


    const rol =
        usuarioSesion.rol ||
        "Ciudadano";


    if (nombreUsuario) {

        nombreUsuario.textContent =
            nombre;

    }


    if (rolUsuario) {

        rolUsuario.textContent =
            rol;

    }


    if (nombreUsuarioMobile) {

        nombreUsuarioMobile.textContent =
            nombre;

    }


    if (rolUsuarioMobile) {

        rolUsuarioMobile.textContent =
            rol;

    }


    if (avatarUsuario) {

        avatarUsuario.textContent =
            nombre
                .trim()
                .charAt(0)
                .toUpperCase();

    }

}


/* =========================================================
   VERIFICAR ADMINISTRADOR
========================================================= */

function esAdministrador() {

    if (!usuarioSesion) {

        return false;

    }


    return (
        normalizarComparacion(
            usuarioSesion.rol
        ) ===
        "ADMINISTRADOR"
    );

}


/* =========================================================
   CERRAR SESIÓN
========================================================= */

if (btnCerrarSesion) {

    btnCerrarSesion.addEventListener(
        "click",
        function () {

            const confirmar =
                window.confirm(
                    "¿Deseas cerrar sesión?"
                );


            if (!confirmar) {

                return;

            }


            cerrarSesionYRedirigir();

        }
    );

}


if (btnCerrarSesionMobile) {

    btnCerrarSesionMobile.addEventListener(
        "click",
        function () {

            const confirmar =
                window.confirm(
                    "¿Deseas cerrar sesión?"
                );


            if (!confirmar) {

                return;

            }


            cerrarSesionYRedirigir();

        }
    );

}


function cerrarSesionYRedirigir() {

    localStorage.removeItem("token");

    localStorage.removeItem("usuario");

    sessionStorage.clear();


    window.location.replace("/");

}


/* =========================================================
   CARGAR CATEGORÍAS
========================================================= */

async function cargarCategorias() {

    try {

        const respuesta =
            await fetch(
                "/api/categorias",
                {
                    cache:
                        "no-store"
                }
            );


        if (!respuesta.ok) {

            throw new Error(
                "No se pudieron cargar las categorías."
            );

        }


        const resultado =
            await respuesta.json();


        categoriaSelect.innerHTML =
            '<option value="">Seleccione una categoría</option>';


        resultado.datos.forEach(
            function (categoria) {

                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    categoria.id;


                option.textContent =
                    `${categoria.nombre} - Riesgo ${categoria.nivelRiesgo}`;


                categoriaSelect.appendChild(
                    option
                );

            }
        );

    } catch (error) {

        console.error(
            "Error cargando categorías:",
            error
        );


        categoriaSelect.innerHTML =
            '<option value="">Error al cargar categorías</option>';

    }

}


/* =========================================================
   ESTADÍSTICAS
========================================================= */

async function cargarEstadisticas() {

    try {

        const opciones = {

            headers: {

                Authorization:
                    `Bearer ${token}`

            },

            cache:
                "no-store"

        };


        const [
            respuestaTodos,
            respuestaMios
        ] =
            await Promise.all([

                fetch(
                    `/api/reportes?t=${Date.now()}`,
                    opciones
                ),

                fetch(
                    `/api/reportes/mios?t=${Date.now()}`,
                    opciones
                )

            ]);


        if (
            respuestaTodos.status === 401 ||
            respuestaMios.status === 401
        ) {

            cerrarSesionYRedirigir();

            return;

        }


        if (
            !respuestaTodos.ok ||
            !respuestaMios.ok
        ) {

            throw new Error(
                "No se pudieron obtener las estadísticas."
            );

        }


        const datosTodos =
            await respuestaTodos.json();


        const datosMios =
            await respuestaMios.json();


        const reportes =
            Array.isArray(
                datosTodos.datos
            )
                ? datosTodos.datos
                : [];


        const misReportes =
            Array.isArray(
                datosMios.datos
            )
                ? datosMios.datos
                : [];


        const criticos =
            reportes.filter(
                function (reporte) {

                    return (
                        normalizarComparacion(
                            reporte.gravedad
                        ) ===
                        "CRITICA"
                    );

                }
            ).length;


        const resueltos =
            reportes.filter(
                function (reporte) {

                    return (
                        normalizarComparacion(
                            reporte.estado
                        ) ===
                        "RESUELTO"
                    );

                }
            ).length;


        if (statTotalReportes) {

            statTotalReportes.textContent =
                String(reportes.length);

        }


        if (statCriticos) {

            statCriticos.textContent =
                String(criticos);

        }


        if (statResueltos) {

            statResueltos.textContent =
                String(resueltos);

        }


        if (statMisReportes) {

            statMisReportes.textContent =
                String(misReportes.length);

        }

    } catch (error) {

        console.error(
            "Error cargando estadísticas:",
            error
        );

    }

}


/* =========================================================
   CARGAR REPORTES
========================================================= */

async function cargarReportes() {

    listaReportes.innerHTML =
        "<p>Cargando reportes...</p>";


    capaReportes.clearLayers();


    const endpoint =
        vistaReportes === "mios"
            ? "/api/reportes/mios"
            : "/api/reportes";


    try {

        const separador =
            endpoint.includes("?")
                ? "&"
                : "?";


        const respuesta =
            await fetch(
                `${endpoint}${separador}t=${Date.now()}`,
                {
                    headers: {

                        Authorization:
                            `Bearer ${token}`

                    },

                    cache:
                        "no-store"
                }
            );


        if (
            respuesta.status === 401
        ) {

            cerrarSesionYRedirigir();

            return;

        }


        if (!respuesta.ok) {

            throw new Error(
                "No se pudieron cargar los reportes."
            );

        }


        const resultado =
            await respuesta.json();


        listaReportes.innerHTML = "";


        if (
            !resultado.datos ||
            resultado.datos.length === 0
        ) {

            listaReportes.innerHTML =
                vistaReportes === "mios"
                    ? "<p>Todavía no has creado reportes.</p>"
                    : "<p>No existen reportes registrados.</p>";


            return;

        }


        resultado.datos.forEach(
            function (reporte) {

                crearTarjetaReporte(
                    reporte
                );


                agregarReporteAlMapa(
                    reporte
                );

            }
        );


    } catch (error) {

        console.error(
            "Error cargando reportes:",
            error
        );


        listaReportes.innerHTML =
            "<p>Error al cargar los reportes.</p>";

    }

}


/* =========================================================
   TARJETA DE REPORTE
========================================================= */

function crearTarjetaReporte(
    reporte
) {

    const tarjeta =
        document.createElement(
            "article"
        );


    tarjeta.className =
        "reporte-card";


    const titulo =
        document.createElement(
            "h3"
        );


    titulo.textContent =
        reporte.titulo;


    const categoria =
        crearLineaReporte(
            "Categoría: ",
            reporte.categoria
        );


    const usuario =
        crearLineaReporte(
            "Reportado por: ",
            reporte.usuario ||
            "Usuario"
        );


    const gravedad =
        document.createElement(
            "p"
        );


    const gravedadTitulo =
        document.createElement(
            "strong"
        );


    gravedadTitulo.textContent =
        "Gravedad: ";


    gravedad.appendChild(
        gravedadTitulo
    );


    const gravedadBadge =
        document.createElement(
            "span"
        );


    gravedadBadge.className =
        `badge badge-${normalizarTexto(reporte.gravedad)}`;


    gravedadBadge.textContent =
        reporte.gravedad;


    gravedad.appendChild(
        gravedadBadge
    );


    const estado =
        document.createElement(
            "p"
        );


    const estadoTitulo =
        document.createElement(
            "strong"
        );


    estadoTitulo.textContent =
        "Estado: ";


    estado.appendChild(
        estadoTitulo
    );


    const estadoBadge =
        document.createElement(
            "span"
        );


    estadoBadge.className =
        `badge ${obtenerClaseEstado(reporte.estado)}`;


    estadoBadge.textContent =
        reporte.estado;


    estado.appendChild(
        estadoBadge
    );


    const descripcion =
        document.createElement(
            "p"
        );


    descripcion.className =
        "reporte-descripcion";


    descripcion.textContent =
        reporte.descripcion;


    const fecha =
        document.createElement(
            "p"
        );


    fecha.className =
        "reporte-fecha";


    if (reporte.fecha) {

        fecha.textContent =
            `Fecha: ${formatearFecha(reporte.fecha)}`;

    }


    tarjeta.appendChild(titulo);

    tarjeta.appendChild(categoria);

    tarjeta.appendChild(usuario);

    tarjeta.appendChild(gravedad);

    tarjeta.appendChild(estado);

    tarjeta.appendChild(descripcion);


    if (reporte.evidencia) {

        const evidenciaContenedor =
            document.createElement(
                "div"
            );


        evidenciaContenedor.className =
            "reporte-evidencia";


        const evidenciaTitulo =
            document.createElement(
                "p"
            );


        evidenciaTitulo.textContent =
            "Evidencia fotográfica";


        const imagen =
            document.createElement(
                "img"
            );


        imagen.src =
            reporte.evidencia;


        imagen.alt =
            `Evidencia del reporte ${reporte.titulo}`;


        imagen.className =
            "reporte-imagen";


        imagen.loading =
            "lazy";


        evidenciaContenedor.appendChild(
            evidenciaTitulo
        );


        evidenciaContenedor.appendChild(
            imagen
        );


        tarjeta.appendChild(
            evidenciaContenedor
        );

    }


    if (reporte.fecha) {

        tarjeta.appendChild(
            fecha
        );

    }


    if (esAdministrador()) {

        const controlesAdmin =
            crearControlesAdministrador(
                reporte
            );


        tarjeta.appendChild(
            controlesAdmin
        );

    }


    listaReportes.appendChild(
        tarjeta
    );

}


/* =========================================================
   CREAR LÍNEA DE DATOS
========================================================= */

function crearLineaReporte(
    etiqueta,
    valor
) {

    const linea =
        document.createElement(
            "p"
        );


    const titulo =
        document.createElement(
            "strong"
        );


    titulo.textContent =
        etiqueta;


    linea.appendChild(
        titulo
    );


    linea.appendChild(
        document.createTextNode(
            valor || ""
        )
    );


    return linea;

}


/* =========================================================
   CONTROLES ADMINISTRADOR
========================================================= */

function crearControlesAdministrador(
    reporte
) {

    const contenedor =
        document.createElement(
            "div"
        );


    contenedor.className =
        "admin-reporte";


    const encabezado =
        document.createElement(
            "div"
        );


    encabezado.className =
        "admin-reporte-header";


    const titulo =
        document.createElement(
            "strong"
        );


    titulo.textContent =
        "Administración del reporte";


    const etiquetaAdmin =
        document.createElement(
            "span"
        );


    etiquetaAdmin.className =
        "admin-etiqueta";


    etiquetaAdmin.textContent =
        "ADMIN";


    encabezado.appendChild(
        titulo
    );


    encabezado.appendChild(
        etiquetaAdmin
    );


    contenedor.appendChild(
        encabezado
    );


    const descripcion =
        document.createElement(
            "p"
        );


    descripcion.textContent =
        "Cambiar estado del incidente";


    contenedor.appendChild(
        descripcion
    );


    const select =
        document.createElement(
            "select"
        );


    select.className =
        "admin-estado-select";


    const estados = [
        "REPORTADO",
        "EN VERIFICACIÓN",
        "VERIFICADO",
        "EN ATENCIÓN",
        "RESUELTO",
        "RECHAZADO"
    ];


    estados.forEach(
        function (estado) {

            const opcion =
                document.createElement(
                    "option"
                );


            opcion.value =
                estado;


            opcion.textContent =
                estado;


            if (
                normalizarComparacion(
                    reporte.estado
                ) ===
                normalizarComparacion(
                    estado
                )
            ) {

                opcion.selected =
                    true;

            }


            select.appendChild(
                opcion
            );

        }
    );


    contenedor.appendChild(
        select
    );


    const boton =
        document.createElement(
            "button"
        );


    boton.type =
        "button";


    boton.className =
        "btn-actualizar-estado";


    boton.textContent =
        "Actualizar estado";


    boton.addEventListener(
        "click",
        async function () {

            await actualizarEstadoDesdeAdmin(
                reporte.id,
                select.value,
                boton
            );

        }
    );


    contenedor.appendChild(
        boton
    );


    return contenedor;

}


/* =========================================================
   ACTUALIZAR ESTADO ADMIN
========================================================= */

async function actualizarEstadoDesdeAdmin(
    idReporte,
    nuevoEstado,
    boton
) {

    const confirmar =
        window.confirm(
            `¿Deseas cambiar el reporte #${idReporte} al estado "${nuevoEstado}"?`
        );


    if (!confirmar) {

        return;

    }


    try {

        boton.disabled = true;


        boton.textContent =
            "Actualizando...";


        const respuesta =
            await fetch(
                `/api/reportes/${idReporte}/estado`,
                {
                    method:
                        "PATCH",

                    headers: {

                        "Content-Type":
                            "application/json",

                        Authorization:
                            `Bearer ${token}`

                    },

                    body:
                        JSON.stringify({
                            estado:
                                nuevoEstado
                        })
                }
            );


        if (
            respuesta.status === 401
        ) {

            cerrarSesionYRedirigir();

            return;

        }


        const resultado =
            await respuesta.json();


        if (!respuesta.ok) {

            throw new Error(
                resultado.mensaje ||
                "No se pudo actualizar el estado."
            );

        }


        mostrarExito(
            `Reporte #${idReporte} actualizado a ${nuevoEstado}.`
        );


        await Promise.all([
            cargarReportes(),
            cargarEstadisticas()
        ]);


    } catch (error) {

        console.error(
            "Error actualizando estado:",
            error
        );


        mostrarError(
            error.message ||
            "No se pudo actualizar el estado del reporte."
        );


    } finally {

        boton.disabled =
            false;


        boton.textContent =
            "Actualizar estado";

    }

}


/* =========================================================
   CLASE DEL ESTADO
========================================================= */

function obtenerClaseEstado(
    estado
) {

    const valor =
        normalizarComparacion(
            estado
        );


    if (valor === "REPORTADO") {

        return "estado-reportado";

    }


    if (
        valor ===
        "EN VERIFICACION"
    ) {

        return "estado-verificacion";

    }


    if (
        valor ===
        "VERIFICADO"
    ) {

        return "estado-verificado";

    }


    if (
        valor ===
        "EN ATENCION"
    ) {

        return "estado-atencion";

    }


    if (
        valor ===
        "RESUELTO"
    ) {

        return "estado-resuelto";

    }


    if (
        valor ===
        "RECHAZADO"
    ) {

        return "estado-rechazado";

    }


    return "badge-estado";

}


/* =========================================================
   MARCADORES DEL MAPA
========================================================= */

function agregarReporteAlMapa(
    reporte
) {

    if (
        reporte.latitud === null ||
        reporte.longitud === null
    ) {

        return;

    }


    const latitud =
        Number(
            reporte.latitud
        );


    const longitud =
        Number(
            reporte.longitud
        );


    if (
        !Number.isFinite(latitud) ||
        !Number.isFinite(longitud)
    ) {

        return;

    }


    const icono =
        crearIconoGravedad(
            reporte.gravedad
        );


    const marcador =
        L.marker(
            [
                latitud,
                longitud
            ],
            {
                icon:
                    icono
            }
        );


    const popup =
        document.createElement(
            "div"
        );


    popup.className =
        "popup-reporte";


    const encabezado =
        document.createElement(
            "div"
        );


    encabezado.className =
        "popup-header";


    const titulo =
        document.createElement(
            "strong"
        );


    titulo.textContent =
        reporte.titulo;


    encabezado.appendChild(
        titulo
    );


    const badge =
        document.createElement(
            "span"
        );


    badge.className =
        `popup-gravedad popup-${normalizarTexto(reporte.gravedad)}`;


    badge.textContent =
        reporte.gravedad;


    encabezado.appendChild(
        badge
    );


    popup.appendChild(
        encabezado
    );


    const categoria =
        document.createElement(
            "p"
        );


    categoria.textContent =
        `Categoría: ${reporte.categoria}`;


    popup.appendChild(
        categoria
    );


    const usuario =
        document.createElement(
            "p"
        );


    usuario.textContent =
        `Reportado por: ${reporte.usuario || "Usuario"}`;


    popup.appendChild(
        usuario
    );


    const estado =
        document.createElement(
            "p"
        );


    estado.textContent =
        `Estado: ${reporte.estado}`;


    popup.appendChild(
        estado
    );


    if (reporte.fecha) {

        const fecha =
            document.createElement(
                "p"
            );


        fecha.className =
            "popup-fecha";


        fecha.textContent =
            formatearFecha(
                reporte.fecha
            );


        popup.appendChild(
            fecha
        );

    }


    if (reporte.evidencia) {

        const imagen =
            document.createElement(
                "img"
            );


        imagen.src =
            reporte.evidencia;


        imagen.alt =
            "Evidencia del reporte";


        imagen.className =
            "popup-evidencia";


        imagen.loading =
            "lazy";


        popup.appendChild(
            imagen
        );

    }


    marcador.bindPopup(
        popup
    );


    marcador.addTo(
        capaReportes
    );

}


/* =========================================================
   ICONO SEGÚN GRAVEDAD
========================================================= */

function crearIconoGravedad(
    gravedad
) {

    const nivel =
        normalizarComparacion(
            gravedad
        );


    let clase =
        "marcador-bajo";


    if (
        nivel ===
        "CRITICA"
    ) {

        clase =
            "marcador-critico";

    } else if (
        nivel ===
        "ALTA"
    ) {

        clase =
            "marcador-alto";

    } else if (
        nivel ===
        "MEDIA"
    ) {

        clase =
            "marcador-medio";

    }


    return L.divIcon({

        className:
            "marcador-alerta-contenedor",

        html:
            `
                <div class="marcador-alerta ${clase}">
                    <span></span>
                </div>
            `,

        iconSize:
            [30, 30],

        iconAnchor:
            [15, 15],

        popupAnchor:
            [0, -18]

    });

}


/* =========================================================
   CREAR REPORTE
========================================================= */

if (formReporte) {

    formReporte.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            limpiarMensaje();


            const titulo =
                document
                    .getElementById("titulo")
                    .value
                    .trim();


            const descripcion =
                document
                    .getElementById("descripcion")
                    .value
                    .trim();


            const gravedad =
                document
                    .getElementById("gravedad")
                    .value;


            if (
                !titulo ||
                !descripcion ||
                !gravedad ||
                !categoriaSelect.value
            ) {

                mostrarError(
                    "Complete todos los campos obligatorios."
                );

                return;

            }


            if (
                latitudInput.value === "" ||
                longitudInput.value === ""
            ) {

                mostrarError(
                    "Debe seleccionar la ubicación del incidente en el mapa."
                );


                document
                    .getElementById("mapaSection")
                    .scrollIntoView({
                        behavior:
                            "smooth"
                    });


                return;

            }


            const datos =
                new FormData();


            datos.append(
                "idCategoria",
                categoriaSelect.value
            );


            datos.append(
                "titulo",
                titulo
            );


            datos.append(
                "descripcion",
                descripcion
            );


            datos.append(
                "gravedad",
                gravedad
            );


            datos.append(
                "latitud",
                latitudInput.value
            );


            datos.append(
                "longitud",
                longitudInput.value
            );


            const archivo =
                evidenciaInput.files[0];


            if (archivo) {

                datos.append(
                    "evidencia",
                    archivo
                );

            }


            try {

                btnEnviar.disabled =
                    true;


                btnEnviar.textContent =
                    archivo
                        ? "Subiendo reporte..."
                        : "Enviando reporte...";


                const respuesta =
                    await fetch(
                        "/api/reportes",
                        {
                            method:
                                "POST",

                            headers: {

                                Authorization:
                                    `Bearer ${token}`

                            },

                            body:
                                datos
                        }
                    );


                if (
                    respuesta.status === 401
                ) {

                    cerrarSesionYRedirigir();

                    return;

                }


                const resultado =
                    await respuesta.json();


                if (!respuesta.ok) {

                    throw new Error(
                        resultado.mensaje ||
                        "No se pudo crear el reporte."
                    );

                }


                mostrarExito(
                    "Reporte enviado correctamente."
                );


                formReporte.reset();


                limpiarVistaEvidencia();


                limpiarUbicacionSeleccionada();


                await Promise.all([
                    cargarReportes(),
                    cargarEstadisticas()
                ]);


            } catch (error) {

                console.error(
                    "Error enviando reporte:",
                    error
                );


                mostrarError(
                    error.message ||
                    "No se pudo enviar el reporte."
                );


            } finally {

                btnEnviar.disabled =
                    false;


                btnEnviar.textContent =
                    "Enviar reporte";

            }

        }
    );

}


/* =========================================================
   FILTRO TODOS LOS REPORTES
========================================================= */

if (btnTodosReportes) {

    btnTodosReportes.addEventListener(
        "click",
        async function () {

            await cambiarVistaReportes(
                "todos"
            );

        }
    );

}


/* =========================================================
   FILTRO MIS REPORTES
========================================================= */

if (btnMisReportes) {

    btnMisReportes.addEventListener(
        "click",
        async function () {

            await cambiarVistaReportes(
                "mios"
            );

        }
    );

}


/* =========================================================
   MIS REPORTES DESDE SIDEBAR
========================================================= */

if (menuMisReportes) {

    menuMisReportes.addEventListener(
        "click",
        async function (event) {

            event.preventDefault();


            await cambiarVistaReportes(
                "mios"
            );


            reportesSection
                .scrollIntoView({
                    behavior:
                        "smooth"
                });

        }
    );

}


/* =========================================================
   CAMBIAR VISTA
========================================================= */

async function cambiarVistaReportes(
    vista
) {

    vistaReportes =
        vista;


    if (
        vista ===
        "mios"
    ) {

        btnMisReportes
            .classList
            .add("activo");


        btnTodosReportes
            .classList
            .remove("activo");

    } else {

        btnTodosReportes
            .classList
            .add("activo");


        btnMisReportes
            .classList
            .remove("activo");

    }


    await cargarReportes();

}


/* =========================================================
   ACTUALIZAR REPORTES
========================================================= */

if (btnActualizar) {

    btnActualizar.addEventListener(
        "click",
        async function () {

            btnActualizar.disabled =
                true;


            btnActualizar.textContent =
                "Actualizando...";


            try {

                await Promise.all([
                    cargarReportes(),
                    cargarEstadisticas()
                ]);

            } finally {

                btnActualizar.disabled =
                    false;


                btnActualizar.textContent =
                    "Actualizar";

            }

        }
    );

}


/* =========================================================
   NAVEGACIÓN SIDEBAR
========================================================= */

navItems.forEach(
    function (item) {

        item.addEventListener(
            "click",
            function () {

                navItems.forEach(
                    function (nav) {

                        nav.classList.remove(
                            "activo"
                        );

                    }
                );


                item.classList.add(
                    "activo"
                );

            }
        );

    }
);


/* =========================================================
   NAVEGACIÓN MÓVIL
========================================================= */

mobileNavItems.forEach(
    function (item) {

        item.addEventListener(
            "click",
            function () {

                /*
                    No marcar el botón Salir
                    como navegación activa.
                */

                if (
                    item.id ===
                    "btnCerrarSesionMobile"
                ) {

                    return;

                }


                mobileNavItems.forEach(
                    function (nav) {

                        if (
                            nav.id !==
                            "btnCerrarSesionMobile"
                        ) {

                            nav.classList.remove(
                                "activo"
                            );

                        }

                    }
                );


                item.classList.add(
                    "activo"
                );

            }
        );

    }
);


/* =========================================================
   LIMPIAR UBICACIÓN
========================================================= */

function limpiarUbicacionSeleccionada() {

    latitudInput.value = "";

    longitudInput.value = "";


    estadoUbicacion.textContent =
        "Ninguna ubicación seleccionada";


    coordenadasSeleccionadas.textContent =
        "Selecciona el lugar haciendo clic en el mapa.";


    if (marcadorSeleccion) {

        mapa.removeLayer(
            marcadorSeleccion
        );


        marcadorSeleccion = null;

    }

}


/* =========================================================
   FORMATEAR FECHA
========================================================= */

function formatearFecha(
    fechaOriginal
) {

    const fechaSinZona =
        String(fechaOriginal)
            .replace(
                "Z",
                ""
            );


    const partes =
        fechaSinZona.split("T");


    if (
        partes.length !== 2
    ) {

        return fechaOriginal;

    }


    const [
        anio,
        mes,
        dia
    ] =
        partes[0]
            .split("-")
            .map(Number);


    const [
        hora,
        minuto,
        segundo
    ] =
        partes[1]
            .split(":")
            .map(Number);


    const fecha =
        new Date(
            anio,
            mes - 1,
            dia,
            hora,
            minuto,
            Math.floor(
                segundo || 0
            )
        );


    return fecha.toLocaleString(
        "es-HN"
    );

}


/* =========================================================
   NORMALIZAR TEXTO PARA CSS
========================================================= */

function normalizarTexto(
    texto
) {

    return String(
        texto || ""
    )
        .toLowerCase()
        .normalize("NFD")
        .replace(
            /[\u0300-\u036f]/g,
            ""
        )
        .replace(
            /\s+/g,
            "-"
        );

}


/* =========================================================
   NORMALIZAR COMPARACIONES
========================================================= */

function normalizarComparacion(
    texto
) {

    return String(
        texto || ""
    )
        .normalize("NFD")
        .replace(
            /[\u0300-\u036f]/g,
            ""
        )
        .trim()
        .toUpperCase();

}


/* =========================================================
   MENSAJES
========================================================= */

function limpiarMensaje() {

    if (!mensaje) {

        return;

    }


    mensaje.textContent = "";

    mensaje.className = "";

}


function mostrarExito(
    texto
) {

    if (!mensaje) {

        return;

    }


    mensaje.textContent =
        texto;


    mensaje.className =
        "mensaje-exito";

}


function mostrarError(
    texto
) {

    if (!mensaje) {

        return;

    }


    mensaje.textContent =
        texto;


    mensaje.className =
        "mensaje-error";

}


/* =========================================================
   INICIALIZAR DASHBOARD
========================================================= */

async function iniciarDashboard() {

    if (
        !token ||
        !usuarioSesion
    ) {

        return;

    }


    const sesionValida =
        await verificarSesion();


    if (!sesionValida) {

        return;

    }


    await cargarCategorias();


    await Promise.all([
        cargarReportes(),
        cargarEstadisticas()
    ]);


    setTimeout(
        function () {

            mapa.invalidateSize();

        },
        250
    );

}


iniciarDashboard();