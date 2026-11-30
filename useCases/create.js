import AppError from "../errors/AppError.js";
import Poliza from "../models/Poliza.js";

export default async function create(data, polizasDao, cotizacion, notifier) {
  if ((await polizasDao.getAll()).some((p) => p.imei === data.imei && p.estado === "VIGENTE")) {
    throw new AppError("El dispositivo ya posee una póliza vigente", 409);
  }
  let valor;
  try {
    valor = await cotizacion();
    if (!Number.isFinite(valor) || valor <= 0) throw new Error("Cotización inválida");
  } catch {
    throw new AppError("Error al obtener cotización externa", 502);
  }

  const poliza = await polizasDao.save(new Poliza(data, valor));
  await notifier.notify({ subject: "Certificado PDF de póliza (simulado)", body: data.titularEmail + " - IMEI " + data.imei });
  return poliza;
}
