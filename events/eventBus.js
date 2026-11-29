import { EventEmitter } from "node:events";

// Bus interno: comunica componentes sin que se importen entre sí.
export default function createEventBus() {
  return new EventEmitter();
}
