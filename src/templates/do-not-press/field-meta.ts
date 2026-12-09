import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: {
    warnings: { label: "After each press, one per row", help: "Short. It is cut into a small plate. Up to five.", addLabel: "Add a warning", placeholder: "I SAID DO NOT PRESS" },
    tape: { label: "The note on the tape", placeholder: "(I mean it, Emma)" },
    final: { label: "What you say when the lights go out", placeholder: "Fine. I love you. That was the whole thing." },
  },
  es: {
    warnings: { label: "Tras cada pulsación, una por fila", help: "Cortas. Van grabadas en una placa pequeña. Hasta cinco.", addLabel: "Añadir un aviso", placeholder: "HE DICHO QUE NO PULSES" },
    tape: { label: "La nota en la cinta", placeholder: "(va en serio, Carla)" },
    final: { label: "Lo que dices cuando se apaga la luz", placeholder: "Vale. Te quiero. Era solo eso." },
  },
};
