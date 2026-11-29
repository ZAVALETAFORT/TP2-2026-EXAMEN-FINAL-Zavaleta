import { Router } from "express";
import MemoryDao from "../dao/MemoryDao.js";
import Controller from "../controllers/Controller.js";
import createRoutes from "../routes/routes.js";
import create from "../useCases/create.js";
import getAll from "../useCases/getAll.js";
import getById from "../useCases/getById.js";
import update from "../useCases/update.js";
import remove from "../useCases/remove.js";

export default function buildContainer() {
  // Una instancia del DAO por recurso, compartida por sus casos de uso.
  const dao = new MemoryDao();
  const controller = new Controller({
    create: data => create(data, dao),
    getAll: () => getAll(dao),
    getById: id => getById(id, dao),
    update: (id, changes) => update(id, changes, dao),
    remove: id => remove(id, dao)
  });

  const router = Router();
  router.use("/items", createRoutes(controller));
  return router;
}
