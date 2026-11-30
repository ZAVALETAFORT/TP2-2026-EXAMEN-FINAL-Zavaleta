import AppError from "../errors/AppError.js";
import Lote from "../models/Lote.js";

export default async function create(data, lotesDao) {
  if (await lotesDao.getById(data.codigoLote)) throw new AppError("Código de lote duplicado", 409);
  return lotesDao.save(new Lote(data));
}
