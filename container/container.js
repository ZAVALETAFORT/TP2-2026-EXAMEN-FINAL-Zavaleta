import { Router } from "express";
import MemoryDao from "../dao/MemoryDao.js";
import Controller from "../controllers/Controller.js";
import createRoutes from "../routes/routes.js";
import create from "../useCases/create.js";
import getAll from "../useCases/getAll.js";
import getById from "../useCases/getById.js";
import update from "../useCases/update.js";
import remove from "../useCases/remove.js";
import createEventBus from "../events/eventBus.js";
import registerAlertListeners from "../alerts/registerAlertListeners.js";
import consoleNotifier from "../notifications/consoleNotifier.js";
import createAlertsController from "../controllers/alertsController.js";
import createAlertsRoutes from "../routes/alertsRoutes.js";

// Punto de ensamblado: crea las dependencias y las entrega a cada capa.
export default function buildContainer() {
  const dao = new MemoryDao();

  // Módulo opcional: otro DAO para alertas y un canal de notificación.
  const events = createEventBus();
  const alertsDao = new MemoryDao();
  registerAlertListeners(events, alertsDao, consoleNotifier);

  // El controlador recibe los casos de uso, sin conocer los DAO concretos.
  const controller = new Controller({
    create: data => create(data, dao, events),
    getAll: filters => getAll(dao, filters),
    getById: id => getById(id, dao),
    update: (id, changes) => update(id, changes, dao, events),
    remove: id => remove(id, dao, events)
  });

  // Registra las rutas de cada recurso.
  const router = Router();
  router.use("/items", createRoutes(controller));
  router.use("/alerts", createAlertsRoutes(createAlertsController(() => getAll(alertsDao))));
  return router;
}
