import type { TemplateModule } from "../types";
import { manifest } from "./manifest";
import { fieldsSchema, type WishJarFields } from "./schema";
import { demoData } from "./demo-data";
import { Template } from "./Template";
import { fieldMeta } from "./field-meta";
import { artFor } from "./scene";

export const template: TemplateModule<WishJarFields> = {
  manifest,
  fieldsSchema,
  demoData,
  Template,
  fieldMeta,
  // The jar for this many notes, the same jar with its roll in a hand, the roll and the sheet's sixteen steps: the first
  // screen and the first pull. The other jars are fetched one either side of the one on screen as the notes come out.
  assets: (data) => artFor(data.contributions?.length ?? 0),
};
