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
import EVENTS from "../events/eventNames.js";
import registerAlertListeners from "../alerts/registerAlertListeners.js";
import syncAlert from "../alerts/syncAlert.js";
import consoleNotifier from "../notifications/consoleNotifier.js";
import createAlertsController from "../controllers/alertsController.js";
import createAlertsRoutes from "../routes/alertsRoutes.js";

// Ensamblado: instancia las dependencias y conecta las capas.
export default function buildContainer() {
  const dao = new MemoryDao();

  // Módulo opcional de alertas: el CRUD no conoce sus componentes.
  const alertsDao = new MemoryDao();
  const events = createEventBus();
  registerAlertListeners(events, consoleNotifier);
  const onAlert = alert => events.emit(EVENTS.ALERT_ACTIVE, alert);
  const onChange = id => syncAlert(id, dao, alertsDao, onAlert);

  // Inyecta DAO y operaciones en el controlador.
  const controller = new Controller({
    create: data => create(data, dao, onChange),
    getAll: filters => getAll(dao, filters),
    getById: id => getById(id, dao),
    update: (id, changes) => update(id, changes, dao, onChange),
    remove: id => remove(id, dao, onChange)
  });

  const router = Router();
  router.use("/items", createRoutes(controller));
  router.use("/alerts", createAlertsRoutes(createAlertsController(() => getAll(alertsDao))));
  return router;
}
