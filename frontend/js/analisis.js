/* =========================================================
   COMUNIDAD ALERTA INTELLIGENCE
   Dashboard de Análisis de Riesgo
========================================================= */


/* =========================================================
   CONFIGURACIÓN GENERAL
========================================================= */

const token =
    localStorage.getItem("token");


let mapa =
    null;


let capaReportes =
    null;


let capaClusters =
    null;


/* =========================================================
   VALIDAR SESIÓN
========================================================= */

if (!token) {

    alert(
        "Debe iniciar sesión para acceder al análisis de riesgo."
    );

}


/* =========================================================
   PETICIÓN AUTENTICADA
========================================================= */

async function obtenerDatos(url) {

    const respuesta =
        await fetch(
            url,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            }
        );


    if (respuesta.status === 401) {

        throw new Error(
            "La sesión expiró o no es válida."
        );

    }


    if (!respuesta.ok) {

        throw new Error(
            `Error ${respuesta.status} al consultar ${url}`
        );

    }


    return await respuesta.json();
}


/* =========================================================
   INICIALIZAR DASHBOARD
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        inicializarDashboard();

    }
);


async function inicializarDashboard() {

    const estadoCarga =
        document.getElementById(
            "estadoCarga"
        );


    try {

        estadoCarga.textContent =
            "Cargando análisis de datos y modelo DBSCAN...";


        /*
            Cargamos toda la información en paralelo
            para reducir el tiempo de espera.
        */

        const [
            respuestaClusters,
            respuestaCalidad,
            respuestaCategorias,
            respuestaGravedad,
            respuestaEstados,
            respuestaDias,
            respuestaHoras,
            respuestaMeses
        ] =
            await Promise.all([
                obtenerDatos(
                    "/api/analisis/clusters"
                ),

                obtenerDatos(
                    "/api/analisis/calidad"
                ),

                obtenerDatos(
                    "/api/analisis/categorias"
                ),

                obtenerDatos(
                    "/api/analisis/gravedad"
                ),

                obtenerDatos(
                    "/api/analisis/estados"
                ),

                obtenerDatos(
                    "/api/analisis/dias"
                ),

                obtenerDatos(
                    "/api/analisis/horas"
                ),

                obtenerDatos(
                    "/api/analisis/meses"
                )
            ]);


        const clusters =
            respuestaClusters.datos;


        const calidad =
            respuestaCalidad.datos;


        /* ================================================
           KPIs
        ================================================= */

        mostrarKPIs(
            clusters
        );


        /* ================================================
           MAPA
        ================================================= */

        inicializarMapa(
            clusters
        );


        /* ================================================
           RESUMEN DE CLUSTERS
        ================================================= */

        mostrarClusters(
            clusters.resumenClusters
        );


        /* ================================================
           ANÁLISIS EXPLORATORIO
        ================================================= */

        crearGraficaBarras(
            "graficaCategorias",
            respuestaCategorias.datos,
            "categoria",
            "cantidad"
        );


        crearGraficaBarras(
            "graficaGravedad",
            respuestaGravedad.datos,
            "gravedad",
            "cantidad"
        );


        crearGraficaBarras(
            "graficaEstados",
            respuestaEstados.datos,
            "estado",
            "cantidad"
        );


        crearGraficaBarras(
            "graficaMeses",
            respuestaMeses.datos,
            "mes",
            "cantidad"
        );


        crearGraficaBarras(
            "graficaDias",
            respuestaDias.datos,
            "dia",
            "cantidad"
        );


        crearGraficaHoras(
            respuestaHoras.datos
        );


        /* ================================================
           CALIDAD DE DATOS
        ================================================= */

        mostrarCalidadDatos(
            calidad
        );


        /* ================================================
           INSIGHTS
        ================================================= */

        generarInsights(
            clusters,
            respuestaCategorias.datos,
            respuestaGravedad.datos
        );


        estadoCarga.classList.add(
            "oculto"
        );

    } catch (error) {

        console.error(
            "Error cargando análisis:",
            error
        );


        estadoCarga.textContent =
            "No fue posible cargar el análisis. Revise la conexión con el servidor.";


        estadoCarga.classList.add(
            "error"
        );

    }

}


/* =========================================================
   MOSTRAR KPIs
========================================================= */

