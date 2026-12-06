import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "paper-hearts",
  name: { en: "Paper Hearts", es: "Corazones de papel" },
  tagline: { en: "Paper hearts on strings, a reason in each. Cut them down.", es: "Corazones de papel colgando, un motivo en cada uno. Descuélgalos." },
  description: {
    en: "A cut-paper evening: the two of you in silhouette on a hill in front of a big paper moon, with hearts hanging above you on red strings. They tap a heart, its string is cut, and it flutters down to land at your feet while the reason you wrote inside it appears on a slip of paper. When the last heart has fallen, night comes in, paper stars come out and the two of you lean your heads together. Then your letter opens on cream paper, with your photos. Blush, peach, lilac or mint sky.",
    es: "Una tarde de papel recortado: vosotros dos en silueta sobre una colina, delante de una luna grande de papel, y encima corazones colgando de hilos rojos. Toca un corazón, el hilo se corta y el corazón cae dando vueltas hasta vuestros pies, mientras el motivo que escribiste dentro aparece en un papelito. Cuando cae el último se hace de noche, salen estrellas de papel y los dos juntáis las cabezas. Después se abre tu carta en papel crema, con tus fotos. Cielo rosa, melocotón, lila o menta.",
  },
  occasions: ["valentines", "anniversary", "long-distance"],
  styles: ["romantic", "playful"],
  tier: "premium",
  features: { music: true, video: false, countdown: true, surprise: true, captions: true, photos: { min: 0, max: 6 } },
  thumbnail: { poster: "/templates/paper-hearts/poster.jpg", webm: "/templates/paper-hearts/preview.webm" },
  defaultAccent: "#D12F45",
  heavy: false,
  sortOrder: 9,
};
