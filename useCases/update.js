import AppError from "../errors/AppError.js";

// RESUELTO es un estado terminal: ningún PATCH posterior puede modificarlo.
export default async function update(id, changes, dao) {
  const ticket = await dao.getById(id);
  if (!ticket) throw new AppError("Ticket no encontrado", 404);
  if (ticket.estado === "RESUELTO") throw new AppError("El ticket ya se encuentra resuelto");
  return dao.update(id, changes);
}
