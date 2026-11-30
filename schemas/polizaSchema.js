import { z } from "zod";

const imei = z.string().regex(/^\d{15}$/);
export const createSchema = z.strictObject({
  imei, titularDni: z.string().regex(/^\d{8}$/), titularEmail: z.email(),
  marca: z.enum(["APPLE", "SAMSUNG", "MOTOROLA"]),
  valorEquipoUsd: z.number().min(100).max(3000),
  plan: z.enum(["BASICO", "PREMIUM"]),
});
export const imeiSchema = z.object({ imei });
export const querySchema = z.strictObject({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).default(5),
  sort: z.enum(["primaMensualArs", "-primaMensualArs"]).optional(),
});
