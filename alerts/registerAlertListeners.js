import EVENTS from "../events/eventNames.js";

// El listener solo notifica; no modifica la persistencia del negocio.
export default function registerAlertListeners(events, notifier) {
  events.on(EVENTS.ALERT_ACTIVE, async alert => {
    try {
      await notifier.notify({ subject: alert.alert, body: `${alert.name}: ${alert.value}` });
    } catch (error) {
      // Si falla la notificación, el registro sigue guardado.
      console.error("[Alertas]", error.message);
    }
  });
}
