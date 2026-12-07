const jwt = require("jsonwebtoken");

const authService =
    require("../services/auth.service");


const registrarUsuario =
    async (req, res) => {

        try {

            const {
                nombre,
                correo,
                password
            } = req.body;


            if (
                !nombre ||
                !correo ||
                !password
            ) {

                return res
                    .status(400)
                    .json({
                        mensaje:
                            "Nombre, correo y contraseña son obligatorios."
                    });

            }


            if (password.length < 8) {

                return res
                    .status(400)
                    .json({
                        mensaje:
                            "La contraseña debe tener al menos 8 caracteres."
                    });

            }


            const usuario =
                await authService.registrarUsuario({
                    nombre,
                    correo,
                    password
                });


            res.status(201).json({

                mensaje:
                    "Usuario registrado correctamente.",

                datos:
                    usuario

            });


        } catch (error) {

            console.error(
                "Error registrando usuario:",
                error
            );


            res.status(
                error.status || 500
            ).json({

                mensaje:
                    error.status
                        ? error.message
                        : "Error al registrar el usuario."

            });

        }

    };


const iniciarSesion =
    async (req, res) => {

        try {

            const {
                correo,
                password
            } = req.body;


            if (
                !correo ||
                !password
            ) {

                return res
                    .status(400)
                    .json({
                        mensaje:
                            "Correo y contraseña son obligatorios."
                    });

            }


            const usuario =
                await authService.iniciarSesion(
                    correo,
                    password
                );


            if (!process.env.JWT_SECRET) {

                throw new Error(
                    "JWT_SECRET no está configurado."
                );

            }


            const token =
                jwt.sign(
                    {
                        id: usuario.id,
                        correo: usuario.correo,
                        rol: usuario.rol
                    },
                    process.env.JWT_SECRET,
                    {
                        expiresIn: "8h"
                    }
                );


            res.json({

                mensaje:
                    "Inicio de sesión correcto.",

                token,

                usuario

            });


        } catch (error) {

            console.error(
                "Error iniciando sesión:",
                error
            );


            res.status(
                error.status || 500
            ).json({

                mensaje:
                    error.status
                        ? error.message
                        : "Error al iniciar sesión."

            });

        }

    };


module.exports = {
    registrarUsuario,
    iniciarSesion
};