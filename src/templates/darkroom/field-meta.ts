import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: { roll: { label: "The name of the roll", help: "Written on a strip of tape beside the tray. 32 characters.", placeholder: "Lisbon, the rainy week" } },
  es: { roll: { label: "El nombre del carrete", help: "Escrito en una tira de cinta junto a la cubeta. 32 caracteres.", placeholder: "Lisboa, la semana de lluvia" } },
};
