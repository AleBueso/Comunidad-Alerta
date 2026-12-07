/* =========================================================
   MIDDLEWARE DE ROLES
========================================================= */

function verificarRol(...rolesPermitidos) {

    return function (req, res, next) {

        if (!req.usuario) {

            return res
                .status(401)
                .json({
                    mensaje:
                        "Usuario no autenticado"
                });

        }


        const rolUsuario =
            req.usuario.rol;


        if (
            !rolesPermitidos.includes(
                rolUsuario
            )
        ) {

            return res
                .status(403)
                .json({
                    mensaje:
                        "No tienes permisos para realizar esta acción"
                });

        }


        next();

    };

}


module.exports = {
    verificarRol
};