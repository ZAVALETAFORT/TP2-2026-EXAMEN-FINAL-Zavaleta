import Item from "../models/Item.js";

// Construye la entidad y la guarda mediante el DAO inyectado.
export default async function create(data, dao) {
  return dao.save(new Item(data));
}
