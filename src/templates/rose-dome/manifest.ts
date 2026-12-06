import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "rose-dome",
  name: { en: "Rose Under Glass", es: "Rosa bajo cristal" },
  tagline: { en: "A red rose under a glass dome. Light the candle and lift the glass.", es: "Una rosa roja bajo una campana de cristal. Enciende la vela y levanta el cristal." },
  description: {
    en: "A red rose under a glass dome, on a table by a window at night, with a candle beside it. They light the candle, lift the glass off and touch the rose. A few petals fall onto the wooden base, and your line comes up over the window with their name. Then they read your letter by candlelight, with your photos.",
    es: "Una rosa roja bajo una campana de cristal, en una mesa junto a una ventana de noche, con una vela al lado. Enciende la vela, levanta el cristal y toca la rosa. Caen unos pétalos sobre la base de madera y tu frase aparece sobre la ventana, con su nombre. Después lee tu carta a la luz de la vela, con tus fotos.",
  },
  occasions: ["valentines", "anniversary", "just-because"],
  styles: ["romantic", "cinematic"],
  tier: "premium",
  features: { music: true, video: false, countdown: true, surprise: true, captions: true, photos: { min: 0, max: 6 } },
  thumbnail: { poster: "/templates/rose-dome/poster.jpg", webm: "/templates/rose-dome/preview.webm" },
  defaultAccent: "#D12F45",
  heavy: false,
  sortOrder: 9,
};
