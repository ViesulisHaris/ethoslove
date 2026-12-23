import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { CrackerFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "christmas-cracker",
  messageStyle: "fade" as const,
  accentColor: "#A8232B",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  music: { source: "library" as const, url: "/audio/library/waltz-of-the-flowers.mp3", trackId: "waltz-of-the-flowers", title: "Waltz of the Flowers", startAt: 0 },
  video: undefined,
  countdown: undefined,
  surprise: undefined,
};

export const demoData: Record<"en" | "es", GiftData<CrackerFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Freya",
    senderName: "Sam",
    title: "Pull this end",
    message:
      "You always win the cracker. Four Christmases, and I have never once ended up with the bigger half. I have started to think you practice.\n\nThis one was rigged. **You were always going to get the crown.**\n\nWear it while you do the potatoes. I will be the one next to you, without a hat, being told I am peeling them wrong.",
    photos: demoPhotos(["p3", "p1"], { p3: "the year the pudding would not light", p1: "you, not letting go first" }),
    fields: { joke: "What do you call the person who ate the last cookie?", answer: "You. It was you.", paper: "red" },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Lucía",
    senderName: "Marcos",
    title: "Tira de esta punta",
    message:
      "Siempre ganas tú. Cuatro Navidades y ni una sola vez me he quedado con el trozo grande. Empiezo a pensar que entrenas.\n\nEste estaba amañado. **La corona iba a ser tuya de todas formas.**\n\nPóntela mientras pones la mesa. Yo estaré a tu lado, sin gorro, mientras me explicas que los cubiertos van al revés.",
    photos: demoPhotos(["p3", "p1"], { p3: "el año que no hubo manera de encender las velas", p1: "tú, sin soltar primero" }),
    fields: { joke: "¿Cómo se llama quien se comió el último polvorón?", answer: "Tú. Fuiste tú.", paper: "red" },
  },
};
