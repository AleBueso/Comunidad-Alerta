const categoriaService = require("../services/categoria.service");

const obtenerCategorias = async (req, res) => {
  try {
    const categorias = await categoriaService.obtenerCategorias();

    res.json({
      mensaje: "Listado de categorías",
      datos: categorias
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: "Error al consultar las categorías"
    });
  }
};

module.exports = {
  obtenerCategorias
};