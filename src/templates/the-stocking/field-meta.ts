import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: {
    notes: { label: "A line on each present", help: "Five things come out, in this order: a candy cane, an orange, a chocolate coin, a gingerbread man and a small green box. 64 characters each. Any you leave out say ours.", placeholder: "something sweet, like you" },
  },
  es: {
    notes: { label: "Una frase en cada regalito", help: "Salen cinco cosas, en este orden: un bastón de caramelo, una naranja, una moneda de chocolate, un muñeco de jengibre y una cajita verde. 64 caracteres cada una. Las que dejes vacías llevan las nuestras.", placeholder: "algo dulce, como tú" },
  },
};
