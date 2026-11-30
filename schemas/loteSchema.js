import { z } from "zod";

export const codigoLote = z.string().regex(/^[A-Za-z0-9]{6}$/);
export const createSchema = z.strictObject({
  codigoLote, titulo: z.string().trim().min(1), precioBase: z.number().positive(),
  fechaCierre: z.iso.datetime({ offset: true }).refine((value) => Date.parse(value) > Date.now(), "La fecha de cierre debe ser futura"),
});
export const codigoSchema = z.object({ codigoLote });
export const querySchema = z.strictObject({
  estado: z.enum(["ACTIVA", "FINALIZADA"]).optional(),
  sort: z.enum(["ofertaActual", "-ofertaActual"]).optional(),
});
