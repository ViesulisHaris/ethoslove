import type { TemplateModule } from "../types";
import { artUrls } from "../_shared/scene/stage";
import { manifest } from "./manifest";
import { fieldsSchema, type LightsFields } from "./schema";
import { demoData } from "./demo-data";
import { Template } from "./Template";
import { fieldMeta } from "./field-meta";
import { ART } from "./art-map";

export const template: TemplateModule<LightsFields> = {
  manifest,
  fieldsSchema,
  demoData,
  Template,
  fieldMeta,
  leadFields: { keys: ["line", "lights"], title: { en: "In the sky", es: "En el cielo" } },
  assets: () => artUrls(ART),
};
