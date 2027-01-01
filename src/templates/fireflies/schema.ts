import * as z from "zod";

export const fieldsSchema = z.object({
  /** One for each firefly, said as it goes into the jar. Empty or missing ones say ours. */
  lines: z.array(z.string().max(64)).max(6).default([]),
});

export type FireflyFields = z.infer<typeof fieldsSchema>;
