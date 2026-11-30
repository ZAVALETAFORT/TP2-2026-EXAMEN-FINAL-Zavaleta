import AppError from "../errors/AppError.js";

export default async function getInscriptos(codigo, cursosDao, inscripcionesDao) {
  const curso = await cursosDao.getById(codigo);
  if (!curso) throw new AppError("Curso no encontrado", 404);
  const inscriptos = (await inscripcionesDao.getAll()).filter((i) => i.codigoCurso === codigo);
  return { ...curso, inscriptos, cuposRestantes: curso.cupoMaximo - inscriptos.length };
}
