// Servicio externo simulado: no requiere SMTP ni acceso a Internet.
export default class SecurityMailService {
  async notify({ subject, body }) {
    console.log("[SEGURIDAD]", subject, body);
  }
}
