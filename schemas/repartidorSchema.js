import { z } from "zod";

export const querySchema = z.strictObject({
  zona: z.enum(["NORTE", "SUR", "CABA"]).optional(),
  disponible: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
});
