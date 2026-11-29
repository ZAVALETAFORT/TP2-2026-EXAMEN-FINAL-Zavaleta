// DAO en RAM: cada instancia tiene un array independiente.
// Los métodos async permiten reemplazarlo por otro DAO sin cambiar los casos de uso.
export default class MemoryDao {
  #items = [];
  #nextId = 1;

  async getAll() {
    return structuredClone(this.#items);
  }

  async getById(id) {
    return structuredClone(this.#items.find(item => item.id === id) ?? null);
  }

  // Genera un ID o conserva el recibido; reemplaza si ya existe.
  async save(data) {
    const id = data.id ?? this.#nextId++;
    if (typeof id === "number" && id >= this.#nextId) this.#nextId = id + 1;
    const item = { ...structuredClone(data), id };
    const index = this.#items.findIndex(current => current.id === id);
    if (index === -1) this.#items.push(item);
    else this.#items[index] = item;
    return structuredClone(item);
  }

  // Actualiza campos sin permitir cambiar el ID.
  async update(id, changes) {
    const item = this.#items.find(item => item.id === id);
    if (!item) return null;
    return this.save({ ...item, ...changes, id });
  }

  async delete(id) {
    const index = this.#items.findIndex(item => item.id === id);
    if (index === -1) return false;
    this.#items.splice(index, 1);
    return true;
  }
}
