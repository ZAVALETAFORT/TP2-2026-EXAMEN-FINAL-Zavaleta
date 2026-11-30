// La fecha de inscripción se genera en el servidor.
export default class Inscripcion {
  constructor(data) {
    Object.assign(this, data, { fechaInscripcion: new Date().toISOString() });
  }
}
