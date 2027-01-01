import * as z from "zod";

export const LOOKS = ["red", "gold", "green", "navy"] as const;

export const fieldsSchema = z.object({
  /** Lettered in gold on the front of the ball. Empty: "Merry Christmas" in the gift's language. */
  line: z.string().max(36).default(""),
  /** Under it, small. Empty: nothing. */
  year: z.string().max(12).default(""),
  look: z.enum(LOOKS).default("red"),
});

export type OrnamentFields = z.infer<typeof fieldsSchema>;
