import { z } from "zod";

const prioridad = z.enum(["CRITICA", "ALTA", "NORMAL"]);
const estado = z.enum(["ABIERTO", "EN_PROGRESO", "RESUELTO"]);
export const createSchema = z.strictObject({
  clienteEmail: z.email(),
  categoria: z.enum(["INFRAESTRUCTURA", "SOFTWARE", "ACCESOS"]),
  descripcion: z.string().trim().min(10).max(300),
  usuariosAfectados: z.number().int().positive()
});
export const querySchema = z.strictObject({ prioridad: prioridad.optional(), estado: estado.optional() });
export const updateSchema = z.strictObject({ estado: z.enum(["EN_PROGRESO", "RESUELTO"]) });
export const idSchema = z.object({ id: z.string().min(1) });
