import AppError from "../errors/AppError.js";

// Un vehículo conocido puede tener cero incidentes.
export default async function getIncidentes(patente, vehiculos, incidentes) {
  if (!await vehiculos.getById(patente)) throw new AppError("Vehículo no encontrado", 404);
  return (await incidentes.getAll()).filter(item => item.patente === patente);
}
