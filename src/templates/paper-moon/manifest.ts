import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "paper-moon",
  name: { en: "Paper Moon", es: "Luna de papel" },
  tagline: {
    en: "Pull the paper tab and the two of you meet on the hill.",
    es: "Tira de la pestaña de papel y os encontráis en la colina.",
  },
  description: {
    en: "A paper shadow box: a cream frame with an arched window, and behind it a cut-paper evening with a moon, clouds, hills and a tree of hearts. The two of you stand far apart on a red hill. They pull the paper tab under the window and you slide towards each other until you hold hands. Then the moon lights up, paper hearts come down on their threads and your line is written under the window. After that, your letter on cream paper, with your photos. Crimson, midnight or blush evening.",
    es: "Una caja de papel recortado: un marco color crema con una ventana en arco y, detrás, una tarde de papel con luna, nubes, colinas y un árbol de corazones. Vosotros dos estáis lejos, cada uno en un lado de una colina roja. Tira de la pestaña de papel bajo la ventana y os vais acercando hasta daros la mano. Entonces la luna se enciende, bajan corazones de papel colgados de hilos y tu frase se escribe bajo la ventana. Después, tu carta en papel crema, con tus fotos. Tarde carmesí, de medianoche o rosa palo.",
  },
  occasions: ["valentines", "anniversary", "long-distance"],
  styles: ["romantic", "cinematic"],
  tier: "premium",
  features: {
    music: true,
    video: false,
    countdown: true,
    surprise: true,
    captions: true,
    photos: { min: 0, max: 6 },
  },
  thumbnail: {
    poster: "/templates/paper-moon/poster.jpg",
    webm: "/templates/paper-moon/preview.webm",
  },
  defaultAccent: "#D12F45",
  heavy: false,
  sortOrder: 9,
};
