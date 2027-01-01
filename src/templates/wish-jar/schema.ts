import * as z from "zod";

/** No fields of its own: the gift is the base gift plus `contributions` (docs/GROUP.md). */
export const fieldsSchema = z.object({});

export type WishJarFields = z.infer<typeof fieldsSchema>;
