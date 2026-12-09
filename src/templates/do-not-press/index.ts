import type { TemplateModule } from "../types";
import { manifest } from "./manifest";
import { fieldsSchema, type DoNotPressFields } from "./schema";
import { demoData } from "./demo-data";
import { Template } from "./Template";
import { fieldMeta } from "./field-meta";
import { DESK_ART } from "./scene";

export const template: TemplateModule<DoNotPressFields> = {
  manifest,
  fieldsSchema,
  demoData,
  Template,
  fieldMeta,
  leadFields: { keys: ["warnings", "tape", "final"], title: { en: "What the plate says", es: "Lo que dice la placa" } },
  // The desk in its six states (cover down, up, the button pushed, the alarm, the lights out): the loading screen waits for them.
  assets: () => DESK_ART,
};
