/* =================================
   ELEMENTOS
================================= */

const formRegistro =
    document.getElementById("formRegistro");

const nombreInput =
    document.getElementById("nombre");

const correoInput =
    document.getElementById("correo");

const passwordInput =
    document.getElementById("password");

const confirmarPasswordInput =
    document.getElementById("confirmarPassword");

const btnMostrarPassword =
    document.getElementById("btnMostrarPassword");

const btnRegistrar =
    document.getElementById("btnRegistrar");

const mensajeRegistro =
    document.getElementById("mensajeRegistro");


/* =================================
   MOSTRAR / OCULTAR CONTRASEÑA
================================= */

btnMostrarPassword.addEventListener(
    "click",
    function () {

        const passwordOculto =
            passwordInput.type === "password";


        passwordInput.type =
            passwordOculto
                ? "text"
                : "password";


        confirmarPasswordInput.type =
            passwordOculto
                ? "text"
                : "password";


        btnMostrarPassword.textContent =
            passwordOculto
                ? "Ocultar"
                : "Ver";

    }
);


/* =================================
   REGISTRAR USUARIO
================================= */

formRegistro.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        limpiarMensaje();


        const nombre =
            nombreInput.value.trim();

        const correo =
            correoInput.value
                .trim()
                .toLowerCase();

        const password =
            passwordInput.value;

        const confirmarPassword =
            confirmarPasswordInput.value;


        /* VALIDACIONES */

        if (
            !nombre ||
            !correo ||
            !password ||
            !confirmarPassword
        ) {

            mostrarError(
                "Todos los campos son obligatorios."
            );

            return;
        }


        if (nombre.length < 3) {

            mostrarError(
                "Ingrese un nombre válido."
            );

            return;
        }


        if (password.length < 8) {

            mostrarError(
                "La contraseña debe tener al menos 8 caracteres."
            );

            return;
        }


        if (
            password !==
            confirmarPassword
        ) {

            mostrarError(
                "Las contraseñas no coinciden."
            );

            return;
        }


        try {

            btnRegistrar.disabled =
                true;

            btnRegistrar.textContent =
                "Creando cuenta...";


            const respuesta =
                await fetch(
                    "/api/auth/registro",
                    {
                        method:
                            "POST",

                        headers: {

                            "Content-Type":
                                "application/json"

                        },

                        body:
                            JSON.stringify({
                                nombre,
                                correo,
                                password
                            })
                    }
                );


            const resultado =
                await respuesta.json();


            if (!respuesta.ok) {

                throw new Error(
                    resultado.mensaje ||
                    "No se pudo crear la cuenta."
                );

            }


            mostrarExito(
                "Cuenta creada correctamente. Redirigiendo al inicio de sesión..."
            );


            formRegistro.reset();


            setTimeout(
                function () {

                    window.location.href =
                        "/";

                },
                1500
            );


        } catch (error) {

            console.error(
                "Error registrando usuario:",
                error
            );


            mostrarError(
                error.message ||
                "No se pudo crear la cuenta."
            );


        } finally {

            btnRegistrar.disabled =
                false;

            btnRegistrar.textContent =
                "Crear cuenta";

        }

    }
);


/* =================================
   MENSAJES
================================= */

function limpiarMensaje() {

    mensajeRegistro.textContent =
        "";

    mensajeRegistro.className =
        "mensaje";

}


function mostrarError(texto) {

    mensajeRegistro.textContent =
        texto;

    mensajeRegistro.className =
        "mensaje mensaje-error";

}


function mostrarExito(texto) {

    mensajeRegistro.textContent =
        texto;

    mensajeRegistro.className =
        "mensaje mensaje-exito";

}