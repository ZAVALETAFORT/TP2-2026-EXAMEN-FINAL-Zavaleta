import { randomUUID } from "node:crypto";

// Un lote comienza sin postor y con oferta actual igual al precio base.
export default class Lote {
  constructor(data) {
    Object.assign(this, data, { id: randomUUID(), ofertaActual: data.precioBase,
      mejorPostorEmail: null, estado: "ACTIVA" });
  }
}
