import * as z from "zod";

export const fieldsSchema = z.object({
  /** The line written under the window once they meet. Empty: the template's own, in the gift's language. */
  line: z.string().max(48).default(""),
  /** The colour of the evening behind the window. */
  look: z.enum(["crimson", "midnight", "blush"]).default("crimson"),
  /** Who stands on the hill: the sender on the left, the person it is for on the right. */
  figures: z
    .enum(["trousers-dress", "dress-trousers", "both-trousers", "both-dresses"])
    .default("trousers-dress"),
});

export type PaperMoonFields = z.infer<typeof fieldsSchema>;
