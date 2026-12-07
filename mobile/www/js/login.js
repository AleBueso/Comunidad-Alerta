const formLogin =
    document.getElementById("formLogin");

const correoInput =
    document.getElementById("correo");

const passwordInput =
    document.getElementById("password");

const btnLogin =
    document.getElementById("btnLogin");

const btnMostrarPassword =
    document.getElementById("btnMostrarPassword");

const mensajeLogin =
    document.getElementById("mensajeLogin");

const btnRegistro =
    document.getElementById("btnRegistro");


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

        btnMostrarPassword.textContent =
            passwordOculto
                ? "Ocultar"
                : "Ver";
    }
);


/* =================================
   INICIAR SESIÓN
================================= */

formLogin.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();

        mensajeLogin.textContent = "";
        mensajeLogin.className = "mensaje";


        const correo =
            correoInput.value
                .trim()
                .toLowerCase();

        const password =
            passwordInput.value;


        if (!correo || !password) {

            mostrarError(
                "Ingrese su correo y contraseña."
            );

            return;
        }


        try {

            btnLogin.disabled = true;

            btnLogin.textContent =
                "Iniciando sesión...";


            const respuesta =
                await fetch(
                    "/api/auth/login",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify({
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
                    "No se pudo iniciar sesión."
                );

            }


            localStorage.setItem(
                "token",
                resultado.token
            );


            localStorage.setItem(
                "usuario",
                JSON.stringify(
                    resultado.usuario
                )
            );


            mostrarExito(
                "Inicio de sesión correcto."
            );


            setTimeout(
                function () {

                    window.location.href =
                        "/dashboard.html";

                },
                500
            );


        } catch (error) {

            console.error(
                "Error de login:",
                error
            );


            mostrarError(
                error.message ||
                "No se pudo iniciar sesión."
            );


        } finally {

            btnLogin.disabled =
                false;

            btnLogin.textContent =
                "Iniciar sesión";

        }

    }
);


/* =================================
   IR A CREAR CUENTA
================================= */

btnRegistro.addEventListener(
    "click",
    function () {

        window.location.href =
            "/registro.html";

    }
);


/* =================================
   MENSAJES
================================= */

function mostrarError(texto) {

    mensajeLogin.textContent =
        texto;

    mensajeLogin.className =
        "mensaje mensaje-error";
}


function mostrarExito(texto) {

    mensajeLogin.textContent =
        texto;

    mensajeLogin.className =
        "mensaje mensaje-exito";
}