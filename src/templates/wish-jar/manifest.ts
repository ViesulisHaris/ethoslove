import type { TemplateManifest } from "../types";

/**
 * A group card (docs/GROUP.md): each person the sender invites writes a note, and each note is a small
 * rolled slip in a glass jar. It needs at least three, so it is sold only as the group product, and it
 * is held out of the gallery's lists until group cards are switched on (CELEBRATE_GIFTS_LIVE in ../held).
 */
export const manifest: TemplateManifest = {
  slug: "wish-jar",
  name: { en: "The Wish Jar", es: "El tarro de deseos" },
  tagline: {
    en: "A glass jar of rolled notes, one from each person. Pull one out and it unrolls.",
    es: "Un tarro de cristal con notas enrolladas, una de cada persona. Saca una y se desenrolla.",
  },
  description: {
    en: "A glass jar stands on a table by a window at night, with a candle beside it. Inside are small rolled notes, one from each person you invited. They pull a roll out and it unrolls in front of them: the note, a photo if one was added, and the name in handwriting. Your own letter waits beside the jar.",
    es: "Un tarro de cristal sobre una mesa, junto a una ventana de noche, con una vela al lado. Dentro hay notas pequeñas enrolladas, una de cada persona invitada. Quien lo recibe saca un rollo y se desenrolla ante sus ojos: la nota, una foto si la añadieron y el nombre escrito a mano. Tu carta espera junto al tarro.",
  },
  occasions: ["birthday", "mothers-day", "fathers-day", "just-because"],
  styles: ["cinematic"],
  tier: "premium",
  features: {
    music: true,
    video: false,
    countdown: true,
    surprise: true,
    captions: true,
    photos: { min: 0, max: 6 },
    // One roll a person. The art has a jar for every count from 1 to 25.
    group: { min: 3, max: 25, noteMax: 180, photos: true },
  },
  thumbnail: { poster: "/templates/wish-jar/poster.jpg", webm: "/templates/wish-jar/preview.webm" },
  defaultAccent: "#C98A3C",
  heavy: false,
  sortOrder: 9,
};
