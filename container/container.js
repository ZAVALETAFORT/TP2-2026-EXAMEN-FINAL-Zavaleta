import { Router } from "express";
import MemoryDao from "../dao/MemoryDao.js";
import Controller from "../controllers/Controller.js";
import createAlertsController from "../controllers/alertsController.js";
import createRoutes from "../routes/routes.js";
import createAlertsRoutes from "../routes/alertsRoutes.js";
import notify from "../services/consoleNotifier.js";
import create from "../useCases/create.js";
import getAll from "../useCases/getAll.js";
import getById from "../useCases/getById.js";
import update from "../useCases/update.js";
import remove from "../useCases/remove.js";

export default function buildContainer() {
  // Dos recursos, dos instancias de persistencia.
  const dao = new MemoryDao();
  const alertsDao = new MemoryDao();
  const controller = new Controller({
    create: data => create(data, dao, alertsDao, notify),
    getAll: () => getAll(dao),
    getById: id => getById(id, dao),
    update: (id, changes) => update(id, changes, dao, alertsDao, notify),
    remove: id => remove(id, dao, alertsDao)
  });

  const router = Router();
  router.use("/items", createRoutes(controller));
  router.use("/alerts", createAlertsRoutes(createAlertsController(() => getAll(alertsDao))));
  return router;
}
