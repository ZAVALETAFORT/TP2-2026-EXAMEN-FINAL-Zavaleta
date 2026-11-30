import AppError from "../errors/AppError.js";

// Eliminar el turno libera su cupo; no se conserva un historial de cancelaciones.
export default async function remove(id, dao) {
  if (!await dao.delete(id)) throw new AppError("Turno no encontrado", 404);
}
