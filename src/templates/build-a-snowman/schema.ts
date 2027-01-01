import * as z from "zod";

export const fieldsSchema = z.object({
  /** Written on the wooden sign beside him. Empty: "Nora's snowman". */
  sign: z.string().max(34).default(""),
});

export type SnowmanFields = z.infer<typeof fieldsSchema>;
