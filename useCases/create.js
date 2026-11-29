import Item from "../models/Item.js";
import syncAlert from "./syncAlert.js";

// Crea el recurso y evalúa la regla de negocio.
export default async function create(data, dao, alertsDao, notify) {
  const item = new Item(data);
  const saved = await dao.save(item);
  const alert = item.evaluateAlert();
  await syncAlert(saved, alert, alertsDao, notify);
  return { ...saved, alert };
}
