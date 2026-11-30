import { randomUUID } from "node:crypto";

// La clasificación antifraude no bloquea la transferencia.
export default class Transferencia {
  constructor({ aliasOrigen, aliasDestino, monto }) {
    Object.assign(this, { id: randomUUID(), aliasOrigen, aliasDestino, monto,
      estado: monto > 500000 ? "SOSPECHOSA" : "CONFIRMADA" });
  }
}
