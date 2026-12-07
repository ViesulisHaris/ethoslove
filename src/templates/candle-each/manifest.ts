import type { TemplateManifest } from "../types";

/**
 * A group card (docs/GROUP.md): each person the sender invites writes a wish, and each wish is one
 * candle on a birthday cake. It needs at least three, so it is sold only as the group product, and it
 * is held out of the gallery's lists until group cards are switched on (CELEBRATE_GIFTS_LIVE in ../held).
 */
export const manifest: TemplateManifest = {
  slug: "candle-each",
  name: { en: "A Candle Each", es: "Una vela cada uno" },
  tagline: {
    en: "A birthday cake with a candle from each person. Light them one by one, then blow.",
    es: "Una tarta de cumpleaños con una vela de cada persona. Enciéndelas una a una y sopla.",
  },
  description: {
    en: "A frosted cake stands in a dark room, with one thin candle for each person you invited. They touch a candle and it lights, and that person’s wish comes up on a small card with their name and photo. When every candle is lit the cake glows, and they blow them out into their phone, or with a tap. Then they read your letter.",
    es: "Una tarta glaseada en una habitación a oscuras, con una vela fina por cada persona a la que invitaste. Quien cumple años toca una vela y se enciende, y el deseo de esa persona aparece en una tarjeta con su nombre y su foto. Cuando todas están encendidas la tarta entera brilla, y las apaga soplando al móvil, o con un toque. Después lee tu carta.",
  },
  occasions: ["birthday"],
  styles: ["cinematic", "playful"],
  tier: "premium",
  features: {
    music: true,
    video: false,
    countdown: true,
    surprise: true,
    captions: true,
    photos: { min: 0, max: 6 },
    // One candle a person. The art has a cake for every count from 3 to 25.
    group: { min: 3, max: 25, noteMax: 120, photos: true },
  },
  thumbnail: { poster: "/templates/candle-each/poster.jpg", webm: "/templates/candle-each/preview.webm" },
  defaultAccent: "#E39A3B",
  heavy: false,
  sortOrder: 9,
};
