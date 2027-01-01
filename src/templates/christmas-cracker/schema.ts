import * as z from "zod";

export const PAPERS = ["red", "green", "navy", "gold"] as const;

export const fieldsSchema = z.object({
  /** Printed on the slip that falls out. Both empty: ours. */
  joke: z.string().max(90).default(""),
  answer: z.string().max(60).default(""),
  paper: z.enum(PAPERS).default("red"),
});

export type CrackerFields = z.infer<typeof fieldsSchema>;
