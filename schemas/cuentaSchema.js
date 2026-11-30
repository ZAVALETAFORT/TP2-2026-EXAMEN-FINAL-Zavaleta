import { z } from "zod";

export const alias = z.string().min(6).max(20);
export const createSchema = z.strictObject({
  alias, titular: z.string().trim().min(1), saldoInicial: z.number().nonnegative()
});
export const aliasSchema = z.object({ alias });
