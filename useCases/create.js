import Item from "../models/Item.js";

// Guarda la entidad; la acción adicional es opcional y se inyecta.
export default async function create(data, dao, onChange) {
  const item = await dao.save(new Item(data));
  await onChange?.(item.id);
  return item;
}
