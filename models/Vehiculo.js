// La última lectura contiene todos los incidentes de esa trama.
export default class Vehiculo {
  constructor(data) {
    Object.assign(this, data);
    this.incidentes = [];
    if (this.velocidad > 110) this.incidentes.push("EXCESO DE VELOCIDAD");
    if (this.combustible < 15) this.incidentes.push("COMBUSTIBLE BAJO");
  }
}
