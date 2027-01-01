import * as z from "zod";

export const fieldsSchema = z.object({
  /** One line inside each heart, read as it falls. Three to five hearts; fewer than three are filled from the template's own. */
  reasons: z.array(z.string().max(48)).max(5).default([]),
  /** The two silhouettes: the sender on the left, the person it is for on the right. */
  figures: z.enum(["trousers-dress", "dress-trousers", "both-trousers", "both-dresses"]).default("trousers-dress"),
  /** The paper the sky is cut from before night falls. The hills follow it. */
  sky: z.enum(["blush", "peach", "lilac", "mint"]).default("blush"),
});

export type PaperHeartsFields = z.infer<typeof fieldsSchema>;
