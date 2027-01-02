import * as z from "zod";

export const fieldsSchema = z.object({
  /** Written by hand above the open card. Empty: the template's own line in the gift's language. */
  line: z.string().max(40).default(""),
});

export type HeartPopupFields = z.infer<typeof fieldsSchema>;
