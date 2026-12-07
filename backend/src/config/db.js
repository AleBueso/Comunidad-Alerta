const sql = require("mssql/msnodesqlv8");

const config = {
  server: "Alejandra",
  port: 1433,
  database: "ComunidadAlerta",

  options: {
    trustedConnection: true,
    trustServerCertificate: true
  }
};

const pool = new sql.ConnectionPool(config);
const poolConnect = pool.connect();

pool.on("error", (error) => {
  console.error("Error de SQL Server:", error);
});

module.exports = {
  sql,
  pool,
  poolConnect
};