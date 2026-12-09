import type { TemplateModule } from "../types";
import { manifest } from "./manifest";
import { fieldsSchema, type AnnouncementFields } from "./schema";
import { demoData } from "./demo-data";
import { Template } from "./Template";
import { fieldMeta } from "./field-meta";
import { STAGE_ART } from "./scene";

export const template: TemplateModule<AnnouncementFields> = {
  manifest,
  fieldsSchema,
  demoData,
  Template,
  fieldMeta,
  leadFields: { keys: ["buildup", "punchline", "kicker"], title: { en: "The build-up", es: "La intriga" } },
  // The four pictures of the stage: the loading screen waits for them.
  assets: () => STAGE_ART,
};
