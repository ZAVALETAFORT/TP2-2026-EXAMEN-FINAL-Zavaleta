import { evaluateAlert } from "../models/Alert.js";

// Consulta el estado actual y guarda o elimina la alerta antes de responder.
export default async function syncAlert(id, dao, alertsDao, onAlert) {
  const item = await dao.getById(id);
  const alert = item && evaluateAlert(item);
  if (!alert) return alertsDao.delete(id);
  await alertsDao.save(alert);
  await onAlert?.(alert);
}
