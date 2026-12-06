import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: {
    line: { label: "The line above the card", help: "Written by hand above the card once it is open. Left empty: “you make my heart pop”.", placeholder: "you make my heart pop" },
  },
  es: {
    line: { label: "La frase encima de la tarjeta", help: "Se escribe a mano encima de la tarjeta cuando está abierta. Vacío: «contigo se me sale el corazón».", placeholder: "contigo se me sale el corazón" },
  },
};
