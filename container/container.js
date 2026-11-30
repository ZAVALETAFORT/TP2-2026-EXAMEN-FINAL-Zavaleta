import MemoryDao from "../dao/MemoryDao.js";
import Controller from "../controllers/Controller.js";
import createRoutes from "../routes/routes.js";
import consoleNotifier from "../notifications/consoleNotifier.js";
import registrarTelemetria from "../useCases/registrarTelemetria.js";
import getAll from "../useCases/getAll.js";
import getIncidentes from "../useCases/getIncidentes.js";

// Ensamblado: instancia DAO, inyecta dependencias y monta las rutas.
export default function buildContainer() {
  const vehiculos = new MemoryDao("patente");
  const incidentes = new MemoryDao();

  // En RAM, evita que dos escrituras simultáneas validen el mismo estado.
  let pending = Promise.resolve();
  const write = action => {
    const result = pending.then(action);
    pending = result.catch(() => {});
    return result;
  };

  const controller = new Controller({
    registrar: data => write(() => registrarTelemetria(data, vehiculos, incidentes, consoleNotifier)),
    vehiculos: () => getAll(vehiculos),
    incidentes: patente => getIncidentes(patente, vehiculos, incidentes)
  });
  return createRoutes(controller);
}
