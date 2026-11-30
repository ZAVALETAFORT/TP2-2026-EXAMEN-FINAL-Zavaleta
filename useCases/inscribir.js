import AppError from "../errors/AppError.js";
import Inscripcion from "../models/Inscripcion.js";

export default async function inscribir(data, cursosDao, inscripcionesDao, notifier) {
  const curso = await cursosDao.getById(data.codigoCurso);
  if (!curso) throw new AppError("Curso no encontrado", 404);
  if (curso.estado !== "ABIERTO") throw new AppError("El curso se encuentra cerrado para inscripciones", 400);

  const inscripciones = await inscripcionesDao.getAll();
  const ocupados = inscripciones.filter((i) => i.codigoCurso === curso.codigo);
  if (ocupados.length >= curso.cupoMaximo) throw new AppError("Cupo completo", 409);
  const propias = inscripciones.filter((i) => i.legajoAlumno === data.legajoAlumno);
  if (propias.some((i) => i.codigoCurso === curso.codigo)) throw new AppError("El alumno ya está inscripto", 409);

  // Obtiene los cursos de las inscripciones del alumno para comparar turnos.
  const cursos = await cursosDao.getAll();
  if (propias.some((i) => cursos.some((c) => c.codigo === i.codigoCurso && c.turno === curso.turno))) {
    throw new AppError("Superposición horaria: el alumno ya cursa en ese turno", 409);
  }

  const inscripcion = await inscripcionesDao.save(new Inscripcion(data));
  const cursoCerrado = ocupados.length + 1 === curso.cupoMaximo;
  if (cursoCerrado) await cursosDao.update(curso.codigo, { estado: "CERRADO" });
  await notifier.notify({ subject: "Inscripción confirmada", body: data.emailAlumno + " - " + curso.codigo });
  return { ...inscripcion, cursoCerrado };
}
