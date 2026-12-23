import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "northern-lights",
  name: { en: "Northern Lights", es: "Auroras boreales" },
  tagline: { en: "They paint the northern lights with a finger, over the two of you.", es: "Pinta las auroras boreales con el dedo, encima de vosotros dos." },
  description: {
    en: "The two of you stand on a frozen lake at night, a cabin with its window lit behind the trees. They draw across the sky with a finger and the northern lights come up wherever they touch. The ice mirrors them and the snow turns their color. When the sky is full your line appears over your heads, and then your letter, written among the stars.",
    es: "Estáis los dos sobre un lago helado, de noche, con una cabaña encendida entre los árboles. Pasa el dedo por el cielo y las auroras salen por donde toca. El hielo las refleja y la nieve se tiñe de su color. Cuando el cielo se llena, tu frase aparece sobre vuestras cabezas, y después tu carta, escrita entre las estrellas.",
  },
  occasions: ["long-distance", "anniversary", "just-because", "christmas"],
  styles: ["cinematic", "romantic"],
  tier: "premium",
  features: { music: true, video: false, countdown: true, surprise: true, captions: true, photos: { min: 0, max: 8 } },
  thumbnail: { poster: "/templates/northern-lights/poster.jpg", webm: "/templates/northern-lights/preview.webm" },
  defaultAccent: "#1F7A5C",
  heavy: false,
  sortOrder: 12,
};
