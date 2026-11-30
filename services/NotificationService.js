// Servicio externo simulado: no requiere SMTP ni acceso a Internet.
export default class NotificationService {
  async notify({ subject, body }) {
    console.log("[CENTRAL FLOTA]", subject, body);
  }
}
