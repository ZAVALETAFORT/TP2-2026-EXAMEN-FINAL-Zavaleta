import MemoryDao from "../dao/MemoryDao.js";
import Controller from "../controllers/Controller.js";
import createRoutes from "../routes/routes.js";
import consoleNotifier from "../notifications/consoleNotifier.js";
import create from "../useCases/create.js";
import getAll from "../useCases/getAll.js";
import remove from "../useCases/remove.js";
import fakeCotizacion from "../gateways/fakeCotizacion.js";
// Instancia los DAO e inyecta las dependencias directamente.
export default function buildContainer({ cotizacion = fakeCotizacion } = {}) {
  const polizasDao = new MemoryDao();

  // Serializa escrituras para evitar carreras entre validación y guardado.
  let pending = Promise.resolve();
  const write = (action) => {
    const result = pending.then(action);
    pending = result.catch(() => {});
    return result;
  };

  const controller = new Controller({
    create: (data) => write(() => create(data, polizasDao, cotizacion, consoleNotifier)),
    getAll: (filters) => getAll(polizasDao, filters),
    remove: (imei) => write(() => remove(imei, polizasDao)),
  });

  return createRoutes(controller);
}
