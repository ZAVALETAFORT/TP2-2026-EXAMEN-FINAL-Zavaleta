import { Router } from "express";
import validate, { validateParams } from "../middlewares/validate.js";
import { idSchema, createSchema, updateSchema } from "../schemas/itemSchema.js";

// Vincula cada endpoint con su validación y controlador.
export default function createRoutes(controller) {
  const router = Router();
  router.get("/", controller.list);
  router.get("/:id", validateParams(idSchema), controller.get);
  router.post("/", validate(createSchema), controller.create);
  router.put("/:id", validateParams(idSchema), validate(updateSchema), controller.update);
  router.delete("/:id", validateParams(idSchema), controller.remove);
  return router;
}
