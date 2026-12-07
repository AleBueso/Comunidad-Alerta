const {
    sql,
    pool,
    poolConnect
} = require("../config/db");


/* =========================================================
   OBTENER TODOS LOS REPORTES
========================================================= */

async function obtenerReportes() {

    await poolConnect;

    const resultado =
        await pool
            .request()
            .query(`
                SELECT
                    r.id_reporte AS id,
                    r.titulo,
                    r.descripcion,

                    c.id_categoria AS idCategoria,
                    c.nombre AS categoria,

                    r.gravedad,
                    r.estado,
                    r.latitud,
                    r.longitud,
                    r.fecha,

                    u.id_usuario AS idUsuario,
                    u.nombre AS usuario,

                    ev.ruta_archivo AS evidencia,
                    ev.tipo_archivo AS tipoEvidencia

                FROM Reporte r

                INNER JOIN Categoria c
                    ON c.id_categoria = r.id_categoria

                INNER JOIN Usuario u
                    ON u.id_usuario = r.id_usuario

                OUTER APPLY (
                    SELECT TOP 1
                        e.ruta_archivo,
                        e.tipo_archivo

                    FROM Evidencia e

                    WHERE
                        e.id_reporte = r.id_reporte

                    ORDER BY
                        e.fecha DESC
                ) ev

                ORDER BY
                    r.fecha DESC;
            `);

    return resultado.recordset;
}


/* =========================================================
   OBTENER MIS REPORTES
========================================================= */

async function obtenerMisReportes(
    idUsuario
) {

    await poolConnect;

    const resultado =
        await pool
            .request()
            .input(
                "idUsuario",
                sql.Int,
                idUsuario
            )
            .query(`
                SELECT
                    r.id_reporte AS id,
                    r.titulo,
                    r.descripcion,

                    c.id_categoria AS idCategoria,
                    c.nombre AS categoria,

                    r.gravedad,
                    r.estado,
                    r.latitud,
                    r.longitud,
                    r.fecha,

                    u.id_usuario AS idUsuario,
                    u.nombre AS usuario,

                    ev.ruta_archivo AS evidencia,
                    ev.tipo_archivo AS tipoEvidencia

                FROM Reporte r

                INNER JOIN Categoria c
                    ON c.id_categoria = r.id_categoria

                INNER JOIN Usuario u
                    ON u.id_usuario = r.id_usuario

                OUTER APPLY (
                    SELECT TOP 1
                        e.ruta_archivo,
                        e.tipo_archivo

                    FROM Evidencia e

                    WHERE
                        e.id_reporte = r.id_reporte

                    ORDER BY
                        e.fecha DESC
                ) ev

                WHERE
                    r.id_usuario = @idUsuario

                ORDER BY
                    r.fecha DESC;
            `);

    return resultado.recordset;
}


/* =========================================================
   CREAR REPORTE
========================================================= */

