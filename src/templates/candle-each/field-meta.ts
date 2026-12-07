import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: {
    line: { label: "After the candles", help: "It comes up once the candles are blown out. Left empty: “Happy birthday” and their name.", placeholder: "Happy birthday, Jonas" },
  },
  es: {
    line: { label: "Después de las velas", help: "Aparece cuando se apagan las velas. Vacío: «Feliz cumpleaños» y su nombre.", placeholder: "Feliz cumpleaños, Jonás" },
  },
};
