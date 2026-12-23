import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: {
    line: { label: "The words on the ornament", help: "Lettered in gold on the front, with both your names under it. Your first photos go around the back.", placeholder: "Our first Christmas" },
    year: { label: "The year", placeholder: "2026" },
    look: { label: "Color", options: { red: "Red", gold: "Gold", green: "Green", navy: "Navy" } },
  },
  es: {
    line: { label: "Las palabras de la bola", help: "En letras doradas por delante, con vuestros nombres debajo. Tus primeras fotos van por detrás.", placeholder: "Nuestra primera Navidad" },
    year: { label: "El año", placeholder: "2026" },
    look: { label: "Color", options: { red: "Rojo", gold: "Dorado", green: "Verde", navy: "Azul" } },
  },
};
