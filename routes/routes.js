import { Router } from "express";
import validate, { validateParams } from "../middlewares/validate.js";
import { createSchema as tarjetaSchema, numeroSchema } from "../schemas/tarjetaSchema.js";
import { createSchema as validacionSchema } from "../schemas/validacionSchema.js";

// Solo las rutas solicitadas en la consigna.
export default function createRoutes(controller) {
  const router = Router();

  router.post("/tarjetas", validate(tarjetaSchema), controller.create);
  router.post("/validaciones", validate(validacionSchema), controller.validar);
  router.get("/tarjetas/:numeroTarjeta/historial", validateParams(numeroSchema), controller.historial);

  return router;
}
