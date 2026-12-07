import type { TemplateManifest } from "../types";

/**
 * A group card (docs/GROUP.md): each person the sender invites writes a note, and each note is a page
 * of a book everyone signed. It needs at least three, so it is sold only as the group product, and it
 * is held out of the gallery's lists until group cards are switched on (CELEBRATE_GIFTS_LIVE in ../held).
 */
export const manifest: TemplateManifest = {
  slug: "signed-book",
  name: { en: "The Signed Book", es: "El libro de firmas" },
  tagline: {
    en: "A book everyone signed, a page for each person. Turn the pages by candlelight.",
    es: "Un libro firmado por todos, una página por persona. Se hojea junto a una vela.",
  },
  description: {
    en: "A book lies open on a table by a window at night, a candle burning behind it. Your title is on the first page. They turn the pages by hand, and each page is one person’s: a photo taped in if they added one, their note in handwriting and their name under it. After the last page comes your own letter.",
    es: "Un libro abierto sobre una mesa, junto a una ventana de noche, con una vela encendida detrás. Tu título está en la primera página. Las páginas se pasan con la mano, y cada una es de una persona: una foto pegada con cinta si la añadió, su nota escrita a mano y su nombre debajo. Tras la última página llega tu carta.",
  },
  occasions: ["wedding", "graduation", "anniversary", "just-because"],
  styles: ["cinematic", "minimal"],
  tier: "premium",
  features: {
    music: true,
    video: false,
    countdown: true,
    surprise: true,
    captions: true,
    photos: { min: 0, max: 6 },
    // One page a person.
    group: { min: 3, max: 25, noteMax: 220, photos: true },
  },
  thumbnail: { poster: "/templates/signed-book/poster.jpg", webm: "/templates/signed-book/preview.webm" },
  defaultAccent: "#8C3B2E",
  heavy: false,
  sortOrder: 9,
};
