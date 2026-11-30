import { Router } from "express";
import validate, { validateParams, validateQuery } from "../middlewares/validate.js";
import { createSchema as loteSchema, codigoSchema, querySchema } from "../schemas/loteSchema.js";
import { createSchema as pujaSchema } from "../schemas/pujaSchema.js";

// Solo las rutas solicitadas en la consigna.
export default function createRoutes(controller) {
  const router = Router();

  router.post("/lotes", validate(loteSchema), controller.create);
  router.post("/pujas", validate(pujaSchema), controller.pujar);
  router.get("/lotes", validateQuery(querySchema), controller.list);
  router.get("/lotes/:codigoLote/pujas", validateParams(codigoSchema), controller.getPujas);

  return router;
}
