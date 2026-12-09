import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { AnnouncementFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "the-announcement",
  messageStyle: "fade" as const,
  accentColor: "#D12F45",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  music: { source: "library" as const, url: "/audio/library/under-the-stars.mp3", trackId: "under-the-stars", title: "Under the Stars", startAt: 0 },
  video: undefined,
  countdown: undefined,
  surprise: undefined,
};

export const demoData: Record<"en" | "es", GiftData<AnnouncementFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Emma",
    senderName: "Jake",
    title: "An announcement",
    message:
      "Okay, now the real one. Three years in and you still laugh at my worst jokes, which is the only reason I keep making them. Thank you for putting up with the puns, the voice notes at 1 a.m. and the way I load the dishwasher. Happy birthday. Dinner is on me tonight. The finger was free.",
    photos: demoPhotos(["p1", "p3", "p7"], { p1: "the first coffee, the first bad joke", p3: "you, pretending to be surprised", p7: "July, before the dishwasher argument" }),
    fields: {
      buildup: ["Emma,", "there is something I have to tell you.", "I have carried it for three years.", "I can't keep it in any longer."],
      punchline: "That is all.",
      kicker: "(kidding. happy birthday, I love you.)",
    },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Lucía",
    senderName: "Dani",
    title: "Un anuncio",
    message:
      "Vale, ahora la de verdad. Tres años y te sigues riendo de mis peores chistes, que es la única razón por la que los sigo haciendo. Gracias por aguantar los juegos de palabras, los audios a la una de la mañana y mi forma de poner el lavavajillas. Feliz cumpleaños. Esta noche invito yo. El dedo era gratis.",
    photos: demoPhotos(["p2", "p3", "p5"], { p2: "Lisboa, perdidos a propósito", p3: "tú, haciéndote la sorprendida", p5: "sin cobertura y sin chistes" }),
    fields: {
      buildup: ["Lucía,", "tengo que decirte una cosa.", "Llevo tres años guardándomela.", "Ya no puedo callármela más."],
      punchline: "Eso es todo.",
      kicker: "(es broma. feliz cumple, te quiero.)",
    },
  },
};
