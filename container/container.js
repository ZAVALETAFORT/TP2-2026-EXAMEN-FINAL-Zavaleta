import MemoryDao from "../dao/MemoryDao.js";
import Controller from "../controllers/Controller.js";
import createRoutes from "../routes/routes.js";
import consoleNotifier from "../notifications/consoleNotifier.js";
import create from "../useCases/create.js";
import validar from "../useCases/validar.js";
import getHistorial from "../useCases/getHistorial.js";

// Instancia los DAO e inyecta las dependencias directamente.
export default function buildContainer() {
  const tarjetasDao = new MemoryDao("numeroTarjeta");
  const viajesDao = new MemoryDao();

  // Serializa escrituras para evitar carreras entre validación y guardado.
  let pending = Promise.resolve();
  const write = (action) => {
    const result = pending.then(action);
    pending = result.catch(() => {});
    return result;
  };

  const controller = new Controller({
    create: (data) => write(() => create(data, tarjetasDao)),
    validar: (data) => write(() => validar(data, tarjetasDao, viajesDao, consoleNotifier)),
    getHistorial: (numero) => getHistorial(numero, tarjetasDao, viajesDao),
  });

  return createRoutes(controller);
}
