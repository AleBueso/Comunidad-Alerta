const { pool, poolConnect } = require("./src/config/db");

async function probarConexion() {
  try {
    console.log("Intentando conectar con SQL Server...");

    await poolConnect;

    console.log("Conexión establecida.");

    const resultado = await pool.request().query(`
      SELECT
        DB_NAME() AS baseDatos,
        SUSER_SNAME() AS usuario
    `);

    console.table(resultado.recordset);

    await pool.close();
  } catch (error) {
    console.error("ERROR DE CONEXIÓN:");
    console.error(error);
  }

  process.exit();
}

probarConexion();