function mostrarKPIs(datos) {

    document.getElementById(
        "totalPuntos"
    ).textContent =
        datos.totalPuntos;


    document.getElementById(
        "totalClusters"
    ).textContent =
        datos.totalClusters;


    document.getElementById(
        "reportesAgrupados"
    ).textContent =
        datos.reportesAgrupados;


    document.getElementById(
        "porcentajeAgrupado"
    ).textContent =
        `${datos.porcentajeAgrupado}%`;


    document.getElementById(
        "totalRuido"
    ).textContent =
        datos.totalRuido;


    document.getElementById(
        "porcentajeRuido"
    ).textContent =
        `${datos.porcentajeRuido}%`;

}


/* =========================================================
   INICIALIZAR MAPA
========================================================= */

function inicializarMapa(datos) {

    const reportes =
        datos.reportes;


    if (
        !reportes
        ||
        reportes.length === 0
    ) {

        return;

    }


    /*
        Si el mapa ya existía, lo eliminamos
        para evitar errores de Leaflet.
    */

    if (mapa) {

        mapa.remove();

    }


    const primerReporte =
        reportes[0];


    mapa =
        L.map(
            "mapaRiesgo"
        ).setView(
            [
                primerReporte.latitud,
                primerReporte.longitud
            ],
            12
        );


    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,

            attribution:
                "&copy; OpenStreetMap contributors"
        }
    ).addTo(
        mapa
    );


    capaReportes =
        L.layerGroup()
            .addTo(mapa);


    capaClusters =
        L.layerGroup()
            .addTo(mapa);


    agregarReportesMapa(
        reportes
    );


    agregarClustersMapa(
        datos.resumenClusters
    );


    ajustarMapaReportes(
        reportes
    );

}


/* =========================================================
   AGREGAR REPORTES AL MAPA
========================================================= */

function agregarReportesMapa(reportes) {

    reportes.forEach(
        function (reporte) {

            const esRuido =
                reporte.esRuido;


            const color =
                esRuido
                    ? "#6b7280"
                    : obtenerColorCluster(
                        reporte.cluster
                    );


            const marcador =
                L.circleMarker(
                    [
                        reporte.latitud,
                        reporte.longitud
                    ],
                    {
                        radius:
                            esRuido
                                ? 6
                                : 8,

                        color:
                            color,

                        fillColor:
                            color,

                        fillOpacity:
                            0.78,

                        weight:
                            2
                    }
                );


            marcador.bindPopup(
                `
                    <strong>
                        ${escaparHTML(
                            reporte.titulo
                            || "Reporte"
                        )}
                    </strong>

                    <br><br>

                    <b>Categoría:</b>
                    ${escaparHTML(
                        reporte.categoria
                        || "Sin categoría"
                    )}

                    <br>

                    <b>Gravedad:</b>
                    ${escaparHTML(
                        reporte.gravedad
                        || "Sin gravedad"
                    )}

                    <br>

                    <b>Estado:</b>
                    ${escaparHTML(
                        reporte.estado
                        || "Sin estado"
                    )}

                    <br>

                    <b>Clasificación:</b>
                    ${
                        esRuido
                            ? "Reporte aislado"
                            : `Zona ${reporte.cluster}`
                    }
                `
            );


            marcador.addTo(
                capaReportes
            );

        }
    );

}


/* =========================================================
   AGREGAR ZONAS DBSCAN AL MAPA
========================================================= */

