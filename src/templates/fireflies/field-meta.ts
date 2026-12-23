import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: { lines: { label: "What the fireflies say", help: "Six fireflies, a line each. 64 characters. The ones you leave out say something of ours.", placeholder: "that evening on the porch" } },
  es: { lines: { label: "Lo que dicen las luciérnagas", help: "Seis luciérnagas, una frase cada una. 64 caracteres. Las que dejes vacías dirán algo nuestro.", placeholder: "aquella noche en el porche" } },
};
