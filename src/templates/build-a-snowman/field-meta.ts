import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: { sign: { label: "The sign beside him", help: "It goes up when he is finished. Leave it empty and it says whose snowman it is.", placeholder: "no lifting before March" } },
  es: { sign: { label: "El cartel de al lado", help: "Aparece cuando el muñeco está terminado. Si lo dejas vacío, dice de quién es.", placeholder: "no tocar hasta marzo" } },
};
