import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "christmas-cracker",
  name: { en: "Christmas Cracker", es: "Cracker de Navidad" },
  tagline: { en: "You hold one end, they pull the other. Bang: a crown, a joke, your letter.", es: "Tú sujetas una punta y tira de la otra: una corona, un chiste y tu carta." },
  description: {
    en: "A cracker lies on the Christmas table, by candlelight, and you have hold of one end. They pull the other until it goes bang. A paper crown falls out for them to wear, a slip with your joke (the answer is upside down, as it should be) and a small rolled note tied with a red thread. The note is your letter, with your photos.",
    es: "En la mesa de Navidad, a la luz de las velas, hay un petardo de papel y tú sujetas una punta. Tira de la otra hasta que hace ¡pum! Cae una corona de papel, un papelito con tu chiste (la respuesta va del revés, como debe ser) y una notita con un hilo rojo: tu carta, con vuestras fotos.",
  },
  occasions: ["christmas", "just-because"],
  styles: ["playful", "cinematic"],
  tier: "premium",
  features: { music: true, video: false, countdown: true, surprise: true, captions: true, photos: { min: 0, max: 8 } },
  thumbnail: { poster: "/templates/christmas-cracker/poster.jpg", webm: "/templates/christmas-cracker/preview.webm" },
  defaultAccent: "#A8232B",
  heavy: false,
  sortOrder: 12,
};
