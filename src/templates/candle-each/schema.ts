import * as z from "zod";

export const fieldsSchema = z.object({
  /** The words that come up once the candles are out. Empty: "Happy birthday, {name}" in the gift's language. */
  line: z.string().max(40).default(""),
});

export type CandleEachFields = z.infer<typeof fieldsSchema>;
