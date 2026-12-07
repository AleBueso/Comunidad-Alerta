const {
  pool,
  poolConnect
} = require("../config/db");

async function obtenerCategorias() {
  await poolConnect;

  const resultado = await pool.request().query(`
    SELECT
      id_categoria AS id,
      nombre,
      nivel_riesgo AS nivelRiesgo
    FROM Categoria
    ORDER BY id_categoria;
  `);

  return resultado.recordset;
}

module.exports = {
  obtenerCategorias
};