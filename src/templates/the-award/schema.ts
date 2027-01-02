import * as z from "zod";

export const fieldsSchema = z.object({
  /** The line before the drum roll. Empty: "And the award goes to…" in the gift's language. */
  intro: z.string().max(60).default(""),
  /** What the award is for: cut into the plaque. Empty: "Lifetime Achievement in Stealing the Blanket". */
  award: z.string().max(64).default(""),
});

export type TheAwardFields = z.infer<typeof fieldsSchema>;
