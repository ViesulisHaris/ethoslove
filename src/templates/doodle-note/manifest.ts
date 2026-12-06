import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "doodle-note",
  name: { en: "Doodle Note", es: "Notita" },
  tagline: { en: "A folded note with a question on it. Check yes or yes.", es: "Una notita doblada con una pregunta. Marca sí o sí." },
  description: {
    en: "A note folded in half, the kind that gets passed across a classroom, with their name on it. They unfold it and a pen writes your lines on the ruled paper, then draws the two of you as stick figures holding hands, with hearts around you. Under that is your question and two boxes to tick. Both of them say yes. When they tick one, the hearts get coloured in with felt pen, and the note turns over to your letter, with your photos taped on. Ruled, squared, kraft or pink paper.",
    es: "Una notita doblada por la mitad, de las que se pasan en clase, con su nombre. La abre y un boli escribe tus frases en el papel de rayas, y luego os dibuja a los dos como monigotes de la mano, con corazones alrededor. Debajo está tu pregunta y dos casillas para marcar. Las dos dicen que sí. Cuando marca una, los corazones se pintan con rotulador y la nota se da la vuelta: detrás está tu carta, con tus fotos pegadas con cinta. Papel de rayas, de cuadros, kraft o rosa.",
  },
  occasions: ["valentines", "just-because", "anniversary"],
  styles: ["playful", "romantic"],
  tier: "premium",
  features: { music: true, video: false, countdown: true, surprise: true, captions: true, photos: { min: 0, max: 6 } },
  thumbnail: { poster: "/templates/doodle-note/poster.jpg", webm: "/templates/doodle-note/preview.webm" },
  defaultAccent: "#D12F45",
  heavy: false,
  sortOrder: 9,
};
