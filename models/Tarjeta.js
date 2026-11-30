// Una tarjeta nueva comienza activa y sin viajes previos.
export default class Tarjeta {
  constructor({ numeroTarjeta, saldoInicial }) {
    Object.assign(this, { numeroTarjeta, saldo: saldoInicial, estado: "ACTIVA",
      ultimoMolinete: null, ultimoTimestamp: null });
  }
}
