import MemoryDao from "../dao/MemoryDao.js";
import Controller from "../controllers/Controller.js";
import createRoutes from "../routes/routes.js";
import consoleNotifier from "../notifications/consoleNotifier.js";
import create from "../useCases/create.js";
import pujar from "../useCases/pujar.js";
import getAll from "../useCases/getAll.js";
import getPujas from "../useCases/getPujas.js";

// Instancia los DAO e inyecta las dependencias directamente.
export default function buildContainer() {
  const lotesDao = new MemoryDao("codigoLote");
  const pujasDao = new MemoryDao();

  // Serializa escrituras para evitar carreras entre validación y guardado.
  let pending = Promise.resolve();
  const write = (action) => {
    const result = pending.then(action);
    pending = result.catch(() => {});
    return result;
  };

  const controller = new Controller({
    create: (data) => write(() => create(data, lotesDao)),
    pujar: (data) => write(() => pujar(data, lotesDao, pujasDao, consoleNotifier)),
    getAll: (filters) => getAll(lotesDao, filters),
    getPujas: (codigo) => getPujas(codigo, lotesDao, pujasDao),
  });

  return createRoutes(controller);
}
