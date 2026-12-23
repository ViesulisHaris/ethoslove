import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "build-a-snowman",
  name: { en: "Build a Snowman", es: "Haz un muñeco de nieve" },
  tagline: { en: "They roll the snow, stack him up and put his hat on. The sign is yours.", es: "Hace rodar la nieve, lo monta y le pone el sombrero. El cartel es tuyo." },
  description: {
    en: "A front yard at night, with fresh snow and the lights on. They push a small snowball about with a finger until it is big, then a second and a third, and stack them. Coal, a carrot, a scarf, two branches and a top hat lie ready in the snow. Then your sign goes up beside him, and your letter arrives as postcards.",
    es: "Un jardín de noche, con nieve recién caída y las luces encendidas. Empuja una bolita de nieve con el dedo hasta que crece, luego otra y otra más, y las apila. En la nieve esperan el carbón, una zanahoria, una bufanda, dos ramas y un sombrero. Al terminar aparece tu cartel, y tu carta llega en postales.",
  },
  occasions: ["christmas", "just-because"],
  styles: ["playful", "cinematic"],
  tier: "premium",
  features: { music: true, video: false, countdown: true, surprise: true, captions: true, photos: { min: 0, max: 8 } },
  thumbnail: { poster: "/templates/build-a-snowman/poster.jpg", webm: "/templates/build-a-snowman/preview.webm" },
  defaultAccent: "#B3282D",
  heavy: false,
  sortOrder: 12,
};
