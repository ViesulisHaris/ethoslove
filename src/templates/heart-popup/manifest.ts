import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "heart-popup",
  name: { en: "Heart Pop-up", es: "Corazón desplegable" },
  tagline: { en: "A handmade card on a table. Open it and a heart pops up.", es: "Una tarjeta hecha a mano sobre la mesa. Ábrela y sale un corazón." },
  description: {
    en: "A handmade card stands on a wooden table, almost closed. They drag it open or tap it, and a red paper heart pops up inside. Your line is written by hand above the card, their name appears on the left inside page and yours on the right. Then they read your letter on cream card paper, with your photos.",
    es: "Una tarjeta hecha a mano está de pie sobre una mesa de madera, casi cerrada. La abre arrastrando o con un toque, y dentro sale un corazón rojo de papel. Encima de la tarjeta aparece tu frase escrita a mano, su nombre en la página de la izquierda y el tuyo en la de la derecha. Después lee tu carta en papel crema, con tus fotos.",
  },
  occasions: ["valentines", "anniversary", "just-because"],
  styles: ["romantic", "minimal"],
  tier: "premium",
  features: { music: true, video: false, countdown: true, surprise: true, captions: true, photos: { min: 0, max: 6 } },
  thumbnail: { poster: "/templates/heart-popup/poster.jpg", webm: "/templates/heart-popup/preview.webm" },
  defaultAccent: "#D12F45",
  heavy: false,
  sortOrder: 9,
};
