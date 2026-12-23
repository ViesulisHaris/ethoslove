import type { TemplateModule } from "../types";
import { artUrls } from "../_shared/scene/stage";
import { manifest } from "./manifest";
import { fieldsSchema, type StockingFields } from "./schema";
import { demoData } from "./demo-data";
import { Template } from "./Template";
import { fieldMeta } from "./field-meta";
import { ART } from "./art-map";

export const template: TemplateModule<StockingFields> = {
  manifest,
  fieldsSchema,
  demoData,
  Template,
  fieldMeta,
  leadFields: { keys: ["notes"], title: { en: "In the stocking", es: "En el calcetín" } },
  assets: () => artUrls(ART),
};
