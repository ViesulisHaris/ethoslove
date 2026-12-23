import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "the-ornament",
  name: { en: "The Ornament", es: "La bola de Navidad" },
  tagline: { en: "A Christmas ornament with your words in gold and your photos around it.", es: "Una bola de Navidad con tus palabras en dorado y tus fotos alrededor." },
  description: {
    en: "A glass ornament in its box, under a dark tree. They lift it out and hang it on the branch, and the whole tree lights up. It is lettered in gold with your words and both your names, and they can turn it with a finger to find your photos printed around the back. Your letter is on the tag tied to it.",
    es: "Una bola de cristal en su caja, bajo un árbol a oscuras. La saca, la cuelga de la rama y se enciende todo el árbol. Lleva tus palabras en letras doradas y vuestros nombres, y puede girarla con el dedo para encontrar tus fotos por detrás. Tu carta va en la etiqueta que cuelga de ella.",
  },
  occasions: ["christmas", "anniversary", "just-because"],
  styles: ["cinematic", "romantic"],
  tier: "premium",
  features: { music: true, video: false, countdown: true, surprise: true, captions: true, photos: { min: 0, max: 8 } },
  thumbnail: { poster: "/templates/the-ornament/poster.jpg", webm: "/templates/the-ornament/preview.webm" },
  defaultAccent: "#B3202C",
  heavy: false,
  sortOrder: 12,
};
