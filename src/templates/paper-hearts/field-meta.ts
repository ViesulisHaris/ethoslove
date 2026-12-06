import type { FieldMeta } from "../types";

export const fieldMeta: Record<"en" | "es", Record<string, FieldMeta>> = {
  en: {
    reasons: {
      label: "A reason in each heart",
      help: "Three to five short ones, one per heart. They read each one as its heart falls. Left empty: four of ours.",
      addLabel: "Add a reason",
      placeholder: "you laugh at my worst jokes",
    },
    figures: {
      label: "The two of you",
      help: "You stand on the left.",
      options: { "trousers-dress": "Trousers + dress", "dress-trousers": "Dress + trousers", "both-trousers": "Both trousers", "both-dresses": "Both dresses" },
    },
    sky: { label: "Sky", help: "The paper the evening is cut from, before night falls.", options: { blush: "Blush", peach: "Peach", lilac: "Lilac", mint: "Mint" } },
  },
  es: {
    reasons: {
      label: "Un motivo en cada corazón",
      help: "De tres a cinco, cortos, uno por corazón. Lee cada uno mientras cae su corazón. Vacío: cuatro nuestros.",
      addLabel: "Añadir un motivo",
      placeholder: "te ríes de mis peores chistes",
    },
    figures: {
      label: "Vosotros dos",
      help: "Tú vas a la izquierda.",
      options: { "trousers-dress": "Pantalón + vestido", "dress-trousers": "Vestido + pantalón", "both-trousers": "Dos pantalones", "both-dresses": "Dos vestidos" },
    },
    sky: { label: "Cielo", help: "El papel del que está recortada la tarde, antes de que anochezca.", options: { blush: "Rosa", peach: "Melocotón", lilac: "Lila", mint: "Menta" } },
  },
};
