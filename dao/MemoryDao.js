// Guarda datos en RAM y devuelve copias para proteger el estado interno.
export default class MemoryDao {
  #data = [];
  #nextId = 1;

  #findIndexById(id) {
    return this.#data.findIndex(item => item.id === id);
  }

  async getAll() {
    return structuredClone(this.#data);
  }

  async getById(id) {
    const item = this.#data[this.#findIndexById(id)];
    return item ? structuredClone(item) : null;
  }

  async save(data) {
    const item = { ...structuredClone(data), id: this.#nextId++ };
    this.#data.push(item);
    return structuredClone(item);
  }

  async update(id, changes) {
    const index = this.#findIndexById(id);
    if (index === -1) return null;
    const item = { ...this.#data[index], ...structuredClone(changes), id };
    this.#data[index] = item;
    return structuredClone(item);
  }

  async delete(id) {
    const index = this.#findIndexById(id);
    if (index === -1) return false;
    this.#data.splice(index, 1);
    return true;
  }
}
