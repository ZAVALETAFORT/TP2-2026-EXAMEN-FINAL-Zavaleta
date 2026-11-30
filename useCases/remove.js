import AppError from "../errors/AppError.js";

export default async function remove(imei, polizasDao) {
  const vigente = (await polizasDao.getAll()).find((p) => p.imei === imei && p.estado === "VIGENTE");
  if (!vigente) throw new AppError("Póliza vigente no encontrada", 404);
  return polizasDao.update(vigente.id, { estado: "ANULADA" });
}
