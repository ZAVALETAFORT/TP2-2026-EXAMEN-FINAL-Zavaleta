import MemoryDao from "../dao/MemoryDao.js";
import NotificationService from "../services/NotificationService.js";
import registrarTelemetria from "../useCases/registrarTelemetria.js";
import getAll from "../useCases/getAll.js";
import getIncidentes from "../useCases/getIncidentes.js";
// Ensambla instancias independientes e inyecta las dependencias.
// Serializa escrituras para evitar carreras entre validación y persistencia.
export default function buildUseCases() {
  const vehiculos = new MemoryDao("patente");
  const incidentes = new MemoryDao();
  const notifier = new NotificationService();
  let pending = Promise.resolve();
  const write = action => {
    const result = pending.then(action);
    pending = result.catch(() => {});
    return result;
  };
  return {
    registrar: data => write(() => registrarTelemetria(data, vehiculos, incidentes, notifier)),
    vehiculos: () => getAll(vehiculos),
    incidentes: patente => getIncidentes(patente, vehiculos, incidentes)
  };
}
