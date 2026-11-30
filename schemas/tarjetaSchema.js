import { z } from "zod";

export const numeroTarjeta = z.string().regex(/^\d{12}$/);
export const createSchema = z.strictObject({
  numeroTarjeta, saldoInicial: z.number().nonnegative(),
});
export const numeroSchema = z.object({ numeroTarjeta });
