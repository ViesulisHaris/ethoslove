import type { TemplateManifest } from "../types";

export const manifest: TemplateManifest = {
  slug: "darkroom",
  name: { en: "Darkroom", es: "Cuarto oscuro" },
  tagline: { en: "Your photos, developed by hand under a red light.", es: "Vuestras fotos, reveladas a mano bajo una luz roja." },
  description: {
    en: "A red lamp, a tray and a blank sheet of paper. They rock the tray, and slowly a photo of the two of you comes up. They hang it on the line, then the next one. When every photo is up, they pull the cord, and all of them are there in color. Your letter is written on the back of a print.",
    es: "Una lámpara roja, una cubeta de revelador y una hoja en blanco. Mece la cubeta y, poco a poco, sale del blanco una foto de los dos. La saca, la cuelga en la cuerda y va a por la siguiente. Cuando están todas colgadas, tira del cordón: se enciende la luz y ahí están, todas a color. Tu carta está escrita en el dorso de una copia.",
  },
  occasions: ["anniversary", "valentines", "long-distance", "birthday", "just-because"],
  styles: ["cinematic", "romantic", "retro"],
  tier: "premium",
  features: { music: true, video: false, countdown: true, surprise: true, captions: true, photos: { min: 1, max: 6 } },
  thumbnail: { poster: "/templates/darkroom/poster.jpg", webm: "/templates/darkroom/preview.webm" },
  defaultAccent: "#B3261E",
  heavy: false,
  sortOrder: 12,
};
