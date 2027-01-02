import * as z from "zod";

export const fieldsSchema = z.object({
  /** What the plate says after each press, in order. Empty: four warnings in the gift's language, the second the recipient's name. */
  warnings: z.array(z.string().max(26)).max(5).default([]),
  /** The note on the tape under the plate. Empty: "(I mean it, {name})". */
  tape: z.string().max(26).default(""),
  /** Said in the dark after the last press. Empty: "Fine. I love you. That was the whole thing." */
  final: z.string().max(70).default(""),
});

export type DoNotPressFields = z.infer<typeof fieldsSchema>;
