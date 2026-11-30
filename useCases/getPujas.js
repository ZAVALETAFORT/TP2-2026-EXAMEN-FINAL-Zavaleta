import AppError from "../errors/AppError.js";

export default async function getPujas(codigoLote, lotesDao, pujasDao) {
  if (!await lotesDao.getById(codigoLote)) throw new AppError("Lote no encontrado", 404);
  return (await pujasDao.getAll()).filter((puja) => puja.codigoLote === codigoLote);
}
