import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "do-not-press",
  name: { en: "Do Not Press", es: "No pulsar" },
  tagline: { en: "A big red button. A plate that says DO NOT PRESS. You know what comes next.", es: "Un gran botón rojo. Una placa que dice NO PULSAR. Ya sabes qué hará." },
  description: {
    en: "A big red button on a dark control desk, under a safety cover, with DO NOT PRESS engraved under it. They lift the cover and press it anyway. Each press changes what the plate says, in your words, until the lamps turn red and the last press puts the lights out. In the dark you say what you really meant. Then they read your letter, with your photos.",
    es: "Un gran botón rojo en una consola a oscuras, bajo una tapa de seguridad, con NO PULSAR grabado debajo. Levantan la tapa y lo pulsan igualmente. Cada pulsación cambia lo que dice la placa, con tus palabras, hasta que las luces se ponen rojas y la última pulsación lo apaga todo. A oscuras dices lo que querías decir de verdad. Después leen tu carta, con tus fotos.",
  },
  occasions: ["birthday", "just-because", "anniversary"],
  styles: ["playful", "cinematic"],
  tier: "premium",
  features: { music: true, video: false, countdown: true, surprise: true, captions: true, photos: { min: 0, max: 6 } },
  thumbnail: { poster: "/templates/do-not-press/poster.jpg", webm: "/templates/do-not-press/preview.webm" },
  defaultAccent: "#D12F45",
  heavy: false,
  sortOrder: 23,
};
