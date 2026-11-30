import Turno from "../models/Turno.js";
import AppError from "../errors/AppError.js";

// Comprueba el cupo y la duplicidad antes de confirmar.
export default async function create(data, dao, mail) {
  const turnos = (await dao.getAll()).filter(t =>
    t.especialidad === data.especialidad && t.fecha === data.fecha && t.estado === "CONFIRMADO");
  if (turnos.some(t => t.dni === data.dni)) throw new AppError("El paciente ya tiene un turno activo", 409);
  if (turnos.length >= 3) throw new AppError("Cupo diario agotado para la especialidad seleccionada", 409);
  const turno = await dao.save(new Turno(data));
  await mail.notify({ subject: "Turno confirmado", body: turno.paciente + " DNI " + turno.dni + " - " + turno.especialidad + " " + turno.fecha });
  return turno;
}
