const { pool, poolConnect } = require("../config/db");

const {
    ejecutarDBSCAN
} = require("./dbscan.service");


/* =========================================================
   LÍMITES GEOGRÁFICOS DEL PROYECTO

   Para el análisis de Comunidad Alerta se consideran
   válidas únicamente coordenadas dentro de Honduras.

   Latitud aproximada:   12 a 17
   Longitud aproximada: -90 a -83
========================================================= */

const LATITUD_MINIMA = 12;
const LATITUD_MAXIMA = 17;

const LONGITUD_MINIMA = -90;
const LONGITUD_MAXIMA = -83;


/* =========================================================
   RESUMEN GENERAL
========================================================= */

async function obtenerResumen() {

    await poolConnect;

    const resultado = await pool.request().query(`
        SELECT
            COUNT(*) AS totalReportes,

            COALESCE(
                SUM(
                    CASE
                        WHEN UPPER(LTRIM(RTRIM(gravedad)))
                             IN (N'CRÍTICA', N'CRITICA')
                        THEN 1
                        ELSE 0
                    END
                ),
                0
            ) AS reportesCriticos,

            COALESCE(
                SUM(
                    CASE
                        WHEN UPPER(LTRIM(RTRIM(estado))) = N'RESUELTO'
                        THEN 1
                        ELSE 0
                    END
                ),
                0
            ) AS reportesResueltos,

            COALESCE(
                SUM(
                    CASE
                        WHEN latitud IS NOT NULL
                        AND longitud IS NOT NULL
                        THEN 1
                        ELSE 0
                    END
                ),
                0
            ) AS reportesGeorreferenciados

        FROM Reporte;
    `);

    return resultado.recordset[0];
}


/* =========================================================
   REPORTES POR CATEGORÍA
========================================================= */

async function obtenerReportesPorCategoria() {

    await poolConnect;

    const resultado = await pool.request().query(`
        SELECT
            c.nombre AS categoria,
            COUNT(r.id_reporte) AS cantidad

        FROM Categoria c

        LEFT JOIN Reporte r
            ON r.id_categoria = c.id_categoria

        GROUP BY
            c.id_categoria,
            c.nombre

        ORDER BY
            cantidad DESC;
    `);

    return resultado.recordset;
}


/* =========================================================
   REPORTES POR GRAVEDAD
========================================================= */

async function obtenerReportesPorGravedad() {

    await poolConnect;

    const resultado = await pool.request().query(`
        SELECT
            UPPER(LTRIM(RTRIM(gravedad))) AS gravedad,
            COUNT(*) AS cantidad

        FROM Reporte

        WHERE gravedad IS NOT NULL

        GROUP BY
            UPPER(LTRIM(RTRIM(gravedad)))

        ORDER BY
            cantidad DESC;
    `);

    return resultado.recordset;
}


/* =========================================================
   REPORTES POR ESTADO
========================================================= */

async function obtenerReportesPorEstado() {

    await poolConnect;

    const resultado = await pool.request().query(`
        SELECT
            UPPER(LTRIM(RTRIM(estado))) AS estado,
            COUNT(*) AS cantidad

        FROM Reporte

        WHERE estado IS NOT NULL

        GROUP BY
            UPPER(LTRIM(RTRIM(estado)))

        ORDER BY
            cantidad DESC;
    `);

    return resultado.recordset;
}


/* =========================================================
   REPORTES POR DÍA DE LA SEMANA
========================================================= */

async function obtenerReportesPorDiaSemana() {

    await poolConnect;

    const resultado = await pool.request().query(`
        SET LANGUAGE Spanish;

        SELECT
            DATENAME(WEEKDAY, fecha) AS dia,
            DATEPART(WEEKDAY, fecha) AS numeroDia,
            COUNT(*) AS cantidad

        FROM Reporte

        WHERE fecha IS NOT NULL

        GROUP BY
            DATENAME(WEEKDAY, fecha),
            DATEPART(WEEKDAY, fecha)

        ORDER BY
            numeroDia;
    `);

    return resultado.recordset;
}


/* =========================================================
   REPORTES POR HORA
========================================================= */

async function obtenerReportesPorHora() {

    await poolConnect;

    const resultado = await pool.request().query(`
        SELECT
            DATEPART(HOUR, fecha) AS hora,
            COUNT(*) AS cantidad

        FROM Reporte

        WHERE fecha IS NOT NULL

        GROUP BY
            DATEPART(HOUR, fecha)

        ORDER BY
            hora;
    `);

    return resultado.recordset;
}


