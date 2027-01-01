import * as z from "zod";

export const fieldsSchema = z.object({
  /** Written on the little box the last piece is in. */
  label: z.string().max(44).default(""),
});

export type LastPieceFields = z.infer<typeof fieldsSchema>;
