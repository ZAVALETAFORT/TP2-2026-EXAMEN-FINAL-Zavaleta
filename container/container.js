import MemoryDao from "../dao/MemoryDao.js";
import Controller from "../controllers/Controller.js";
import createRoutes from "../routes/routes.js";
import consoleNotifier from "../notifications/consoleNotifier.js";
import create from "../useCases/create.js";
import getAll from "../useCases/getAll.js";
import remove from "../useCases/remove.js";

// Ensamblado: instancia DAO, inyecta dependencias y monta las rutas.
export default function buildContainer() {
  const dao = new MemoryDao();

  // En RAM, evita que dos escrituras simultáneas validen el mismo estado.
  let pending = Promise.resolve();
  const write = action => {
    const result = pending.then(action);
    pending = result.catch(() => {});
    return result;
  };

  const controller = new Controller({
    create: data => write(() => create(data, dao, consoleNotifier)),
    getAll: filters => getAll(dao, filters),
    remove: id => write(() => remove(id, dao))
  });
  return createRoutes(controller);
}
