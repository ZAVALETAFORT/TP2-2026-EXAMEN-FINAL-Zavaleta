// El tracking es la clave externa; el id interno identifica el pedido.
import { randomUUID } from "node:crypto";

export default class Pedido {
  constructor({ trackingCode, zonaDestino, pesoKg }, dni) {
    Object.assign(this, { id: randomUUID(), trackingCode, zonaDestino, pesoKg,
      repartidorAsignadoDni: dni, estado: "ASIGNADO" });
  }
}
