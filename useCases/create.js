import Item from "../models/Item.js";
import EVENTS from "../events/eventNames.js";

// Construye y guarda la entidad; el evento avisa a otros componentes si existen.
export default async function create(data, dao, events) {
  const item = await dao.save(new Item(data));
  events?.emit(EVENTS.ITEM_SAVED, item);
  return item;
}
