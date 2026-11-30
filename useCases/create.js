import AppError from "../errors/AppError.js";
import Tarjeta from "../models/Tarjeta.js";

export default async function create(data, tarjetasDao) {
  if (await tarjetasDao.getById(data.numeroTarjeta)) throw new AppError("La tarjeta ya existe", 409);
  return tarjetasDao.save(new Tarjeta(data));
}
