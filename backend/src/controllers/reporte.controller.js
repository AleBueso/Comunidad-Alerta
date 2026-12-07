const reporteService =
    require("../services/reporte.service");


/* =========================================================
   OBTENER TODOS LOS REPORTES
========================================================= */

const obtenerReportes =
    async (req, res) => {

        try {

            const reportes =
                await reporteService.obtenerReportes();

            res.json({
                mensaje:
                    "Listado de reportes de Comunidad Alerta",
                datos:
                    reportes
            });

        } catch (error) {

            console.error(
                "Error consultando reportes:",
                error
            );

            res.status(500).json({
                mensaje:
                    "Error al consultar los reportes"
            });

        }

    };


/* =========================================================
   OBTENER MIS REPORTES
========================================================= */

const obtenerMisReportes =
    async (req, res) => {

        try {

            const idUsuario =
                req.usuario.id;

            const reportes =
                await reporteService
                    .obtenerMisReportes(
                        idUsuario
                    );

            res.json({
                mensaje:
                    "Listado de reportes del usuario",
                datos:
                    reportes
            });

        } catch (error) {

            console.error(
                "Error consultando mis reportes:",
                error
            );

            res.status(500).json({
                mensaje:
                    "Error al consultar tus reportes"
            });

        }

    };


/* =========================================================
   CREAR REPORTE
========================================================= */

const crearReporte =
    async (req, res) => {

        try {

            const {
                idCategoria,
                titulo,
                descripcion,
                gravedad,
                latitud,
                longitud
            } = req.body;


            if (
                !idCategoria ||
                !titulo ||
                !descripcion ||
                !gravedad
            ) {

                return res
                    .status(400)
                    .json({
                        mensaje:
                            "Faltan datos obligatorios"
                    });

            }


            const idUsuario =
                req.usuario.id;


            let evidencia =
                null;


            if (req.file) {

                evidencia = {
                    rutaArchivo:
                        `/uploads/reportes/${req.file.filename}`,
                    tipoArchivo:
                        req.file.mimetype
                };

            }


            const nuevoReporte =
                await reporteService
                    .crearReporte({

                        idUsuario,

                        idCategoria:
                            Number(idCategoria),

                        titulo,

                        descripcion,

                        gravedad,

                        latitud:
                            latitud !== undefined &&
                            latitud !== ""
                                ? Number(latitud)
                                : null,

                        longitud:
                            longitud !== undefined &&
                            longitud !== ""
                                ? Number(longitud)
                                : null,

                        evidencia

                    });


            res
                .status(201)
                .json({
                    mensaje:
                        "Reporte creado correctamente",
                    datos:
                        nuevoReporte
                });


        } catch (error) {

            console.error(
                "Error creando reporte:",
                error
            );

            res
                .status(
                    error.status || 500
                )
                .json({
                    mensaje:
                        error.status
                            ? error.message
                            : "Error al crear el reporte"
                });

        }

    };


/* =========================================================
   ACTUALIZAR ESTADO
   ADMINISTRADOR
========================================================= */

const actualizarEstadoReporte =
    async (req, res) => {

        try {

            const idReporte =
                Number(req.params.id);

            const {
                estado
            } = req.body;


            if (
                !Number.isInteger(idReporte) ||
                idReporte <= 0
            ) {

                return res
                    .status(400)
                    .json({
                        mensaje:
                            "ID de reporte no válido"
                    });

            }


            if (!estado) {

                return res
                    .status(400)
                    .json({
                        mensaje:
                            "Debe indicar el nuevo estado"
                    });

            }


            const nuevoEstado =
                String(estado)
                    .trim()
                    .toUpperCase();


            const reporte =
                await reporteService
                    .actualizarEstadoReporte(
                        idReporte,
                        nuevoEstado
                    );


            res.json({
                mensaje:
                    "Estado actualizado correctamente",
                datos:
                    reporte
            });


        } catch (error) {

            console.error(
                "Error actualizando estado:",
                error
            );


            res
                .status(
                    error.status || 500
                )
                .json({
                    mensaje:
                        error.status
                            ? error.message
                            : "Error al actualizar el estado del reporte"
                });

        }

    };


/* =========================================================
   EXPORTACIONES
========================================================= */

module.exports = {
    obtenerReportes,
    obtenerMisReportes,
    crearReporte,
    actualizarEstadoReporte
};