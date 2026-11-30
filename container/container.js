import MemoryDao from "../dao/MemoryDao.js";
import Controller from "../controllers/Controller.js";
import createRoutes from "../routes/routes.js";
import consoleNotifier from "../notifications/consoleNotifier.js";
import create from "../useCases/create.js";
import inscribir from "../useCases/inscribir.js";
import getInscriptos from "../useCases/getInscriptos.js";

// Instancia los DAO e inyecta las dependencias directamente.
export default function buildContainer() {
  const cursosDao = new MemoryDao("codigo");
  const inscripcionesDao = new MemoryDao();

  // Serializa escrituras para evitar carreras entre validación y guardado.
  let pending = Promise.resolve();
  const write = (action) => {
    const result = pending.then(action);
    pending = result.catch(() => {});
    return result;
  };

  const controller = new Controller({
    create: (data) => write(() => create(data, cursosDao)),
    inscribir: (data) => write(() => inscribir(data, cursosDao, inscripcionesDao, consoleNotifier)),
    getInscriptos: (codigo) => getInscriptos(codigo, cursosDao, inscripcionesDao),
  });

  return createRoutes(controller);
}
