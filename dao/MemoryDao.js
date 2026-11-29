// Persistencia en RAM. Cada instancia tiene sus propios registros.
export default class MemoryDao {
  #data = new Map();
  #nextId = 1;

  async getAll() {
    return structuredClone([...this.#data.values()]);
  }

  async getById(id) {
    return structuredClone(this.#data.get(id) ?? null);
  }

  // Si recibe un ID, guarda o reemplaza ese registro.
  async save(data) {
    while (this.#data.has(this.#nextId)) this.#nextId++;
    const id = data.id ?? this.#nextId++;
    const item = { ...structuredClone(data), id };
    this.#data.set(id, item);
    return structuredClone(item);
  }

  async update(id, changes) {
    const item = this.#data.get(id);
    if (!item) return null;
    return this.save({ ...item, ...changes, id });
  }

  async delete(id) {
    return this.#data.delete(id);
  }
}
