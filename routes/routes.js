import { Router } from "express";
import validate, { validateParams } from "../middlewares/validate.js";
import { createSchema, patenteSchema } from "../schemas/telemetriaSchema.js";
// Solo se exponen los endpoints exigidos.
export default function createRoutes(controller) {
  const router = Router();
  router.post("/telemetria", validate(createSchema), controller.create);
  router.get("/vehiculos", controller.list);
  router.get("/vehiculos/:patente/incidentes", validateParams(patenteSchema), controller.incidentes);
  return router;
}
