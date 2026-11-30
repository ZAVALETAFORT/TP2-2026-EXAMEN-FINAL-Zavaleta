import { z } from "zod";

const patente = z.string().regex(/^[a-zA-Z0-9]{7}$/);
export const createSchema = z.strictObject({
  patente, velocidad: z.number().nonnegative(), combustible: z.number().min(0).max(100),
  timestamp: z.iso.datetime({ offset: true })
});
export const patenteSchema = z.object({ patente });
