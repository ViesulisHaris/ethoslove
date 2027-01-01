import * as z from "zod";

export const fieldsSchema = z.object({
  /** The words that come up over the window once the petals fall. Empty: "still choosing you" in the gift's language. */
  line: z.string().max(44).default(""),
});

export type RoseDomeFields = z.infer<typeof fieldsSchema>;
