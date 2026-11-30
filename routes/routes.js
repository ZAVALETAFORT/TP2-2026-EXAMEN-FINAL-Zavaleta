import { Router } from "express";
import validate, { validateParams } from "../middlewares/validate.js";
import { createSchema as cuentaSchema, aliasSchema } from "../schemas/cuentaSchema.js";
import { createSchema as transferenciaSchema } from "../schemas/transferenciaSchema.js";
// Solo se exponen los endpoints exigidos.
export default function createRoutes(controller) {
  const router = Router();
  router.post("/cuentas", validate(cuentaSchema), controller.create);
  router.post("/transferencias", validate(transferenciaSchema), controller.transferir);
  router.get("/cuentas/:alias", validateParams(aliasSchema), controller.get);
  router.get("/auditoria/sospechosas", controller.auditoria);
  return router;
}
