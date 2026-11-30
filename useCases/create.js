import AppError from "../errors/AppError.js";
import Curso from "../models/Curso.js";

export default async function create(data, cursosDao) {
  if (await cursosDao.getById(data.codigo)) throw new AppError("Código de curso duplicado", 409);
  return cursosDao.save(new Curso(data));
}
