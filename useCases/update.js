import Item from "../models/Item.js";

// Conserva los datos existentes y vuelve a evaluar la regla de negocio.
export default async function update(id, changes, dao) {
  const item = await dao.getById(id);
  if (!item) return null;
  return dao.update(id, new Item({ ...item, ...changes }));
}
