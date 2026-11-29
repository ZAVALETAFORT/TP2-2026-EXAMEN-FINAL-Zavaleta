import EVENTS from "../events/eventNames.js";
import { evaluateAlert } from "../models/Alert.js";

// Las alertas escuchan cambios sin acoplar el CRUD al notificador ni a su DAO.
export default function registerAlertListeners(events, alertsDao, notifier) {
  events.on(EVENTS.ITEM_SAVED, async item => {
    try {
      const alert = evaluateAlert(item);
      if (!alert) return await alertsDao.delete(item.id);
      await alertsDao.save(alert);
      await notifier.notify({ subject: alert.alert, body: `${item.name}: ${item.value}` });
    } catch (error) {
      // Un fallo de notificación no invalida el recurso guardado.
      console.error("[Alertas]", error.message);
    }
  });

  events.on(EVENTS.ITEM_DELETED, async id => {
    try {
      await alertsDao.delete(id);
    } catch (error) {
      console.error("[Alertas]", error.message);
    }
  });
}
