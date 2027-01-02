import * as z from "zod";

export const fieldsSchema = z.object({
  /** What is written on the tape beside the tray: the name of the roll. */
  roll: z.string().max(32).default(""),
});

export type DarkroomFields = z.infer<typeof fieldsSchema>;
