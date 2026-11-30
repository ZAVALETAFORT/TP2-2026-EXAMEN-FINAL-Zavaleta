import { randomUUID } from "node:crypto";

// El estado inicial y la identidad pertenecen al turno.
export default class Turno {
  constructor(data) {
    Object.assign(this, data, { id: randomUUID(), estado: "CONFIRMADO" });
  }
}