function agregarClustersMapa(
    resumenClusters
) {

    if (!resumenClusters) {

        return;

    }


    resumenClusters.forEach(
        function (cluster) {

            const color =
                obtenerColorCluster(
                    cluster.cluster
                );


            /*
                El círculo representa visualmente la zona
                aproximada utilizada por DBSCAN.

                Nuestro EPS es de 2 km.
            */

            const circulo =
                L.circle(
                    [
                        cluster.centro.latitud,
                        cluster.centro.longitud
                    ],
                    {
                        radius:
                            2000,

                        color:
                            color,

                        fillColor:
                            color,

                        fillOpacity:
                            0.10,

                        weight:
                            2
                    }
                );


            circulo.bindPopup(
                `
                    <strong>
                        Zona ${cluster.cluster}
                    </strong>

                    <br><br>

                    <b>Reportes:</b>
                    ${cluster.cantidadReportes}

                    <br>

                    <b>Categoría predominante:</b>
                    ${escaparHTML(
                        cluster.categoriaPredominante
                        || "No disponible"
                    )}

                    <br>

                    <b>Gravedad predominante:</b>
                    ${escaparHTML(
                        cluster.gravedadPredominante
                        || "No disponible"
                    )}

                    <br>

                    <b>Estado predominante:</b>
                    ${escaparHTML(
                        cluster.estadoPredominante
                        || "No disponible"
                    )}

                    <br>

                    <b>Reportes críticos:</b>
                    ${cluster.reportesCriticos}
                `
            );


            circulo.addTo(
                capaClusters
            );


            /*
                Marcador central de la zona.
            */

            const marcadorCentro =
                L.circleMarker(
                    [
                        cluster.centro.latitud,
                        cluster.centro.longitud
                    ],
                    {
                        radius:
                            11,

                        color:
                            color,

                        fillColor:
                            color,

                        fillOpacity:
                            1,

                        weight:
                            3
                    }
                );


            marcadorCentro.bindTooltip(
                `Zona ${cluster.cluster}`,
                {
                    permanent:
                        true,

                    direction:
                        "top"
                }
            );


            marcadorCentro.addTo(
                capaClusters
            );

        }
    );

}


/* =========================================================
   AJUSTAR MAPA
========================================================= */

function ajustarMapaReportes(
    reportes
) {

    const coordenadas =
        reportes.map(
            function (reporte) {

                return [
                    reporte.latitud,
                    reporte.longitud
                ];

            }
        );


    if (coordenadas.length > 0) {

        const limites =
            L.latLngBounds(
                coordenadas
            );


        mapa.fitBounds(
            limites,
            {
                padding: [
                    40,
                    40
                ]
            }
        );

    }

}


/* =========================================================
   COLOR DE CADA CLUSTER
========================================================= */

function obtenerColorCluster(
    numeroCluster
) {

    const colores = [
        "#dc2626",
        "#f59e0b",
        "#2563eb",
        "#7c3aed",
        "#059669",
        "#db2777"
    ];


    if (
        !numeroCluster
        ||
        numeroCluster < 1
    ) {

        return "#6b7280";

    }


    return colores[
        (numeroCluster - 1)
        %
        colores.length
    ];

}


/* =========================================================
   TARJETAS DE CLUSTERS
========================================================= */

function mostrarClusters(
    clusters
) {

    const contenedor =
        document.getElementById(
            "contenedorClusters"
        );


    contenedor.innerHTML =
        "";


    if (
        !clusters
        ||
        clusters.length === 0
    ) {

        contenedor.innerHTML =
            `
                <p>
                    No se detectaron zonas de concentración.
                </p>
            `;

        return;

    }


    clusters.forEach(
        function (cluster) {

            const esPrioridad =
                cluster.reportesCriticos > 0
                ||
                normalizarTexto(
                    cluster.gravedadPredominante
                ) === "CRITICA";


            const tarjeta =
                document.createElement(
                    "article"
                );


            tarjeta.className =
                esPrioridad
                    ? "cluster-card prioridad"
                    : "cluster-card";


            tarjeta.innerHTML =
                `
                    <div class="cluster-cabecera">

                        <h4>
                            Zona ${cluster.cluster}
                        </h4>

                        <span
                            class="
                                cluster-badge
                                ${
                                    esPrioridad
                                        ? "critico"
                                        : ""
                                }
                            "
                        >
                            ${
                                esPrioridad
                                    ? "Prioridad alta"
                                    : "Zona detectada"
                            }
                        </span>

                    </div>


                    <div class="cluster-info">

                        <div>
                            <span>
                                Reportes
                            </span>

                            <strong>
                                ${cluster.cantidadReportes}
                            </strong>
                        </div>


                        <div>
                            <span>
                                Categoría principal
                            </span>

                            <strong>
                                ${escaparHTML(
                                    cluster.categoriaPredominante
                                    || "N/D"
                                )}
                            </strong>
                        </div>


                        <div>
                            <span>
                                Gravedad
                            </span>

                            <strong>
                                ${escaparHTML(
                                    cluster.gravedadPredominante
                                    || "N/D"
                                )}
                            </strong>
                        </div>


                        <div>
                            <span>
                                Estado
                            </span>

                            <strong>
                                ${escaparHTML(
                                    cluster.estadoPredominante
                                    || "N/D"
                                )}
                            </strong>
                        </div>


                        <div>
                            <span>
                                Reportes críticos
                            </span>

                            <strong>
                                ${cluster.reportesCriticos}
                            </strong>
                        </div>


                        <div>
                            <span>
                                Centro
                            </span>

                            <strong>
                                ${cluster.centro.latitud},
                                ${cluster.centro.longitud}
                            </strong>
                        </div>

                    </div>
                `;


            contenedor.appendChild(
                tarjeta
            );

        }
    );

}


