import AppError from "../errors/AppError.js";
import Viaje from "../models/Viaje.js";

export default async function validar(data, tarjetasDao, viajesDao, notifier) {
  const tarjeta = await tarjetasDao.getById(data.numeroTarjeta);
  if (!tarjeta) throw new AppError("Tarjeta no encontrada", 404);
  if (tarjeta.estado === "BLOQUEADA") throw new AppError("Tarjeta bloqueada por seguridad", 403);

  if (tarjeta.ultimoTimestamp) {
    const diferencia = Date.parse(data.timestamp) - Date.parse(tarjeta.ultimoTimestamp);
    if (diferencia < 0) throw new AppError("Timestamp anterior al último viaje", 400);
    if (diferencia < 5 * 60 * 1000 && tarjeta.ultimoMolinete !== data.estacion) {
      // El bloqueo se persiste aunque esta solicitud finalice con error.
      await tarjetasDao.update(data.numeroTarjeta, { estado: "BLOQUEADA" });
      await notifier.notify({ subject: "Tarjeta bloqueada", body: data.numeroTarjeta + " - " + data.estacion });
      throw new AppError("Actividad sospechosa: tarjeta bloqueada", 403);
    }
  }

  const viaje = new Viaje(data);
  const saldo = tarjeta.saldo - viaje.montoCobrado;
  if (saldo < -1200) throw new AppError("Saldo insuficiente", 402);
  await tarjetasDao.update(data.numeroTarjeta, {
    saldo, ultimoMolinete: data.estacion, ultimoTimestamp: data.timestamp,
  });
  await viajesDao.save(viaje);
  return { numeroTarjeta: data.numeroTarjeta, saldo, esHoraPico: viaje.esHoraPico, montoCobrado: viaje.montoCobrado };
}
