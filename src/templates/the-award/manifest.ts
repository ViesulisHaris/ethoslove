import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "the-award",
  name: { en: "The Award", es: "El premio" },
  tagline: { en: "A gold trophy for something very small they did.", es: "Un trofeo de oro por algo muy pequeño que hizo." },
  description: {
    en: "An awards night for one. “And the award goes to…”, a drum roll, and the spotlight comes up on a gold trophy. They go in close and rub the dust off the brass plaque with a finger to read what it is for, in your words. Then they read your speech, with your photos.",
    es: "Una gala de premios para una sola persona. «Y el premio es para…», un redoble, y el foco se enciende sobre un trofeo de oro. Se acerca y frota con el dedo el polvo de la placa de latón para leer por qué se lo dan, con tus palabras. Después lee tu discurso, con tus fotos.",
  },
  occasions: ["birthday", "just-because", "anniversary"],
  styles: ["playful", "cinematic"],
  tier: "premium",
  features: { music: true, video: false, countdown: true, surprise: true, captions: true, photos: { min: 0, max: 6 } },
  thumbnail: { poster: "/templates/the-award/poster.jpg", webm: "/templates/the-award/preview.webm" },
  defaultAccent: "#C9A227",
  heavy: false,
  sortOrder: 22,
};
