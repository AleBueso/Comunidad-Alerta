const express =
    require("express");

const {
    registrarUsuario,
    iniciarSesion
} =
    require("../controllers/auth.controller");

const {
    verificarToken
} =
    require("../middlewares/auth.middleware");


const router =
    express.Router();


router.post(
    "/registro",
    registrarUsuario
);


router.post(
    "/login",
    iniciarSesion
);


router.get(
    "/me",
    verificarToken,
    (req, res) => {

        res.json({

            mensaje:
                "Sesión válida.",

            usuario:
                req.usuario

        });

    }
);


module.exports =
    router;