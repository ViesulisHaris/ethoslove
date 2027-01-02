import * as z from "zod";

export const fieldsSchema = z.object({
  /** The line the pen writes under the greeting. Empty: the template's own. */
  opener: z.string().max(60).default(""),
  /** The question above the two boxes. Empty: "will you be my valentine?" */
  question: z.string().max(48).default(""),
  /** What the two boxes say. Both mean yes. */
  yes: z.string().max(14).default(""),
  alsoYes: z.string().max(14).default(""),
  /** Who is drawn: the sender on the left, the person it is for on the right. */
  figures: z.enum(["trousers-dress", "dress-trousers", "both-trousers", "both-dresses"]).default("trousers-dress"),
  paper: z.enum(["ruled", "squared", "kraft", "pink"]).default("ruled"),
  pen: z.enum(["blue", "black", "purple"]).default("blue"),
});

export type DoodleNoteFields = z.infer<typeof fieldsSchema>;
