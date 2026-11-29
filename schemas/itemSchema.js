import { z } from "zod";

// El ID llega como texto decimal desde la URL; se convierte a entero seguro.
export const idSchema = z.object({
  id: z.string().regex(/^[1-9]\d*$/).transform(Number).pipe(z.number().int().positive())
});

// Reglas de entrada de este recurso. No se repiten en el middleware.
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