/* =========================================================
   REPORTES POR MES
========================================================= */

async function obtenerReportesPorMes() {

    await poolConnect;

    const resultado = await pool.request().query(`
        SELECT
            MONTH(fecha) AS numeroMes,
            COUNT(*) AS cantidad

        FROM Reporte

        WHERE fecha IS NOT NULL

        GROUP BY
            MONTH(fecha)

        ORDER BY
            numeroMes;
    `);

    const nombresMeses = [
        "",
        "enero",
        "febrero",
        "marzo",
        "abril",
        "mayo",
        "junio",
        "julio",
        "agosto",
        "septiembre",
        "octubre",
        "noviembre",
        "diciembre"
    ];

    return resultado.recordset.map(function (registro) {

        return {
            mes: nombresMeses[registro.numeroMes],
            numeroMes: registro.numeroMes,
            cantidad: registro.cantidad
        };

    });
}


/* =========================================================
   CALIDAD Y LIMPIEZA DE DATOS
========================================================= */

async function obtenerCalidadDatos() {

    await poolConnect;

    const resultado = await pool.request().query(`
        WITH Duplicados AS (

            SELECT
                COUNT(*) AS cantidad

            FROM Reporte

            GROUP BY
                titulo,
                descripcion,
                id_categoria,
                gravedad,
                estado,
                latitud,
                longitud,
                fecha

            HAVING COUNT(*) > 1

        ),

        ConteoDuplicados AS (

            SELECT
                COALESCE(
                    SUM(cantidad - 1),
                    0
                ) AS duplicados

            FROM Duplicados

        )

        SELECT

            COUNT(*) AS totalRegistros,


            /* =============================================
               COORDENADAS NULAS
            ============================================== */

            COALESCE(
                SUM(
                    CASE
                        WHEN latitud IS NULL
                        OR longitud IS NULL
                        THEN 1
                        ELSE 0
                    END
                ),
                0
            ) AS coordenadasNulas,


            /* =============================================
               COORDENADAS FUERA DEL ÁREA DEL PROYECTO

               Ejemplo detectado:
               latitud 6
               longitud -4

               Aunque son coordenadas válidas mundialmente,
               no pertenecen al área geográfica analizada.
            ============================================== */

            COALESCE(
                SUM(
                    CASE
                        WHEN
                            latitud IS NOT NULL
                            AND longitud IS NOT NULL
                            AND (
                                latitud < ${LATITUD_MINIMA}
                                OR latitud > ${LATITUD_MAXIMA}
                                OR longitud < ${LONGITUD_MINIMA}
                                OR longitud > ${LONGITUD_MAXIMA}
                            )
                        THEN 1
                        ELSE 0
                    END
                ),
                0
            ) AS coordenadasInvalidas,


            /* =============================================
               FECHAS NULAS
            ============================================== */

            COALESCE(
                SUM(
                    CASE
                        WHEN fecha IS NULL
                        THEN 1
                        ELSE 0
                    END
                ),
                0
            ) AS fechasNulas,


            /* =============================================
               CATEGORÍAS NULAS
            ============================================== */

            COALESCE(
                SUM(
                    CASE
                        WHEN id_categoria IS NULL
                        THEN 1
                        ELSE 0
                    END
                ),
                0
            ) AS categoriasNulas,


            /* =============================================
               GRAVEDAD NULA
            ============================================== */

            COALESCE(
                SUM(
                    CASE
                        WHEN gravedad IS NULL
                        OR LTRIM(RTRIM(gravedad)) = ''
                        THEN 1
                        ELSE 0
                    END
                ),
                0
            ) AS gravedadNula,


            /* =============================================
               REGISTROS VÁLIDOS PARA DBSCAN

               Deben cumplir todas las condiciones:
               - coordenadas existentes
               - coordenadas dentro de Honduras
               - fecha
               - categoría
               - gravedad
            ============================================== */

            COALESCE(
                SUM(
                    CASE
                        WHEN
                            latitud IS NOT NULL
                            AND longitud IS NOT NULL

                            AND latitud BETWEEN
                                ${LATITUD_MINIMA}
                                AND
                                ${LATITUD_MAXIMA}

                            AND longitud BETWEEN
                                ${LONGITUD_MINIMA}
                                AND
                                ${LONGITUD_MAXIMA}

                            AND fecha IS NOT NULL

                            AND id_categoria IS NOT NULL

                            AND gravedad IS NOT NULL
                            AND LTRIM(RTRIM(gravedad)) <> ''

                        THEN 1
                        ELSE 0
                    END
                ),
                0
            ) AS registrosValidosParaDBSCAN,


            /* =============================================
               DUPLICADOS
            ============================================== */

            (
                SELECT duplicados
                FROM ConteoDuplicados
            ) AS registrosDuplicados


        FROM Reporte;
    `);

    return resultado.recordset[0];
}


