// Cada instancia conserva un array independiente. Las lecturas devuelven copias.
export default class MemoryDao {
  #items = [];
  #nextId = 1;

  async getAll() {
    return structuredClone(this.#items);
  }

  // Guarda o reemplaza por clave. Si no hay ID, genera uno numérico libre.
  async save(data) {
    while (this.#items.some(item => item.id === this.#nextId)) this.#nextId++;
    const id = data.id ?? this.#nextId++;
    const item = { ...structuredClone(data), id };
    const index = this.#items.findIndex(current => current.id === id);
    if (index === -1) this.#items.push(item);
    else this.#items[index] = item;
    return structuredClone(item);
  }

  async update(id, changes) {
    const item = this.#items.find(item => item.id === id);
    if (!item) return null;
    return this.save({ ...item, ...changes, id });
  }
}
