import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "the-stocking",
  name: { en: "The Stocking", es: "El calcetín" },
  tagline: { en: "A Christmas stocking with their name on it, and five small things inside.", es: "Un calcetín de Navidad con su nombre y cinco cositas dentro." },
  description: {
    en: "A knitted stocking hangs over the fireplace with their name sewn on the cuff. They pull out a candy cane, an orange, a chocolate coin, a gingerbread man and a small green box, and each one carries a line from you. The stocking goes flatter with every pull. At the very bottom is a rolled-up letter tied with a red ribbon.",
    es: "Un calcetín de punto cuelga de la chimenea con su nombre cosido. Saca un bastón de caramelo, una naranja, una moneda de chocolate, un muñeco de jengibre y una cajita verde, y cada cosa lleva una frase tuya. Se va vaciando con cada tirón. En el fondo hay una carta con un lazo rojo.",
  },
  occasions: ["christmas", "just-because"],
  styles: ["playful", "cinematic"],
  tier: "premium",
  features: { music: true, video: false, countdown: true, surprise: true, captions: true, photos: { min: 0, max: 8 } },
  thumbnail: { poster: "/templates/the-stocking/poster.jpg", webm: "/templates/the-stocking/preview.webm" },
  defaultAccent: "#A8231F",
  heavy: false,
  sortOrder: 12,
};
