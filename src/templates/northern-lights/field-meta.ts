import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: {
    line: { label: "The line in the sky", help: "It comes up over the two of you once the sky is full of lights.", placeholder: "one day we see them for real" },
    lights: { label: "The color of the lights", options: { green: "Green", rose: "Rose", blue: "Blue" } },
  },
  es: {
    line: { label: "La frase en el cielo", help: "Aparece encima de vosotros cuando el cielo se llena de luces.", placeholder: "un día las vemos de verdad" },
    lights: { label: "El color de las luces", options: { green: "Verde", rose: "Rosa", blue: "Azul" } },
  },
};
