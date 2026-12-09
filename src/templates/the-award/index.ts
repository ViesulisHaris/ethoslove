import type { TemplateModule } from "../types";
import { manifest } from "./manifest";
import { fieldsSchema, type TheAwardFields } from "./schema";
import { demoData } from "./demo-data";
import { Template } from "./Template";
import { fieldMeta } from "./field-meta";
import { AWARD_ART } from "./scene";

export const template: TemplateModule<TheAwardFields> = {
  manifest,
  fieldsSchema,
  demoData,
  Template,
  fieldMeta,
  leadFields: { keys: ["award", "intro"], title: { en: "On the plaque", es: "En la placa" } },
  // The dark stage, the lit one and the two close shots of the plaque (0.1 MB): the loading screen waits for them.
  assets: () => AWARD_ART,
};
