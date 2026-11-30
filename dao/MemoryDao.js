// DAO en RAM: cada instancia tiene un array independiente.
// Los métodos async permiten sustituirlo por otro adaptador.
export default class MemoryDao {
  #items = [];
  #nextId = 1;
  #key;

  // Permite identificar cada recurso por id, SKU, patente o alias.
  constructor(key = "id") {
    this.#key = key;
  }

  async getAll() {
    return structuredClone(this.#items);
  }

  async getById(id) {
    return structuredClone(this.#items.find(item => item[this.#key] === id) ?? null);
  }

  // Conserva un ID explícito o genera uno numérico libre. Guarda o reemplaza.
  async save(data) {
    while (this.#items.some(item => item[this.#key] === this.#nextId)) this.#nextId++;
    const id = data[this.#key] ?? this.#nextId++;
    const item = { ...structuredClone(data), [this.#key]: id };
    const index = this.#items.findIndex(current => current[this.#key] === id);
    if (index === -1) this.#items.push(item);
    else this.#items[index] = item;
    return structuredClone(item);
  }

}
