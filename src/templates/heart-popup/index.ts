import type { TemplateModule } from "../types";
import { manifest } from "./manifest";
import { fieldsSchema, type HeartPopupFields } from "./schema";
import { demoData } from "./demo-data";
import { Template } from "./Template";
import { fieldMeta } from "./field-meta";
import { FRAMES, src } from "./art-map";

export const template: TemplateModule<HeartPopupFields> = {
  manifest,
  fieldsSchema,
  demoData,
  Template,
  fieldMeta,
  leadFields: { keys: ["line"], title: { en: "Above the card", es: "Encima de la tarjeta" } },
  // Every photograph of the card opening (0.8 MB): the loading screen waits for them.
  assets: () => FRAMES.map(src),
};
