// Entidad y regla de negocio de ejemplo.
export default class Item {
  constructor({ name, value, limit }) {
    this.name = name;
    this.value = value;
    this.limit = limit;
  }

  evaluateAlert() {
    return this.value > this.limit ? "Límite superado" : null;
  }
}
