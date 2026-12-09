import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "the-announcement",
  name: { en: "The Announcement", es: "El anuncio" },
  tagline: { en: "A very serious announcement. Then a cat.", es: "Un anuncio muy serio. Y luego un gato." },
  description: {
    en: "A dark stage and your most serious lines, one at a time. They hold a finger down to find out what it is. A drum roll, the spotlight comes up, and a white cat fades in on a velvet cushion, giving them the finger. Then they read what you really wanted to say, with your photos.",
    es: "Un escenario a oscuras y tus frases más serias, de una en una. Para saber qué pasa tienen que mantener el dedo pulsado. Redoble de tambor, se enciende el foco y sobre un cojín de terciopelo aparece un gato blanco que les hace una peineta. Después leen lo que de verdad querías decirles, con tus fotos.",
  },
  occasions: ["birthday", "just-because", "anniversary"],
  styles: ["playful", "cinematic"],
  tier: "premium",
  features: { music: true, video: false, countdown: true, surprise: true, captions: true, photos: { min: 0, max: 6 } },
  thumbnail: { poster: "/templates/the-announcement/poster.jpg", webm: "/templates/the-announcement/preview.webm" },
  defaultAccent: "#D12F45",
  heavy: false,
  sortOrder: 21,
};