/* =========================================================
   DATASET LIMPIO PARA DBSCAN
========================================================= */

async function obtenerDatosParaDBSCAN() {

    await poolConnect;

    const resultado = await pool.request().query(`
        SELECT
            r.id_reporte,
            r.titulo,
            r.descripcion,
            r.gravedad,
            r.estado,
            r.latitud,
            r.longitud,
            r.fecha,
            r.id_categoria,
            c.nombre AS categoria

        FROM Reporte r

        INNER JOIN Categoria c
            ON r.id_categoria = c.id_categoria

        WHERE

            /* Coordenadas obligatorias */

            r.latitud IS NOT NULL
            AND r.longitud IS NOT NULL


            /* Coordenadas dentro del área del proyecto */

            AND r.latitud BETWEEN
                ${LATITUD_MINIMA}
                AND
                ${LATITUD_MAXIMA}

            AND r.longitud BETWEEN
                ${LONGITUD_MINIMA}
                AND
                ${LONGITUD_MAXIMA}


            /* Fecha obligatoria */

            AND r.fecha IS NOT NULL


            /* Gravedad obligatoria */

            AND r.gravedad IS NOT NULL
            AND LTRIM(RTRIM(r.gravedad)) <> ''


            /* Categoría obligatoria */

            AND r.id_categoria IS NOT NULL


        ORDER BY
            r.id_reporte;
    `);


    return resultado.recordset.map(
        function (registro) {

            return {

                idReporte:
                    registro.id_reporte,

                titulo:
                    registro.titulo,

                descripcion:
                    registro.descripcion,

                categoria:
                    registro.categoria,

                gravedad:
                    registro.gravedad
                        ? registro.gravedad
                            .trim()
                            .toUpperCase()
                        : null,

                estado:
                    registro.estado
                        ? registro.estado
                            .trim()
                            .toUpperCase()
                        : null,

                latitud:
                    Number(
                        registro.latitud
                    ),

                longitud:
                    Number(
                        registro.longitud
                    ),

                fecha:
                    registro.fecha

            };

        }
    );
}


/* =========================================================
   OBTENER VALOR PREDOMINANTE
========================================================= */

function obtenerValorPredominante(
    valores
) {

    const conteo = {};


    valores.forEach(
        function (valor) {

            if (!valor) {

                return;

            }


            if (!conteo[valor]) {

                conteo[valor] = 0;

            }


            conteo[valor]++;

        }
    );


    let valorPredominante =
        null;

    let mayorCantidad =
        0;


    Object.keys(conteo).forEach(
        function (valor) {

            if (
                conteo[valor]
                >
                mayorCantidad
            ) {

                valorPredominante =
                    valor;

                mayorCantidad =
                    conteo[valor];

            }

        }
    );


    return {

        valor:
            valorPredominante,

        cantidad:
            mayorCantidad

    };
}


/* =========================================================
   CALCULAR CENTRO GEOGRÁFICO
========================================================= */

function calcularCentroCluster(
    reportes
) {

    if (
        !reportes
        ||
        reportes.length === 0
    ) {

        return {

            latitud:
                null,

            longitud:
                null

        };

    }


    const sumaLatitudes =
        reportes.reduce(
            function (
                total,
                reporte
            ) {

                return (
                    total
                    +
                    reporte.latitud
                );

            },
            0
        );


    const sumaLongitudes =
        reportes.reduce(
            function (
                total,
                reporte
            ) {

                return (
                    total
                    +
                    reporte.longitud
                );

            },
            0
        );


    return {

        latitud:
            Number(
                (
                    sumaLatitudes
                    /
                    reportes.length
                ).toFixed(6)
            ),

        longitud:
            Number(
                (
                    sumaLongitudes
                    /
                    reportes.length
                ).toFixed(6)
            )

    };
}


