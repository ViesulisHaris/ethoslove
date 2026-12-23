import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: { lines: { label: "What the chocolates say", help: "One line for each of the six. The ones you leave out say something of ours.", placeholder: "the way you laugh before the joke is over" } },
  es: { lines: { label: "Lo que dicen los bombones", help: "Una frase para cada uno de los seis. Los que dejes vacíos dirán algo nuestro.", placeholder: "que te ríes antes de que acabe el chiste" } },
};