/* =========================================================
   GRÁFICAS DE BARRAS
========================================================= */

function crearGraficaBarras(
    idContenedor,
    datos,
    propiedadEtiqueta,
    propiedadCantidad
) {

    const contenedor =
        document.getElementById(
            idContenedor
        );


    contenedor.innerHTML =
        "";


    if (
        !datos
        ||
        datos.length === 0
    ) {

        contenedor.innerHTML =
            "<p>No hay datos disponibles.</p>";

        return;

    }


    const maximo =
        Math.max(
            ...datos.map(
                function (elemento) {

                    return Number(
                        elemento[
                            propiedadCantidad
                        ]
                    ) || 0;

                }
            )
        );


    datos.forEach(
        function (elemento) {

            const etiqueta =
                elemento[
                    propiedadEtiqueta
                ];


            const cantidad =
                Number(
                    elemento[
                        propiedadCantidad
                    ]
                ) || 0;


            const porcentaje =
                maximo > 0
                    ? (
                        cantidad
                        /
                        maximo
                    ) * 100
                    : 0;


            const fila =
                document.createElement(
                    "div"
                );


            fila.className =
                "barra-fila";


            fila.innerHTML =
                `
                    <div
                        class="barra-etiqueta"
                        title="${escaparHTML(
                            String(etiqueta)
                        )}"
                    >
                        ${escaparHTML(
                            String(etiqueta)
                        )}
                    </div>


                    <div class="barra-fondo">

                        <div
                            class="barra-progreso"
                            style="
                                width:
                                ${porcentaje}%
                            "
                        ></div>

                    </div>


                    <div class="barra-cantidad">
                        ${cantidad}
                    </div>
                `;


            contenedor.appendChild(
                fila
            );

        }
    );

}


/* =========================================================
   GRÁFICA POR HORAS
========================================================= */

function crearGraficaHoras(
    datos
) {

    const datosFormateados =
        datos.map(
            function (elemento) {

                return {
                    hora:
                        `${String(
                            elemento.hora
                        ).padStart(
                            2,
                            "0"
                        )}:00`,

                    cantidad:
                        elemento.cantidad
                };

            }
        );


    crearGraficaBarras(
        "graficaHoras",
        datosFormateados,
        "hora",
        "cantidad"
    );

}


/* =========================================================
   CALIDAD DE DATOS
========================================================= */

function mostrarCalidadDatos(
    datos
) {

    establecerTexto(
        "calidadTotal",
        datos.totalRegistros
    );


    establecerTexto(
        "coordenadasNulas",
        datos.coordenadasNulas
    );


    establecerTexto(
        "coordenadasInvalidas",
        datos.coordenadasInvalidas
    );


    establecerTexto(
        "fechasNulas",
        datos.fechasNulas
    );


    establecerTexto(
        "categoriasNulas",
        datos.categoriasNulas
    );


    establecerTexto(
        "gravedadNula",
        datos.gravedadNula
    );


    establecerTexto(
        "registrosDuplicados",
        datos.registrosDuplicados
    );


    establecerTexto(
        "registrosValidos",
        datos.registrosValidosParaDBSCAN
    );

}


/* =========================================================
   GENERAR INSIGHTS
========================================================= */

