import { Router } from "express";
import validate, { validateParams, validateQuery } from "../middlewares/validate.js";
import { createSchema, trackingSchema } from "../schemas/pedidoSchema.js";
import { querySchema } from "../schemas/repartidorSchema.js";

// Solo las rutas solicitadas en la consigna.
export default function createRoutes(controller) {
  const router = Router();

  router.post("/pedidos", validate(createSchema), controller.create);
  router.patch("/pedidos/:trackingCode/entregar", validateParams(trackingSchema), controller.entregar);
  router.get("/repartidores", validateQuery(querySchema), controller.list);

  return router;
}
