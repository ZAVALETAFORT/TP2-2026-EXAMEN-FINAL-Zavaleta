// Se registra un evento por infracción y por lectura.
export default class Incidente {
  constructor({ patente, velocidad, combustible, timestamp }, tipo) {
    Object.assign(this, { patente, velocidad, combustible, timestamp, tipo });
  }
}
