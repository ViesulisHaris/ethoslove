import type { TemplateModule } from "../types";
import { manifest } from "./manifest";
import { fieldsSchema, type SignedBookFields } from "./schema";
import { demoData } from "./demo-data";
import { FIRST_ART, Template } from "./Template";
import { fieldMeta } from "./field-meta";

export const template: TemplateModule<SignedBookFields> = {
  manifest,
  fieldsSchema,
  demoData,
  Template,
  fieldMeta,
  // The wide shot, the five steps of leaning in and the reading view: the loading screen waits for them. Every turn's
  // pictures are fetched as the reader comes near them.
  assets: () => FIRST_ART,
};
