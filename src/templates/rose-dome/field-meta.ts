import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: {
    line: { label: "Your line", help: "It comes up over the window after the petals fall. Left empty: “still choosing you”.", placeholder: "still choosing you" },
  },
  es: {
    line: { label: "Tu frase", help: "Aparece sobre la ventana cuando caen los pétalos. Vacío: «te sigo eligiendo».", placeholder: "te sigo eligiendo" },
  },
};
