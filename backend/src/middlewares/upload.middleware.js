const multer = require("multer");
const path = require("path");
const fs = require("fs");


const carpetaUploads =
    path.join(
        __dirname,
        "../../uploads/reportes"
    );


if (!fs.existsSync(carpetaUploads)) {

    fs.mkdirSync(
        carpetaUploads,
        {
            recursive: true
        }
    );

}


const storage =
    multer.diskStorage({

        destination:
            function (
                req,
                file,
                callback
            ) {

                callback(
                    null,
                    carpetaUploads
                );

            },


        filename:
            function (
                req,
                file,
                callback
            ) {

                const extension =
                    path.extname(
                        file.originalname
                    );


                const nombreArchivo =
                    `reporte-${Date.now()}-${Math.round(
                        Math.random() * 1000000
                    )}${extension}`;


                callback(
                    null,
                    nombreArchivo
                );

            }

    });


const filtroArchivos =
    function (
        req,
        file,
        callback
    ) {

        const tiposPermitidos = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];


        if (
            tiposPermitidos.includes(
                file.mimetype
            )
        ) {

            callback(
                null,
                true
            );

        } else {

            callback(
                new Error(
                    "Solo se permiten imágenes JPG, PNG o WEBP."
                ),
                false
            );

        }

    };


const upload =
    multer({

        storage,

        fileFilter:
            filtroArchivos,

        limits: {

            fileSize:
                5 * 1024 * 1024

        }

    });


module.exports =
    upload;