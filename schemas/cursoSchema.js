import { z } from "zod";

// El ejemplo TP2-01 incluye guion, aunque el enunciado dice alfanumérico.
export const codigo = z.string().regex(/^[A-Za-z0-9-]{6}$/).refine(value => /^[A-Za-z0-9]/.test(value) && /[A-Za-z0-9]$/.test(value));
export const createSchema = z.strictObject({
  codigo, nombre: z.string().trim().min(4),
  cupoMaximo: z.number().int().min(1).max(50),
  turno: z.enum(["MAÑANA", "TARDE", "NOCHE"]),
});
export const codigoSchema = z.object({ codigo });
