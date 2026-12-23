import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "the-fine-print",
  name: { en: "The Fine Print", es: "La letra pequeña" },
  tagline: { en: "A book of coupons you wrote. The catch is in the small print.", es: "Un talonario de vales escritos por ti. La trampa está en la letra pequeña." },
  description: {
    en: "A tear-off book of paper coupons, each one good for something you promise: a back rub, the remote. Under it sits the small print, in your words, and that is where the joke is. They lean in to read it, tear the coupon off, and it gets stamped. The last page has what you really mean, and then comes your letter.",
    es: "Un talonario de vales de papel, cada uno para algo que prometes: un masaje, el mando de la tele. Debajo está la letra pequeña, con tus palabras, y ahí está la gracia. Se acerca a leerla, arranca el vale y le cae el sello. La última página dice lo que de verdad piensas, y después viene tu carta.",
  },
  occasions: ["just-because", "anniversary", "birthday", "valentines"],
  styles: ["playful", "cinematic"],
  tier: "premium",
  features: { music: true, video: false, countdown: true, surprise: true, captions: true, photos: { min: 0, max: 8 } },
  thumbnail: { poster: "/templates/the-fine-print/poster.jpg", webm: "/templates/the-fine-print/preview.webm" },
  defaultAccent: "#B0212F",
  heavy: false,
  sortOrder: 12,
};
