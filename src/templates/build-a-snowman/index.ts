import type { TemplateModule } from "../types";
import { artUrls } from "../_shared/scene/stage";
import { manifest } from "./manifest";
import { fieldsSchema, type SnowmanFields } from "./schema";
import { demoData } from "./demo-data";
import { Template } from "./Template";
import { fieldMeta } from "./field-meta";
import { ART } from "./art-map";

export const template: TemplateModule<SnowmanFields> = {
  manifest,
  fieldsSchema,
  demoData,
  Template,
  fieldMeta,
  leadFields: { keys: ["sign"], title: { en: "On the sign", es: "En el cartel" } },
  assets: () => artUrls(ART),
};
