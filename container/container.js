import MemoryDao from "../dao/MemoryDao.js";
import Controller from "../controllers/Controller.js";
import createRoutes from "../routes/routes.js";
import consoleNotifier from "../notifications/consoleNotifier.js";
import despachar from "../useCases/despachar.js";
import entregar from "../useCases/entregar.js";
import getAll from "../useCases/getAll.js";
import { repartidoresIniciales } from "../models/Repartidor.js";
// Instancia los DAO e inyecta las dependencias directamente.
export default function buildContainer() {
  const repartidoresDao = new MemoryDao("dni", repartidoresIniciales);
  const pedidosDao = new MemoryDao("trackingCode");

  // Serializa escrituras para evitar carreras entre validación y guardado.
  let pending = Promise.resolve();
  const write = (action) => {
    const result = pending.then(action);
    pending = result.catch(() => {});
    return result;
  };

  const controller = new Controller({
    despachar: (data) => write(() => despachar(data, pedidosDao, repartidoresDao, consoleNotifier)),
    entregar: (trackingCode) => write(() => entregar(trackingCode, pedidosDao, repartidoresDao)),
    getAll: (filters) => getAll(repartidoresDao, filters),
  });

  return createRoutes(controller);
}
