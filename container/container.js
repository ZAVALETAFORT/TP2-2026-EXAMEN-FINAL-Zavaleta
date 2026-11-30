import MemoryDao from "../dao/MemoryDao.js";
import Controller from "../controllers/Controller.js";
import createRoutes from "../routes/routes.js";
import consoleNotifier from "../notifications/consoleNotifier.js";
import create from "../useCases/create.js";
import transferir from "../useCases/transferir.js";
import getById from "../useCases/getById.js";
import getAll from "../useCases/getAll.js";

// Ensamblado: instancia DAO, inyecta dependencias y monta las rutas.
export default function buildContainer() {
  const cuentas = new MemoryDao("alias");
  const auditoria = new MemoryDao();

  // En RAM, evita que dos escrituras simultáneas validen el mismo estado.
  let pending = Promise.resolve();
  const write = action => {
    const result = pending.then(action);
    pending = result.catch(() => {});
    return result;
  };

  const controller = new Controller({
    create: data => write(() => create(data, cuentas)),
    transferir: data => write(() => transferir(data, cuentas, auditoria, consoleNotifier)),
    get: alias => getById(alias, cuentas),
    auditoria: () => getAll(auditoria)
  });
  return createRoutes(controller);
}
