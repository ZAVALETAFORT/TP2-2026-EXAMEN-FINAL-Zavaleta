// Servicio externo simulado: no requiere SMTP ni acceso a Internet.
export default class AlertMailService {
  async notify({ subject, body }) {
    console.log("[COMPRAS]", subject, body);
  }
}
