import type { TemplateModule } from "../types";
import { artUrls } from "../_shared/scene/stage";
import { manifest } from "./manifest";
import { fieldsSchema, type FireflyFields } from "./schema";
import { demoData } from "./demo-data";
import { Template } from "./Template";
import { fieldMeta } from "./field-meta";
import { ART } from "./art-map";

export const template: TemplateModule<FireflyFields> = {
  manifest,
  fieldsSchema,
  demoData,
  Template,
  fieldMeta,
  leadFields: { keys: ["lines"], title: { en: "The fireflies", es: "Las luciérnagas" } },
  assets: () => artUrls(ART),
};
