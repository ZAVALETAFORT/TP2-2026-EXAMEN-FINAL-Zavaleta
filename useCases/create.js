import Item from "../models/Item.js";

// Aplica las reglas de creación antes de persistir.
export default async function create(data, dao) {
  return dao.save(new Item(data));
}
