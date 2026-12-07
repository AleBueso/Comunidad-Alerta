const CACHE_NAME =
    "comunidad-alerta-v5";


const ARCHIVOS_ESTATICOS = [

    "/",

    "/index.html",

    "/registro.html",

    "/dashboard.html",

    "/css/login.css",

    "/css/registro.css",

    "/css/styles.css",

    "/js/login.js",

    "/js/registro.js",

    "/js/app.js",

    "/js/pwa.js",

    "/manifest.webmanifest"

];


/* =================================
   INSTALAR
================================= */

self.addEventListener(
    "install",
    function (event) {

        event.waitUntil(

            caches
                .open(
                    CACHE_NAME
                )
                .then(
                    function (cache) {

                        return cache.addAll(
                            ARCHIVOS_ESTATICOS
                        );

                    }
                )

        );


        self.skipWaiting();

    }
);


/* =================================
   ACTIVAR
================================= */

self.addEventListener(
    "activate",
    function (event) {

        event.waitUntil(

            caches
                .keys()
                .then(
                    function (claves) {

                        return Promise.all(

                            claves
                                .filter(
                                    function (clave) {

                                        return (
                                            clave !==
                                            CACHE_NAME
                                        );

                                    }
                                )
                                .map(
                                    function (clave) {

                                        return caches.delete(
                                            clave
                                        );

                                    }
                                )

                        );

                    }
                )

        );


        self.clients.claim();

    }
);


/* =================================
   PETICIONES
================================= */

self.addEventListener(
    "fetch",
    function (event) {

        const url =
            new URL(
                event.request.url
            );


        /*
            La API siempre debe consultar
            información actualizada.
        */

        if (
            url.pathname.startsWith(
                "/api/"
            )
        ) {

            return;

        }


        /*
            No almacenar POST, PUT,
            PATCH o DELETE.
        */

        if (
            event.request.method !==
            "GET"
        ) {

            return;

        }


        event.respondWith(

            caches
                .match(
                    event.request
                )
                .then(
                    function (
                        respuestaCache
                    ) {

                        if (
                            respuestaCache
                        ) {

                            return respuestaCache;

                        }


                        return fetch(
                            event.request
                        );

                    }
                )

        );

    }
);