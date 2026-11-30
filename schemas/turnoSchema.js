import { z } from "zod";

const especialidad = z.enum(["CLINICA", "CARDIOLOGIA", "PEDIATRIA"]);
const fecha = z.iso.date();
export const createSchema = z.strictObject({
  dni: z.string().regex(/^\d{8}$/),
  paciente: z.string().trim().min(3),
  especialidad, fecha
});
export const querySchema = z.strictObject({ especialidad: especialidad.optional(), fecha: fecha.optional() });
export const idSchema = z.object({ id: z.string().min(1) });
