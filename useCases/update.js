import Item from "../models/Item.js";
import syncAlert from "./syncAlert.js";

// Actualiza los datos y recalcula la alerta activa.
export default async function update(id, changes, dao, alertsDao, notify) {
  const current = await dao.getById(id);
  if (!current) return null;
  const item = new Item({ ...current, ...changes });
  const saved = await dao.update(id, item);
  const alert = item.evaluateAlert();
  await syncAlert(saved, alert, alertsDao, notify);
  return { ...saved, alert };
}
