import * as z from "zod";

export const fieldsSchema = z.object({
  /** What each thing in the stocking says, in the order they come out. Empty or missing ones say ours. */
  notes: z.array(z.string().max(64)).max(5).default([]),
});

export type StockingFields = z.infer<typeof fieldsSchema>;
