import { z } from "zod";

import { numeroTarjeta } from "./tarjetaSchema.js";
export const createSchema = z.strictObject({
  numeroTarjeta, estacion: z.string().trim().min(1),
  timestamp: z.iso.datetime({ offset: true }),
});
