import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "the-last-piece",
  name: { en: "The Last Piece", es: "La última pieza" },
  tagline: { en: "Your photo as a jigsaw. One piece is missing, and you have it.", es: "Vuestra foto hecha puzle. Falta una pieza, y la tienes tú." },
  description: {
    en: "A photo of the two of you lies on a wooden table, cut into a jigsaw. They drag the loose pieces in, and each one clicks into its place. Then there is a hole in the middle, and nothing left to put in it. A little box on the table has your words on it, and the last piece inside. When the picture is whole, they turn it over: your letter is on the back.",
    es: "Una foto de los dos, cortada en un puzle, en una mesa de madera. Arrastra las piezas y cada una encaja en su sitio, hasta que queda un hueco y ninguna pieza más. En la mesa hay una cajita con unas palabras tuyas, y dentro está la última. Con la foto completa, le da la vuelta: tu carta está detrás.",
  },
  occasions: ["anniversary", "valentines", "long-distance", "just-because", "birthday"],
  styles: ["cinematic", "romantic", "playful"],
  tier: "premium",
  features: { music: true, video: false, countdown: true, surprise: true, captions: true, photos: { min: 1, max: 6 } },
  thumbnail: { poster: "/templates/the-last-piece/poster.jpg", webm: "/templates/the-last-piece/preview.webm" },
  defaultAccent: "#9C3B2E",
  heavy: false,
  sortOrder: 12,
};
