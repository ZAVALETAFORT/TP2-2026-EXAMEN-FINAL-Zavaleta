import { Router } from "express";
import validate, { validateParams } from "../middlewares/validate.js";
import { createSchema as cursoSchema, codigoSchema } from "../schemas/cursoSchema.js";
import { createSchema as inscripcionSchema } from "../schemas/inscripcionSchema.js";

// Solo las rutas solicitadas en la consigna.
export default function createRoutes(controller) {
  const router = Router();

  router.post("/cursos", validate(cursoSchema), controller.create);
  router.post("/inscripciones", validate(inscripcionSchema), controller.inscribir);
  router.get("/cursos/:codigo/inscriptos", validateParams(codigoSchema), controller.getInscriptos);

  return router;
}
