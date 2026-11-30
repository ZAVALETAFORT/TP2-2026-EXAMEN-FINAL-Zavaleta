import AppError from "../errors/AppError.js";

export default async function getHistorial(numeroTarjeta, tarjetasDao, viajesDao) {
  const tarjeta = await tarjetasDao.getById(numeroTarjeta);
  if (!tarjeta) throw new AppError("Tarjeta no encontrada", 404);
  const viajes = (await viajesDao.getAll()).filter((v) => v.numeroTarjeta === numeroTarjeta);
  viajes.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
  return { ...tarjeta, viajes };
}
