import * as z from "zod";

export const fieldsSchema = z.object({
  /** The serious lines before the reveal, one at a time. Empty: three straight-faced lines in the gift's language. `{name}` is the recipient. */
  buildup: z.array(z.string().max(70)).max(4).default([]),
  /** What it says over the curtain once the cat is up. Empty: "That is all." */
  punchline: z.string().max(40).default(""),
  /** The small line under it. Empty: "(kidding. I love you.)" */
  kicker: z.string().max(70).default(""),
});

export type AnnouncementFields = z.infer<typeof fieldsSchema>;
