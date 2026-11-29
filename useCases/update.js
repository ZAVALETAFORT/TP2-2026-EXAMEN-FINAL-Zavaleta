import EVENTS from "../events/eventNames.js";

// Aplica los cambios y avisa solo si el recurso existe.
export default async function update(id, changes, dao, events) {
  const item = await dao.update(id, changes);
  if (item) events?.emit(EVENTS.ITEM_SAVED, item);
  return item;
}
