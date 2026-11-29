import EVENTS from "../events/eventNames.js";

// Elimina por ID y avisa a los listeners para que limpien datos relacionados.
export default async function remove(id, dao, events) {
  const deleted = await dao.delete(id);
  if (deleted) events?.emit(EVENTS.ITEM_DELETED, id);
  return deleted;
}
