// Devuelve las alertas activas desde el caso de uso inyectado.
export default function createAlertsController(listAlerts) {
  return async (req, res) => res.json(await listAlerts());
}
