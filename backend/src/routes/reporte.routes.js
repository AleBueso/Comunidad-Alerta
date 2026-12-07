const express =
    require("express");


const {
    obtenerReportes,
    obtenerMisReportes,
    crearReporte,
    actualizarEstadoReporte
} =
    require("../controllers/reporte.controller");


const {
    verificarToken
} =
    require("../middlewares/auth.middleware");


const {
    verificarRol
} =
    require("../middlewares/rol.middleware");


const upload =
    require("../middlewares/upload.middleware");


const router =
    express.Router();


/* =========================================================
   AUTENTICACIÓN PARA REPORTES
========================================================= */

router.use(
    verificarToken
);


/* =========================================================
   MIS REPORTES
========================================================= */

router.get(
    "/mios",
    obtenerMisReportes
);


/* =========================================================
   TODOS LOS REPORTES
========================================================= */

router.get(
    "/",
    obtenerReportes
);


/* =========================================================
   CREAR REPORTE
========================================================= */

router.post(
    "/",
    upload.single("evidencia"),
    crearReporte
);


/* =========================================================
   ACTUALIZAR ESTADO
   SOLO ADMINISTRADOR
========================================================= */

router.patch(
    "/:id/estado",
    verificarRol("Administrador"),
    actualizarEstadoReporte
);


module.exports =
    router;