import type { TemplateModule } from "../types";
import { manifest } from "./manifest";
import { fieldsSchema, type PaperMoonFields } from "./schema";
import { demoData } from "./demo-data";
import { artFor, readFields, Template } from "./Template";
import { fieldMeta } from "./field-meta";

export const template: TemplateModule<PaperMoonFields> = {
  manifest,
  fieldsSchema,
  demoData,
  Template,
  fieldMeta,
  leadFields: { keys: ["line"], title: { en: "Under the window", es: "Bajo la ventana" } },
  assets: (data) => artFor(readFields(data.fields).look),
};
