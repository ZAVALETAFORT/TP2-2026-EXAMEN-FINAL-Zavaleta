import { Router } from "express";
import validate, { validateParams, validateQuery } from "../middlewares/validate.js";
import { createSchema, querySchema, updateSchema, idSchema } from "../schemas/ticketSchema.js";
// Solo se exponen los endpoints exigidos.
export default function createRoutes(controller) {
  const router = Router();
  router.post("/tickets", validate(createSchema), controller.create);
  router.get("/tickets", validateQuery(querySchema), controller.list);
  router.patch("/tickets/:id", validateParams(idSchema), validate(updateSchema), controller.update);
  return router;
}
