import { z } from "zod";

// Tipos y restricciones de los datos recibidos.
export const idSchema = z.object({
  id: z.coerce.number().int().positive()
});

export const createSchema = z.strictObject({
  name: z.string().trim().min(1),
  value: z.number(),
  limit: z.number()
});

export const updateSchema = createSchema.partial().refine(
  data => Object.keys(data).length > 0,
  { message: "Debe enviar al menos un campo" }
);
