import Alert from "../models/Alert.js";

// Mantiene una sola alerta activa por recurso.
export default async function syncAlert(item, message, alertsDao, notify) {
  if (!message) return alertsDao.delete(item.id);
  const alert = await alertsDao.save(new Alert(item, message));
  await notify(alert);
}
