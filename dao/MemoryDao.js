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

  // Prepara una copia completa y publica ambos saldos en una sola asignación.
  // Si una clave no existe o la copia falla, no modifica ninguna cuenta.
  async replaceMany(records) {
    const next = structuredClone(this.#items);
    for (const record of records) {
      const index = next.findIndex(item => item[this.#key] === record[this.#key]);
      if (index === -1) throw new Error("Registro inexistente en escritura conjunta");
      next[index] = structuredClone(record);
    }
    this.#items = next;
  }
}