/* =========================================================
   GENERAR RESUMEN DE CLUSTERS
========================================================= */

function generarResumenClusters(
    reportes
) {

    const clusters = {};


    reportes.forEach(
        function (reporte) {

            /*
                -1 significa ruido.

                Los reportes aislados no forman parte
                del resumen de zonas de concentración.
            */

            if (
                reporte.cluster === -1
                ||
                reporte.cluster === null
            ) {

                return;

            }


            if (
                !clusters[
                    reporte.cluster
                ]
            ) {

                clusters[
                    reporte.cluster
                ] = [];

            }


            clusters[
                reporte.cluster
            ].push(
                reporte
            );

        }
    );


    return Object.keys(
        clusters
    ).map(
        function (
            numeroCluster
        ) {

            const reportesCluster =
                clusters[
                    numeroCluster
                ];


            const centro =
                calcularCentroCluster(
                    reportesCluster
                );


            const categoriaPredominante =
                obtenerValorPredominante(
                    reportesCluster.map(
                        function (
                            reporte
                        ) {

                            return (
                                reporte.categoria
                            );

                        }
                    )
                );


            const gravedadPredominante =
                obtenerValorPredominante(
                    reportesCluster.map(
                        function (
                            reporte
                        ) {

                            return (
                                reporte.gravedad
                            );

                        }
                    )
                );


            const estadoPredominante =
                obtenerValorPredominante(
                    reportesCluster.map(
                        function (
                            reporte
                        ) {

                            return (
                                reporte.estado
                            );

                        }
                    )
                );


            const reportesCriticos =
                reportesCluster.filter(
                    function (
                        reporte
                    ) {

                        return (

                            reporte.gravedad
                            ===
                            "CRÍTICA"

                            ||

                            reporte.gravedad
                            ===
                            "CRITICA"

                        );

                    }
                ).length;


            return {

                cluster:
                    Number(
                        numeroCluster
                    ),

                cantidadReportes:
                    reportesCluster.length,

                centro: {

                    latitud:
                        centro.latitud,

                    longitud:
                        centro.longitud

                },

                categoriaPredominante:
                    categoriaPredominante.valor,

                cantidadCategoriaPredominante:
                    categoriaPredominante.cantidad,

                gravedadPredominante:
                    gravedadPredominante.valor,

                cantidadGravedadPredominante:
                    gravedadPredominante.cantidad,

                estadoPredominante:
                    estadoPredominante.valor,

                reportesCriticos:
                    reportesCriticos

            };

        }
    );
}


/* =========================================================
   EJECUTAR MODELO DBSCAN
========================================================= */

async function obtenerClustersDBSCAN(
    epsKm = 2,
    minPts = 3
) {

    /*
        Paso 1:
        Obtener únicamente los registros
        que superaron la limpieza.
    */

    const reportes =
        await obtenerDatosParaDBSCAN();


    /*
        Paso 2:
        Ejecutar DBSCAN.
    */

    const resultado =
        ejecutarDBSCAN(
            reportes,
            epsKm,
            minPts
        );


    /*
        Paso 3:
        Crear resumen de cada zona.
    */

    const resumenClusters =
        generarResumenClusters(
            resultado.reportes
        );


    /*
        Paso 4:
        Calcular cantidad de reportes
        que pertenecen a clusters.
    */

    const reportesAgrupados =
        resultado.reportes.filter(
            function (reporte) {

                return (
                    !reporte.esRuido
                );

            }
        ).length;


    /*
        Paso 5:
        Calcular porcentaje agrupado.
    */

    const porcentajeAgrupado =
        resultado.totalPuntos > 0
            ?
            Number(
                (
                    (
                        reportesAgrupados
                        /
                        resultado.totalPuntos
                    )
                    *
                    100
                ).toFixed(2)
            )
            :
            0;


    /*
        Resultado final del modelo.
    */

    return {

        parametros:
            resultado.parametros,

        totalPuntos:
            resultado.totalPuntos,

        totalClusters:
            resultado.totalClusters,

        reportesAgrupados:
            reportesAgrupados,

        porcentajeAgrupado:
            porcentajeAgrupado,

        totalRuido:
            resultado.totalRuido,

        porcentajeRuido:
            resultado.porcentajeRuido,

        resumenClusters:
            resumenClusters,

        reportes:
            resultado.reportes

    };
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