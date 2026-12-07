const bcrypt = require("bcryptjs");

const {
    sql,
    pool,
    poolConnect
} = require("../config/db");


async function registrarUsuario(datos) {

    await poolConnect;

    const {
        nombre,
        correo,
        password
    } = datos;


    const correoNormalizado =
        correo.trim().toLowerCase();


    const usuarioExistente =
        await pool
            .request()
            .input(
                "correo",
                sql.NVarChar(150),
                correoNormalizado
            )
            .query(`
                SELECT id_usuario
                FROM Usuario
                WHERE correo = @correo;
            `);


    if (
        usuarioExistente.recordset.length > 0
    ) {

        const error =
            new Error(
                "Ya existe un usuario registrado con este correo."
            );

        error.status = 409;

        throw error;
    }


    const rolCiudadano =
        await pool
            .request()
            .query(`
                SELECT id_rol
                FROM Rol
                WHERE nombre = 'Ciudadano';
            `);


    if (
        rolCiudadano.recordset.length === 0
    ) {

        const error =
            new Error(
                "No se encontró el rol Ciudadano."
            );

        error.status = 500;

        throw error;
    }


    const idRol =
        rolCiudadano.recordset[0].id_rol;


    const passwordHash =
        await bcrypt.hash(
            password,
            12
        );


    const resultado =
        await pool
            .request()
            .input(
                "idRol",
                sql.Int,
                idRol
            )
            .input(
                "nombre",
                sql.NVarChar(100),
                nombre.trim()
            )
            .input(
                "correo",
                sql.NVarChar(150),
                correoNormalizado
            )
            .input(
                "passwordHash",
                sql.NVarChar(255),
                passwordHash
            )
            .query(`
                INSERT INTO Usuario (
                    id_rol,
                    nombre,
                    correo,
                    password_hash
                )
                OUTPUT
                    INSERTED.id_usuario AS id,
                    INSERTED.nombre,
                    INSERTED.correo,
                    INSERTED.estado,
                    INSERTED.fecha_registro AS fechaRegistro
                VALUES (
                    @idRol,
                    @nombre,
                    @correo,
                    @passwordHash
                );
            `);


    return {
        ...resultado.recordset[0],
        rol: "Ciudadano"
    };
}


async function iniciarSesion(
    correo,
    password
) {

    await poolConnect;


    const correoNormalizado =
        correo.trim().toLowerCase();


    const resultado =
        await pool
            .request()
            .input(
                "correo",
                sql.NVarChar(150),
                correoNormalizado
            )
            .query(`
                SELECT
                    u.id_usuario AS id,
                    u.nombre,
                    u.correo,
                    u.password_hash AS passwordHash,
                    u.estado,
                    r.nombre AS rol
                FROM Usuario u
                INNER JOIN Rol r
                    ON r.id_rol = u.id_rol
                WHERE u.correo = @correo;
            `);


    if (
        resultado.recordset.length === 0
    ) {

        const error =
            new Error(
                "Correo o contraseña incorrectos."
            );

        error.status = 401;

        throw error;
    }


    const usuario =
        resultado.recordset[0];


    if (!usuario.estado) {

        const error =
            new Error(
                "Este usuario se encuentra deshabilitado."
            );

        error.status = 403;

        throw error;
    }


    const passwordCorrecto =
        await bcrypt.compare(
            password,
            usuario.passwordHash
        );


    if (!passwordCorrecto) {

        const error =
            new Error(
                "Correo o contraseña incorrectos."
            );

        error.status = 401;

        throw error;
    }


    return {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol
    };
}


module.exports = {
    registrarUsuario,
    iniciarSesion
};