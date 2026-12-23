import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "box-of-chocolates",
  name: { en: "Box of Chocolates", es: "Caja de bombones" },
  tagline: { en: "Six chocolates in a red heart. Each one has something you love about them.", es: "Seis bombones en un corazón rojo. En cada uno, algo que te encanta de esa persona." },
  description: {
    en: "A red heart-shaped box lies on a table by candlelight, their name in gold on the lid. They lift it off and find six chocolates, no two the same. Each one they pick up comes with a line from you, and then they take a bite and see what is inside. When only the paper cups are left, there is the little leaflet beside the box: that is your letter.",
    es: "Una caja roja en forma de corazón espera en la mesa, a la luz de las velas, con su nombre en dorado. Levanta la tapa y encuentra seis bombones, todos distintos. Cada uno que coge trae una frase tuya, y luego le da un mordisco y ve de qué está relleno. Cuando solo quedan los papelitos, está el folleto de al lado: esa es tu carta.",
  },
  occasions: ["valentines", "anniversary", "just-because", "birthday"],
  styles: ["romantic", "cinematic"],
  tier: "premium",
  features: { music: true, video: false, countdown: true, surprise: true, captions: true, photos: { min: 0, max: 8 } },
  thumbnail: { poster: "/templates/box-of-chocolates/poster.jpg", webm: "/templates/box-of-chocolates/preview.webm" },
  defaultAccent: "#A11F2B",
  heavy: false,
  sortOrder: 12,
};
