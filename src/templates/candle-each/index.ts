import type { TemplateModule } from "../types";
import { manifest } from "./manifest";
import { fieldsSchema, type CandleEachFields } from "./schema";
import { demoData } from "./demo-data";
import { Template } from "./Template";
import { fieldMeta } from "./field-meta";
import { artFor, candlesFor } from "./cake";

export const template: TemplateModule<CandleEachFields> = {
  manifest,
  fieldsSchema,
  demoData,
  Template,
  fieldMeta,
  leadFields: { keys: ["line"], title: { en: "After the candles", es: "Después de las velas" } },
  // The cake with this gift's number of candles, dark and lit, the flame and the card (about 40 KB): the loading screen waits for them.
  assets: (data) => artFor(candlesFor((data.contributions ?? []).length)),
};
