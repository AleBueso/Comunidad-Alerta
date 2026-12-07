const express =
    require("express");

const {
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
} =
    require("../controllers/analisis.controller");

const {
    verificarToken
} =
    require("../middlewares/auth.middleware");


const router =
    express.Router();


/* =========================================================
   TODAS LAS RUTAS REQUIEREN AUTENTICACIÓN
========================================================= */

router.use(
    verificarToken
);


/* =========================================================
   RESUMEN GENERAL
========================================================= */

router.get(
    "/resumen",
    obtenerResumen
);


/* =========================================================
   REPORTES POR CATEGORÍA
========================================================= */

router.get(
    "/categorias",
    obtenerReportesPorCategoria
);


/* =========================================================
   REPORTES POR GRAVEDAD
========================================================= */

router.get(
    "/gravedad",
    obtenerReportesPorGravedad
);


/* =========================================================
   REPORTES POR ESTADO
========================================================= */

router.get(
    "/estados",
    obtenerReportesPorEstado
);


/* =========================================================
   REPORTES POR DÍA DE LA SEMANA
========================================================= */

router.get(
    "/dias",
    obtenerReportesPorDiaSemana
);


/* =========================================================
   REPORTES POR HORA
========================================================= */

router.get(
    "/horas",
    obtenerReportesPorHora
);


/* =========================================================
   REPORTES POR MES
========================================================= */

router.get(
    "/meses",
    obtenerReportesPorMes
);


/* =========================================================
   CALIDAD Y LIMPIEZA DE DATOS
========================================================= */

router.get(
    "/calidad",
    obtenerCalidadDatos
);


/* =========================================================
   DATASET LIMPIO PARA DBSCAN
========================================================= */

router.get(
    "/dataset",
    obtenerDatosParaDBSCAN
);


/* =========================================================
   MODELO DBSCAN
========================================================= */

router.get(
    "/clusters",
    obtenerClustersDBSCAN
);


module.exports =
    router;