async function crearReporte(
    datos
) {

    await poolConnect;

    const {
        idUsuario,
        idCategoria,
        titulo,
        descripcion,
        gravedad,
        latitud,
        longitud,
        evidencia
    } = datos;


    /* Validar categoría */

    const categoriaExiste =
        await pool
            .request()
            .input(
                "idCategoria",
                sql.Int,
                idCategoria
            )
            .query(`
                SELECT
                    id_categoria

                FROM Categoria

                WHERE
                    id_categoria = @idCategoria;
            `);


    if (
        categoriaExiste.recordset.length === 0
    ) {

        const error =
            new Error(
                "La categoría indicada no existe"
            );

        error.status = 400;

        throw error;
    }


    /* Transacción */

    const transaction =
        new sql.Transaction(
            pool
        );


    await transaction.begin();


    try {

        /* Crear reporte */

        const requestReporte =
            new sql.Request(
                transaction
            );


        requestReporte.input(
            "idUsuario",
            sql.Int,
            idUsuario
        );


        requestReporte.input(
            "idCategoria",
            sql.Int,
            idCategoria
        );


        requestReporte.input(
            "titulo",
            sql.NVarChar(150),
            titulo.trim()
        );


        requestReporte.input(
            "descripcion",
            sql.NVarChar(1000),
            descripcion.trim()
        );


        requestReporte.input(
            "gravedad",
            sql.NVarChar(20),
            gravedad
        );


        requestReporte.input(
            "latitud",
            sql.Decimal(10, 7),
            latitud ?? null
        );


        requestReporte.input(
            "longitud",
            sql.Decimal(10, 7),
            longitud ?? null
        );


        const resultadoReporte =
            await requestReporte.query(`
                INSERT INTO Reporte (
                    id_usuario,
                    id_categoria,
                    titulo,
                    descripcion,
                    gravedad,
                    latitud,
                    longitud
                )

                OUTPUT
                    INSERTED.id_reporte AS id,
                    INSERTED.id_usuario AS idUsuario,
                    INSERTED.id_categoria AS idCategoria,
                    INSERTED.titulo,
                    INSERTED.descripcion,
                    INSERTED.gravedad,
                    INSERTED.estado,
                    INSERTED.latitud,
                    INSERTED.longitud,
                    INSERTED.fecha

                VALUES (
                    @idUsuario,
                    @idCategoria,
                    @titulo,
                    @descripcion,
                    @gravedad,
                    @latitud,
                    @longitud
                );
            `);


        const reporte =
            resultadoReporte.recordset[0];


        /* Crear evidencia, si existe */

        if (evidencia) {

            const requestEvidencia =
                new sql.Request(
                    transaction
                );


            requestEvidencia.input(
                "idReporte",
                sql.Int,
                reporte.id
            );


            requestEvidencia.input(
                "rutaArchivo",
                sql.NVarChar(500),
                evidencia.rutaArchivo
            );


            requestEvidencia.input(
                "tipoArchivo",
                sql.NVarChar(100),
                evidencia.tipoArchivo
            );


            await requestEvidencia.query(`
                INSERT INTO Evidencia (
                    id_reporte,
                    ruta_archivo,
                    tipo_archivo
                )

                VALUES (
                    @idReporte,
                    @rutaArchivo,
                    @tipoArchivo
                );
            `);


            reporte.evidencia =
                evidencia.rutaArchivo;


            reporte.tipoEvidencia =
                evidencia.tipoArchivo;

        } else {

            reporte.evidencia =
                null;

            reporte.tipoEvidencia =
                null;
        }


        await transaction.commit();


        return reporte;


    } catch (error) {

        try {

            await transaction.rollback();

        } catch (rollbackError) {

            console.error(
                "Error haciendo rollback:",
                rollbackError
            );

        }


        throw error;
    }

}


/* =========================================================
   ACTUALIZAR ESTADO DEL REPORTE
========================================================= */

async function actualizarEstadoReporte(
    idReporte,
    nuevoEstado
) {

    await poolConnect;


    const estadosPermitidos = [
        "REPORTADO",
        "EN VERIFICACIÓN",
        "VERIFICADO",
        "EN ATENCIÓN",
        "RESUELTO",
        "RECHAZADO"
    ];


    if (
        !estadosPermitidos.includes(
            nuevoEstado
        )
    ) {

        const error =
            new Error(
                "Estado de reporte no válido"
            );

        error.status = 400;

        throw error;
    }


    const reporteExiste =
        await pool
            .request()
            .input(
                "idReporte",
                sql.Int,
                idReporte
            )
            .query(`
                SELECT
                    id_reporte,
                    estado

                FROM Reporte

                WHERE
                    id_reporte = @idReporte;
            `);


    if (
        reporteExiste.recordset.length === 0
    ) {

        const error =
            new Error(
                "El reporte no existe"
            );

        error.status = 404;

        throw error;
    }


    const resultado =
        await pool
            .request()
            .input(
                "idReporte",
                sql.Int,
                idReporte
            )
            .input(
                "nuevoEstado",
                sql.NVarChar(30),
                nuevoEstado
            )
            .query(`
                UPDATE Reporte

                SET
                    estado = @nuevoEstado

                OUTPUT
                    INSERTED.id_reporte AS id,
                    INSERTED.estado

                WHERE
                    id_reporte = @idReporte;
            `);


    return resultado.recordset[0];
}


/* =========================================================
   EXPORTACIONES
========================================================= */

module.exports = {
    obtenerReportes,
    obtenerMisReportes,
    crearReporte,
    actualizarEstadoReporte
};