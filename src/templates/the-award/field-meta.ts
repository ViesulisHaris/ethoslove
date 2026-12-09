import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: {
    award: { label: "What the award is for", help: "Small, specific and true works best.", placeholder: "Lifetime Achievement in Stealing the Blanket" },
    intro: { label: "The line before the drum roll", placeholder: "And the award goes to…" },
  },
  es: {
    award: { label: "Por qué es el premio", help: "Cuanto más pequeño, concreto y cierto, mejor.", placeholder: "Premio a toda una vida robando la manta" },
    intro: { label: "La frase antes del redoble", placeholder: "Y el premio es para…" },
  },
};
