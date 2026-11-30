import { z } from "zod";

const trackingCode = z.string().regex(/^[A-Za-z0-9]{10}$/);
export const createSchema = z.strictObject({
  trackingCode, zonaDestino: z.enum(["NORTE", "SUR", "CABA"]),
  pesoKg: z.number().positive().max(50), clienteEmail: z.email(),
});
export const trackingSchema = z.object({ trackingCode });
