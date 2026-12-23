import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "fireflies",
  name: { en: "Fireflies", es: "Luciérnagas" },
  tagline: { en: "Catch six fireflies in a jar. Let them go, and they write a name.", es: "Atrapa seis luciérnagas en un tarro. Suéltalas y escribirán un nombre." },
  description: {
    en: "A meadow just after sunset, and a jar on a tree stump. They take off the lid and catch the fireflies one by one. Each brings a line from you, and with each the jar glows a little brighter. When all six are in, they let them go again: the fireflies rise into the evening and write their name across the sky. Your letter hangs from the jar.",
    es: "Un prado justo después de ponerse el sol y un tarro sobre un tocón. Le quita la tapa y atrapa las luciérnagas de una en una. Cada una trae una frase tuya, y con cada una el tarro brilla un poco más. Cuando están las seis, las deja ir: suben en la noche y escriben su nombre en el cielo. Tu carta cuelga del tarro.",
  },
  occasions: ["just-because", "anniversary", "long-distance", "valentines", "birthday"],
  styles: ["romantic", "cinematic"],
  tier: "premium",
  features: { music: true, video: false, countdown: true, surprise: true, captions: true, photos: { min: 0, max: 8 } },
  thumbnail: { poster: "/templates/fireflies/poster.jpg", webm: "/templates/fireflies/preview.webm" },
  defaultAccent: "#8A6A1F",
  heavy: false,
  sortOrder: 12,
};
