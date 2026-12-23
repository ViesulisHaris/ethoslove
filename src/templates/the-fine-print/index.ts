import type { TemplateModule } from "../types";
import { artUrls } from "../_shared/scene/stage";
import { manifest } from "./manifest";
import { fieldsSchema, type FinePrintFields } from "./schema";
import { demoData } from "./demo-data";
import { Template } from "./Template";
import { fieldMeta } from "./field-meta";
import { ART } from "./art-map";

export const template: TemplateModule<FinePrintFields> = {
  manifest,
  fieldsSchema,
  demoData,
  Template,
  fieldMeta,
  leadFields: { keys: ["coupons", "smallPrint", "final"], title: { en: "Your coupons", es: "Tus vales" } },
  assets: () => artUrls(ART),
};
