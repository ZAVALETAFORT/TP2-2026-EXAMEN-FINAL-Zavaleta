// Cada egreso crítico produce un registro histórico independiente.
export default class Alerta {
  constructor(producto, mensaje) {
    Object.assign(this, producto, { mensaje });
  }
}
