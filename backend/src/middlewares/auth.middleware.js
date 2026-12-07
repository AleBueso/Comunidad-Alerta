const jwt = require("jsonwebtoken");


function verificarToken(req, res, next) {

    const authorization =
        req.headers.authorization;


    if (
        !authorization ||
        !authorization.startsWith("Bearer ")
    ) {

        return res.status(401).json({
            mensaje:
                "Debe iniciar sesión para acceder."
        });

    }


    const token =
        authorization.split(" ")[1];


    try {

        const usuario =
            jwt.verify(
                token,
                process.env.JWT_SECRET
            );


        req.usuario =
            usuario;


        next();

    } catch (error) {

        return res.status(401).json({
            mensaje:
                "La sesión no es válida o ha expirado."
        });

    }

}


module.exports = {
    verificarToken
};