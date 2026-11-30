import { z } from "zod";

import { codigo } from "./cursoSchema.js";

export const createSchema = z.strictObject({
  legajoAlumno: z.string().regex(/^\d{8}$/),
  emailAlumno: z.email(),
  codigoCurso: codigo,
});