function generarInsights(
    modelo,
    categorias,
    gravedad
) {

    const contenedor =
        document.getElementById(
            "contenedorInsights"
        );


    contenedor.innerHTML =
        "";


    /*
        INSIGHT 1
        Cobertura del clustering.
    */

    agregarInsight(
        contenedor,
        "🧠",
        "Concentración geográfica detectada",
        `${modelo.reportesAgrupados} de ${modelo.totalPuntos} reportes (${modelo.porcentajeAgrupado}%) forman parte de zonas de concentración identificadas por DBSCAN.`,
        ""
    );


    /*
        INSIGHT 2
        Zona prioritaria.
    */

    const clustersPrioritarios =
        modelo.resumenClusters.filter(
            function (cluster) {

                return (
                    cluster.reportesCriticos > 0
                    ||
                    normalizarTexto(
                        cluster.gravedadPredominante
                    ) === "CRITICA"
                );

            }
        );


    if (
        clustersPrioritarios.length > 0
    ) {

        const prioritario =
            clustersPrioritarios.sort(
                function (a, b) {

                    if (
                        b.reportesCriticos
                        !==
                        a.reportesCriticos
                    ) {

                        return (
                            b.reportesCriticos
                            -
                            a.reportesCriticos
                        );

                    }


                    return (
                        b.cantidadReportes
                        -
                        a.cantidadReportes
                    );

                }
            )[0];


        agregarInsight(
            contenedor,
            "⚠️",
            `Zona ${prioritario.cluster} requiere atención prioritaria`,
            `Esta zona concentra ${prioritario.cantidadReportes} reportes y presenta ${prioritario.reportesCriticos} incidentes críticos. Su categoría predominante es ${prioritario.categoriaPredominante}.`,
            "peligro"
        );

    }


    /*
        INSIGHT 3
        Categoría más frecuente.
    */

    if (
        categorias
        &&
        categorias.length > 0
    ) {

        const categoriaPrincipal =
            [...categorias].sort(
                function (a, b) {

                    return (
                        Number(b.cantidad)
                        -
                        Number(a.cantidad)
                    );

                }
            )[0];


        agregarInsight(
            contenedor,
            "📊",
            "Categoría con mayor frecuencia",
            `${categoriaPrincipal.categoria} es la categoría con más reportes registrados, con ${categoriaPrincipal.cantidad} incidentes.`,
            ""
        );

    }


    /*
        INSIGHT 4
        Gravedad predominante general.
    */

    if (
        gravedad
        &&
        gravedad.length > 0
    ) {

        const gravedadPrincipal =
            [...gravedad].sort(
                function (a, b) {

                    return (
                        Number(b.cantidad)
                        -
                        Number(a.cantidad)
                    );

                }
            )[0];


        agregarInsight(
            contenedor,
            "🚨",
            "Nivel de gravedad predominante",
            `El nivel de gravedad más frecuente en el conjunto de datos es ${gravedadPrincipal.gravedad}, con ${gravedadPrincipal.cantidad} reportes.`,
            normalizarTexto(
                gravedadPrincipal.gravedad
            ) === "CRITICA"
                ? "alerta"
                : ""
        );

    }


    /*
        INSIGHT 5
        Reportes aislados.
    */

    if (
        modelo.totalRuido > 0
    ) {

        agregarInsight(
            contenedor,
            "📍",
            "Incidentes geográficamente aislados",
            `${modelo.totalRuido} reportes (${modelo.porcentajeRuido}%) fueron clasificados como ruido por DBSCAN. Estos incidentes no presentan suficiente proximidad con otros reportes para formar una zona.`,
            ""
        );

    }

}


/* =========================================================
   CREAR INSIGHT
========================================================= */

function agregarInsight(
    contenedor,
    icono,
    titulo,
    descripcion,
    clase
) {

    const elemento =
        document.createElement(
            "div"
        );


    elemento.className =
        clase
            ? `insight-item ${clase}`
            : "insight-item";


    elemento.innerHTML =
        `
            <div class="insight-icono">
                ${icono}
            </div>

            <div class="insight-contenido">

                <strong>
                    ${escaparHTML(
                        titulo
                    )}
                </strong>

                <p>
                    ${escaparHTML(
                        descripcion
                    )}
                </p>

            </div>
        `;


    contenedor.appendChild(
        elemento
    );

}


/* =========================================================
   ESTABLECER TEXTO
========================================================= */

function establecerTexto(
    id,
    valor
) {

    const elemento =
        document.getElementById(
            id
        );


    if (elemento) {

        elemento.textContent =
            valor ?? 0;

    }

}


/* =========================================================
   NORMALIZAR TEXTO
========================================================= */

function normalizarTexto(
    texto
) {

    if (!texto) {

        return "";

    }


    return String(texto)
        .normalize("NFD")
        .replace(
            /[\u0300-\u036f]/g,
            ""
        )
        .trim()
        .toUpperCase();

}


/* =========================================================
   ESCAPAR HTML
========================================================= */

function escaparHTML(
    valor
) {

    if (
        valor === null
        ||
        valor === undefined
    ) {

        return "";

    }


    return String(valor)
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}