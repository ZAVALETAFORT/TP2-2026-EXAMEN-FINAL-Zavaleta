// Cada instancia conserva un array independiente. Las lecturas devuelven copias.
export default class MemoryDao {
  #items = [];
  #nextId = 1;
  #key;

  constructor(key = "id", initial = []) {
    this.#key = key;
    this.#items = structuredClone(initial);
  }

  async getAll() {
    return structuredClone(this.#items);
  }

  async getById(id) {
    return structuredClone(this.#items.find(item => item[this.#key] === id) ?? null);
  }

  // Guarda o reemplaza por clave. Si no hay ID, genera uno numérico libre.
  async save(data) {
    if (this.#key !== "id" && data[this.#key] == null) {
      throw new Error("Falta la clave del registro");
    }
    while (this.#items.some(item => item[this.#key] === this.#nextId)) this.#nextId++;
    const id = data[this.#key] ?? this.#nextId++;
    const item = { ...structuredClone(data), [this.#key]: id };
    const index = this.#items.findIndex(current => current[this.#key] === id);
    if (index === -1) this.#items.push(item);
    else this.#items[index] = item;
    return structuredClone(item);
  }

  async update(id, changes) {
    const item = this.#items.find(item => item[this.#key] === id);
    if (!item) return null;
    return this.save({ ...item, ...changes, [this.#key]: id });
  }
}
