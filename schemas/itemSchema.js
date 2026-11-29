import { z } from "zod";

// Reglas de entrada de este recurso. No se repiten en el middleware.
export const idSchema = z.object({
  id: z.coerce.number().int().positive()
});

export const createSchema = z.strictObject({
  name: z.string().trim().min(1),
  value: z.number().optional(),
  limit: z.number().optional()
});

// PUT admite cambios parciales, pero no un objeto vacío.
export const updateSchema = createSchema.partial().refine(
  data => Object.keys(data).length > 0,
  { message: "Debe enviar al menos un campo" }
);

// Filtros opcionales de la URL, no son campos del modelo.
export const querySchema = z.strictObject({
  name: z.string().trim().min(1).optional(),
  sort: z.enum(["name", "-name"]).optional()
});
