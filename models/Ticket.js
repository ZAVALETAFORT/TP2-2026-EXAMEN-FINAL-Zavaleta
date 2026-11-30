import { randomUUID } from "node:crypto";

// La prioridad deriva de los datos; no se acepta prioridad enviada por el cliente.
export default class Ticket {
  constructor(data) {
    Object.assign(this, data, { id: randomUUID(), estado: "ABIERTO" });
    this.prioridad = data.categoria === "INFRAESTRUCTURA" || data.usuariosAfectados >= 50
      ? "CRITICA" : data.usuariosAfectados >= 10 ? "ALTA" : "NORMAL";
  }
}
