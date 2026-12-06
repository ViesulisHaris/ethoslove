import type { TemplateModule } from "../types";
import { manifest } from "./manifest";
import { fieldsSchema, type PaperHeartsFields } from "./schema";
import { demoData } from "./demo-data";
import { Template } from "./Template";
import { fieldMeta } from "./field-meta";

export const template: TemplateModule<PaperHeartsFields> = {
  manifest,
  fieldsSchema,
  demoData,
  Template,
  fieldMeta,
  leadFields: { keys: ["reasons"], title: { en: "What the hearts say", es: "Lo que dicen los corazones" } },
};
