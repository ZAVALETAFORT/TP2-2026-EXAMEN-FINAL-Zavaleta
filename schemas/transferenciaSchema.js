import { z } from "zod";

export const createSchema = z.strictObject({
  aliasOrigen: z.string(), aliasDestino: z.string(), monto: z.number().positive()
});
