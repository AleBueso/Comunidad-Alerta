const express =
    require("express");

const path =
    require("path");


/* =========================================================
   RUTAS
========================================================= */

const authRoutes =
    require(
        "./routes/auth.routes"
    );

const categoriaRoutes =
    require(
        "./routes/categoria.routes"
    );

const reporteRoutes =
    require(
        "./routes/reporte.routes"
    );

const analisisRoutes =
    require(
        "./routes/analisis.routes"
    );


/* =========================================================
   APLICACIÓN EXPRESS
========================================================= */

const app =
    express();


/* =========================================================
   MIDDLEWARES GENERALES
========================================================= */

app.use(
    express.json()
);


app.use(
    express.urlencoded({
        extended: true
    })
);


/* =========================================================
   EVITAR CACHÉ EN LA API
========================================================= */

app.use(
    "/api",
    function (req, res, next) {

        res.set(
            "Cache-Control",
            "no-store, no-cache, must-revalidate, proxy-revalidate"
        );

        res.set(
            "Pragma",
            "no-cache"
        );

        res.set(
            "Expires",
            "0"
        );

        next();

    }
);


/* =========================================================
   ARCHIVOS SUBIDOS
========================================================= */

app.use(
    "/uploads",
    express.static(
        path.join(
            __dirname,
            "../uploads"
        )
    )
);


/* =========================================================
   FRONTEND
========================================================= */

app.use(
    express.static(
        path.join(
            __dirname,
            "../../frontend"
        )
    )
);


/* =========================================================
   ENDPOINT DE PRUEBA
========================================================= */

app.get(
    "/api",
    function (req, res) {

        res.json({
            mensaje:
                "API de Comunidad Alerta funcionando correctamente"
        });

    }
);


/* =========================================================
   RUTAS DE AUTENTICACIÓN
========================================================= */

app.use(
    "/api/auth",
    authRoutes
);


/* =========================================================
   RUTAS DE CATEGORÍAS
========================================================= */

app.use(
    "/api/categorias",
    categoriaRoutes
);


/* =========================================================
   RUTAS DE REPORTES
========================================================= */

app.use(
    "/api/reportes",
    reporteRoutes
);


/* =========================================================
   RUTAS DE ANÁLISIS / CIENCIA DE DATOS
========================================================= */

app.use(
    "/api/analisis",
    analisisRoutes
);


/* =========================================================
   RUTA PRINCIPAL
========================================================= */

app.get(
    "/",
    function (req, res) {

        res.sendFile(
            path.join(
                __dirname,
                "../../frontend/index.html"
            )
        );

    }
);


/* =========================================================
   404 PARA RUTAS API NO ENCONTRADAS
========================================================= */

app.use(
    "/api",
    function (req, res) {

        res.status(404).json({
            mensaje:
                "Ruta de API no encontrada"
        });

    }
);


/* =========================================================
   MANEJADOR GENERAL DE ERRORES
========================================================= */

app.use(
    function (
        error,
        req,
        res,
        next
    ) {

        console.error(
            "Error general:",
            error
        );


        if (
            error &&
            error.code ===
                "LIMIT_FILE_SIZE"
        ) {

            return res
                .status(400)
                .json({
                    mensaje:
                        "La fotografía supera el tamaño máximo permitido."
                });

        }


        res
            .status(
                error.status ||
                500
            )
            .json({

                mensaje:
                    error.message ||
                    "Error interno del servidor"

            });

    }
);


module.exports =
    app;