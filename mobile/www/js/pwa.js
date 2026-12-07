/* =================================
   REGISTRO DE SERVICE WORKER
================================= */

if (
    "serviceWorker" in navigator
) {

    window.addEventListener(
        "load",
        async function () {

            try {

                const registro =
                    await navigator
                        .serviceWorker
                        .register(
                            "/sw.js"
                        );


                console.log(
                    "PWA registrada correctamente.",
                    registro.scope
                );

            } catch (error) {

                console.error(
                    "Error registrando la PWA:",
                    error
                );

            }

        }
    );

}