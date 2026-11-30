import { Router } from "express";
import validate, { validateParams, validateQuery } from "../middlewares/validate.js";
import { createSchema, querySchema, imeiSchema } from "../schemas/polizaSchema.js";

// Solo las rutas solicitadas en la consigna.
export default function createRoutes(controller) {
  const router = Router();

  router.post("/polizas", validate(createSchema), controller.create);
  router.get("/polizas", validateQuery(querySchema), controller.list);
  router.delete("/polizas/:imei", validateParams(imeiSchema), controller.remove);

  return router;
}
