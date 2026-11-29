// Entidad de ejemplo. Cambiar los atributos según el enunciado.
export default class Item {
  constructor({ name, value, limit }) {
    this.name = name;
    if (value !== undefined) this.value = value;
    if (limit !== undefined) this.limit = limit;
  }
}
