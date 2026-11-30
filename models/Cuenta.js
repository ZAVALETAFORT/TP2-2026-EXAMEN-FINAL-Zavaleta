// Se conserva el alias como clave y se transforma saldoInicial en saldo.
export default class Cuenta {
  constructor({ alias, titular, saldoInicial }) {
    Object.assign(this, { alias, titular, saldo: saldoInicial });
  }
}
