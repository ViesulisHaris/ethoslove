import type { TemplateModule } from "../types";
import { manifest } from "./manifest";
import { fieldsSchema, type DoodleNoteFields } from "./schema";
import { demoData } from "./demo-data";
import { Template } from "./Template";
import { fieldMeta } from "./field-meta";

export const template: TemplateModule<DoodleNoteFields> = {
  manifest,
  fieldsSchema,
  demoData,
  Template,
  fieldMeta,
  leadFields: { keys: ["question", "opener", "yes", "alsoYes"], title: { en: "What the note says", es: "Lo que dice la nota" } },
};
