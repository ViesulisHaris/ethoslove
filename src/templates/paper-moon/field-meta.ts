import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: {
    line: {
      label: "The line under the window",
      help: "Written by hand once the two of you meet. Left empty: “to the moon and back”.",
      placeholder: "to the moon and back",
    },
    look: {
      label: "The evening",
      options: { crimson: "Crimson", midnight: "Midnight", blush: "Blush" },
    },
    figures: {
      label: "The two of you",
      help: "You stand on the left.",
      options: {
        "trousers-dress": "Trousers + dress",
        "dress-trousers": "Dress + trousers",
        "both-trousers": "Both trousers",
        "both-dresses": "Both dresses",
      },
    },
  },
  es: {
    line: {
      label: "La frase bajo la ventana",
      help: "Se escribe a mano cuando os encontráis. Vacío: «hasta la luna y de vuelta».",
      placeholder: "hasta la luna y de vuelta",
    },
    look: {
      label: "La tarde",
      options: { crimson: "Carmesí", midnight: "Medianoche", blush: "Rosa palo" },
    },
    figures: {
      label: "Vosotros dos",
      help: "Tú vas a la izquierda.",
      options: {
        "trousers-dress": "Pantalón + vestido",
        "dress-trousers": "Vestido + pantalón",
        "both-trousers": "Dos pantalones",
        "both-dresses": "Dos vestidos",
      },
    },
  },
};
