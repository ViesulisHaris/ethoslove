import * as z from "zod";

export const fieldsSchema = z.object({
  /** What each chocolate is about, in the order they lie. Empty or missing ones say ours. */
  lines: z.array(z.string().max(70)).max(6).default([]),
});

export type ChocolateFields = z.infer<typeof fieldsSchema>;
