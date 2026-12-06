import type { TemplateModule } from "../types";
import { manifest } from "./manifest";
import { fieldsSchema, type RoseDomeFields } from "./schema";
import { demoData } from "./demo-data";
import { Template } from "./Template";
import { fieldMeta } from "./field-meta";
import { ROSE_ART } from "./scene";

export const template: TemplateModule<RoseDomeFields> = {
  manifest,
  fieldsSchema,
  demoData,
  Template,
  fieldMeta,
  leadFields: { keys: ["line"], title: { en: "Over the window", es: "Sobre la ventana" } },
  // The room, the thirteen photographs of the glass lifting and the four petals (0.25 MB): the loading screen waits for them.
  assets: () => ROSE_ART,
};
