import * as z from "zod";

export const LIGHTS = ["green", "rose", "blue"] as const;

export const fieldsSchema = z.object({
  /** Written in the sky once the lights are up. Empty: ours. */
  line: z.string().max(60).default(""),
  lights: z.enum(LIGHTS).default("green"),
});

export type LightsFields = z.infer<typeof fieldsSchema>;
