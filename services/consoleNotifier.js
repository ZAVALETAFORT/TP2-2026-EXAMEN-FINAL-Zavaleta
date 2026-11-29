// Canal de notificación: se puede reemplazar por otro servicio.
export default function notify(alert) {
  console.log(`[Alerta ${alert.id}] ${alert.alert}`);
}
