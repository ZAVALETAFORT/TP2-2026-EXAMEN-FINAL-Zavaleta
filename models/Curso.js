// Los cursos nuevos están abiertos para inscripciones.
export default class Curso {
  constructor({ codigo, nombre, cupoMaximo, turno }) {
    Object.assign(this, { codigo, nombre, cupoMaximo, turno, estado: "ABIERTO" });
  }
}
