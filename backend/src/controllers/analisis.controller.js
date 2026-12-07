const analisisService =
    require("../services/analisis.service");


/* =========================================================
   RESUMEN GENERAL
========================================================= */

async function obtenerResumen(req, res) {

    try {

        const resumen =
            await analisisService.obtenerResumen();

        res.json({
            mensaje:
                "Resumen de análisis obtenido correctamente",
            datos:
                resumen
        });

    } catch (error) {

        console.error(
            "Error obteniendo resumen de análisis:",
            error
        );

        res.status(500).json({
            mensaje:
                "Error al obtener el resumen de análisis"
        });

    }

}


/* =========================================================
   REPORTES POR CATEGORÍA
========================================================= */

async function obtenerReportesPorCategoria(req, res) {

    try {

        const datos =
            await analisisService
                .obtenerReportesPorCategoria();

        res.json({
            mensaje:
                "Reportes por categoría obtenidos correctamente",
            datos
        });

    } catch (error) {

        console.error(
            "Error obteniendo reportes por categoría:",
            error
        );

        res.status(500).json({
            mensaje:
                "Error al obtener los reportes por categoría"
        });

    }

}


/* =========================================================
   REPORTES POR GRAVEDAD
========================================================= */

async function obtenerReportesPorGravedad(req, res) {

    try {

        const datos =
            await analisisService
                .obtenerReportesPorGravedad();

        res.json({
            mensaje:
                "Reportes por gravedad obtenidos correctamente",
            datos
        });

    } catch (error) {

        console.error(
            "Error obteniendo reportes por gravedad:",
            error
        );

        res.status(500).json({
            mensaje:
                "Error al obtener los reportes por gravedad"
        });

    }

}


/* =========================================================
   REPORTES POR ESTADO
========================================================= */

async function obtenerReportesPorEstado(req, res) {

    try {

        const datos =
            await analisisService
                .obtenerReportesPorEstado();

        res.json({
            mensaje:
                "Reportes por estado obtenidos correctamente",
            datos
        });

    } catch (error) {

        console.error(
            "Error obteniendo reportes por estado:",
            error
        );

        res.status(500).json({
            mensaje:
                "Error al obtener los reportes por estado"
        });

    }

}


/* =========================================================
   REPORTES POR DÍA DE LA SEMANA
========================================================= */

async function obtenerReportesPorDiaSemana(req, res) {

    try {

        const datos =
            await analisisService
                .obtenerReportesPorDiaSemana();

        res.json({
            mensaje:
                "Reportes por día de la semana obtenidos correctamente",
            datos
        });

    } catch (error) {

        console.error(
            "Error obteniendo reportes por día de la semana:",
            error
        );

        res.status(500).json({
            mensaje:
                "Error al obtener los reportes por día de la semana"
        });

    }

}


/* =========================================================
   REPORTES POR HORA
========================================================= */

async function obtenerReportesPorHora(req, res) {

    try {

        const datos =
            await analisisService
                .obtenerReportesPorHora();

        res.json({
            mensaje:
                "Reportes por hora obtenidos correctamente",
            datos
        });

    } catch (error) {

        console.error(
            "Error obteniendo reportes por hora:",
            error
        );

        res.status(500).json({
            mensaje:
                "Error al obtener los reportes por hora"
        });

    }

}


/* =========================================================
   REPORTES POR MES
========================================================= */

async function obtenerReportesPorMes(req, res) {

    try {

        const datos =
            await analisisService
                .obtenerReportesPorMes();

        res.json({
            mensaje:
                "Reportes por mes obtenidos correctamente",
            datos
        });

    } catch (error) {

        console.error(
            "Error obteniendo reportes por mes:",
            error
        );

        res.status(500).json({
            mensaje:
                "Error al obtener los reportes por mes"
        });

    }

}


/* =========================================================
   CALIDAD Y LIMPIEZA DE DATOS
========================================================= */

async function obtenerCalidadDatos(req, res) {

    try {

        const datos =
            await analisisService
                .obtenerCalidadDatos();

        res.json({
            mensaje:
                "Análisis de calidad de datos obtenido correctamente",
            datos
        });

    } catch (error) {

        console.error(
            "Error obteniendo calidad de datos:",
            error
        );

        res.status(500).json({
            mensaje:
                "Error al obtener el análisis de calidad de datos"
        });

    }

}


/* =========================================================
   DATASET LIMPIO PARA DBSCAN
========================================================= */

async function obtenerDatosParaDBSCAN(req, res) {

    try {

        const datos =
            await analisisService
                .obtenerDatosParaDBSCAN();

        res.json({
            mensaje:
                "Dataset limpio para DBSCAN obtenido correctamente",

            totalRegistros:
                datos.length,

            datos
        });

    } catch (error) {

        console.error(
            "Error obteniendo dataset para DBSCAN:",
            error
        );

        res.status(500).json({
            mensaje:
                "Error al obtener el dataset para DBSCAN"
        });

    }

}


/* =========================================================
   MODELO DBSCAN
========================================================= */

async function obtenerClustersDBSCAN(req, res) {

    try {

        /*
            Parámetros del modelo.

            epsKm:
            Distancia máxima entre reportes para considerarlos
            vecinos dentro de una misma zona.

            Después de realizar pruebas con:
            1 km, 2 km y 3 km,
            se seleccionó 2 km como valor predeterminado.

            minPts:
            Cantidad mínima de reportes necesaria para formar
            una zona de concentración.
        */

        const epsKm =
            req.query.epsKm
                ? Number(req.query.epsKm)
                : 2;


        const minPts =
            req.query.minPts
                ? Number(req.query.minPts)
                : 3;


        /* =================================================
           VALIDAR EPS
        ================================================= */

        if (
            !Number.isFinite(epsKm)
            ||
            epsKm <= 0
        ) {

            return res.status(400).json({
                mensaje:
                    "El parámetro epsKm debe ser un número mayor que 0"
            });

        }


        /* =================================================
           VALIDAR MINPTS
        ================================================= */

        if (
            !Number.isInteger(minPts)
            ||
            minPts < 2
        ) {

            return res.status(400).json({
                mensaje:
                    "El parámetro minPts debe ser un número entero mayor o igual a 2"
            });

        }


        /* =================================================
           EJECUTAR MODELO
        ================================================= */

        const datos =
            await analisisService
                .obtenerClustersDBSCAN(
                    epsKm,
                    minPts
                );


        /* =================================================
           RESPUESTA
        ================================================= */

        res.json({
            mensaje:
                "Modelo DBSCAN ejecutado correctamente",

            datos
        });

    } catch (error) {

        console.error(
            "Error ejecutando DBSCAN:",
            error
        );

        res.status(500).json({
            mensaje:
                "Error al ejecutar el modelo DBSCAN"
        });

    }

}


/* =========================================================
   EXPORTACIONES
========================================================= */

module.exports = {
    obtenerResumen,
    obtenerReportesPorCategoria,
    obtenerReportesPorGravedad,
    obtenerReportesPorEstado,
    obtenerReportesPorDiaSemana,
    obtenerReportesPorHora,
    obtenerReportesPorMes,
    obtenerCalidadDatos,
    obtenerDatosParaDBSCAN,
    obtenerClustersDBSCAN
};