/* =========================================================
   SERVICIO DBSCAN
   Comunidad Alerta Intelligence

   Algoritmo de clustering geoespacial utilizando
   distancia Haversine entre coordenadas.
========================================================= */


/* =========================================================
   CONVERTIR GRADOS A RADIANES
========================================================= */

function gradosARadianes(grados) {

    return grados * (Math.PI / 180);

}


/* =========================================================
   DISTANCIA HAVERSINE

   Calcula la distancia aproximada entre dos coordenadas
   geográficas y devuelve el resultado en kilómetros.
========================================================= */

function calcularDistanciaKm(puntoA, puntoB) {

    const radioTierraKm = 6371;

    const latitud1 =
        gradosARadianes(
            Number(puntoA.latitud)
        );

    const longitud1 =
        gradosARadianes(
            Number(puntoA.longitud)
        );

    const latitud2 =
        gradosARadianes(
            Number(puntoB.latitud)
        );

    const longitud2 =
        gradosARadianes(
            Number(puntoB.longitud)
        );


    const diferenciaLatitud =
        latitud2 - latitud1;

    const diferenciaLongitud =
        longitud2 - longitud1;


    const a =
        Math.sin(diferenciaLatitud / 2) ** 2
        +
        Math.cos(latitud1)
        *
        Math.cos(latitud2)
        *
        Math.sin(diferenciaLongitud / 2) ** 2;


    const c =
        2
        *
        Math.atan2(
            Math.sqrt(a),
            Math.sqrt(1 - a)
        );


    return radioTierraKm * c;

}


/* =========================================================
   BUSCAR VECINOS

   Encuentra todos los puntos que están dentro de epsKm.
========================================================= */

function obtenerVecinos(
    reportes,
    indiceActual,
    epsKm
) {

    const vecinos = [];

    const puntoActual =
        reportes[indiceActual];


    for (
        let indice = 0;
        indice < reportes.length;
        indice++
    ) {

        const distancia =
            calcularDistanciaKm(
                puntoActual,
                reportes[indice]
            );


        if (distancia <= epsKm) {

            vecinos.push(indice);

        }

    }


    return vecinos;

}


/* =========================================================
   EXPANDIR CLUSTER
========================================================= */

function expandirCluster(
    reportes,
    etiquetas,
    visitados,
    indiceInicial,
    vecinosIniciales,
    numeroCluster,
    epsKm,
    minPts
) {

    etiquetas[indiceInicial] =
        numeroCluster;


    const cola =
        [...vecinosIniciales];


    const enCola =
        new Set(cola);


    while (cola.length > 0) {

        const indiceVecino =
            cola.shift();


        if (!visitados[indiceVecino]) {

            visitados[indiceVecino] =
                true;


            const nuevosVecinos =
                obtenerVecinos(
                    reportes,
                    indiceVecino,
                    epsKm
                );


            if (
                nuevosVecinos.length
                >= minPts
            ) {

                nuevosVecinos.forEach(
                    function (nuevoIndice) {

                        if (
                            !enCola.has(
                                nuevoIndice
                            )
                        ) {

                            cola.push(
                                nuevoIndice
                            );

                            enCola.add(
                                nuevoIndice
                            );

                        }

                    }
                );

            }

        }


        /*
            Si todavía no pertenece a ningún cluster
            o había sido marcado anteriormente como ruido,
            ahora pasa a formar parte del cluster.
        */

        if (
            etiquetas[indiceVecino] === null
            ||
            etiquetas[indiceVecino] === -1
        ) {

            etiquetas[indiceVecino] =
                numeroCluster;

        }

    }

}


/* =========================================================
   EJECUTAR DBSCAN
========================================================= */

function ejecutarDBSCAN(
    reportes,
    epsKm = 1,
    minPts = 3
) {

    if (!Array.isArray(reportes)) {

        throw new Error(
            "El dataset para DBSCAN debe ser un arreglo."
        );

    }


    if (reportes.length === 0) {

        return {
            parametros: {
                epsKm,
                minPts
            },

            totalPuntos: 0,

            totalClusters: 0,

            totalRuido: 0,

            porcentajeRuido: 0,

            reportes: []
        };

    }


    const visitados =
        new Array(
            reportes.length
        ).fill(false);


    /*
        null = todavía no clasificado
        -1   = ruido
        1+   = número de cluster
    */

    const etiquetas =
        new Array(
            reportes.length
        ).fill(null);


    let numeroCluster =
        0;


    for (
        let indice = 0;
        indice < reportes.length;
        indice++
    ) {

        if (visitados[indice]) {

            continue;

        }


        visitados[indice] =
            true;


        const vecinos =
            obtenerVecinos(
                reportes,
                indice,
                epsKm
            );


        /*
            Si no posee suficientes vecinos,
            inicialmente se considera ruido.
        */

        if (
            vecinos.length
            < minPts
        ) {

            etiquetas[indice] =
                -1;

            continue;

        }


        /*
            Se encontró una zona con suficiente
            concentración de reportes.
        */

        numeroCluster++;


        expandirCluster(
            reportes,
            etiquetas,
            visitados,
            indice,
            vecinos,
            numeroCluster,
            epsKm,
            minPts
        );

    }


    const reportesClasificados =
        reportes.map(
            function (reporte, indice) {

                return {

                    ...reporte,

                    cluster:
                        etiquetas[indice],

                    esRuido:
                        etiquetas[indice] === -1

                };

            }
        );


    const totalRuido =
        reportesClasificados.filter(
            function (reporte) {

                return reporte.esRuido;

            }
        ).length;


    const porcentajeRuido =
        Number(
            (
                (
                    totalRuido
                    /
                    reportes.length
                )
                *
                100
            ).toFixed(2)
        );


    return {

        parametros: {
            epsKm,
            minPts
        },

        totalPuntos:
            reportes.length,

        totalClusters:
            numeroCluster,

        totalRuido,

        porcentajeRuido,

        reportes:
            reportesClasificados

    };

}


/* =========================================================
   EXPORTACIONES
========================================================= */

module.exports = {
    calcularDistanciaKm,
    ejecutarDBSCAN
}