// Respuesta JSON para rutas no definidas.
export default function notFound(req, res) {
  res.status(404).json({ errorMsg: "Ruta inexistente" });
}
