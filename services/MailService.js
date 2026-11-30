// Servicio externo simulado: no requiere SMTP ni acceso a Internet.
export default class MailService {
  async notify({ subject, body }) {
    console.log("[MAIL PACIENTE]", subject, body);
  }
}
