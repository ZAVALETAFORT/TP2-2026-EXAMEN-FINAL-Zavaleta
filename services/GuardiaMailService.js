// Servicio externo simulado: no requiere SMTP ni acceso a Internet.
export default class GuardiaMailService {
  async notify({ subject, body }) {
    console.log("[GUARDIA]", subject, body);
  }
}
