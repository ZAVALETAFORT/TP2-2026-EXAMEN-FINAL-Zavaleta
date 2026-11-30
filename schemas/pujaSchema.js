import { z } from "zod";

import { codigoLote } from "./loteSchema.js";
export const createSchema = z.strictObject({
  codigoLote, postorEmail: z.email(), montoOfertado: z.number().positive(),
});
