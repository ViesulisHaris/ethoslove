import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: {
    buildup: { label: "The serious lines, one per row", help: "Keep a straight face. Up to four.", addLabel: "Add a line", placeholder: "there is something I have to tell you." },
    punchline: { label: "What it says when the cat appears", placeholder: "That is all." },
    kicker: { label: "The small line after it", placeholder: "(kidding. I love you.)" },
  },
  es: {
    buildup: { label: "Las frases serias, una por fila", help: "Con cara seria. Hasta cuatro.", addLabel: "Añadir una frase", placeholder: "tengo que decirte una cosa." },
    punchline: { label: "Lo que dice cuando aparece el gato", placeholder: "Eso es todo." },
    kicker: { label: "La frase pequeña de después", placeholder: "(es broma. te quiero.)" },
  },
};
