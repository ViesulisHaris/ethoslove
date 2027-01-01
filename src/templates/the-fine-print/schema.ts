import * as z from "zod";

export const fieldsSchema = z.object({
  /** What each coupon is good for. With none at all, the book is ours. */
  coupons: z.array(z.string().max(28)).max(5).default([]),
  /** Each coupon's small print, in the same order. */
  smallPrint: z.array(z.string().max(110)).max(5).default([]),
  /** On the grey board, when the book is empty. */
  final: z.string().max(70).default(""),
});

export type FinePrintFields = z.infer<typeof fieldsSchema>;
