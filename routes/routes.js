import { Router } from "express";
import validate from "../middlewares/validate.js";
import { createSchema } from "../schemas/movimientoSchema.js";
// Solo se exponen los endpoints exigidos.
export default function createRoutes(controller) {
  const router = Router();
  router.post("/movimientos", validate(createSchema), controller.create);
  router.get("/productos", controller.productos);
  router.get("/alertas-stock", controller.alertas);
  return router;
}
