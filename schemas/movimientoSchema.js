import { z } from "zod";

export const createSchema = z.strictObject({
  sku: z.string().regex(/^[A-Z0-9]{6}$/),
  nombre: z.string().trim().min(1).optional(),
  tipo: z.enum(["INGRESO", "EGRESO"]),
  cantidad: z.number().int().positive()
});
