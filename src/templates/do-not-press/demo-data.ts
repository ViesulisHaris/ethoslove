import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { DoNotPressFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "do-not-press",
  messageStyle: "fade" as const,
  accentColor: "#D12F45",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  music: { source: "library" as const, url: "/audio/library/home.mp3", trackId: "home", title: "Home", startAt: 0 },
  video: undefined,
  countdown: undefined,
  surprise: undefined,
};

export const demoData: Record<"en" | "es", GiftData<DoNotPressFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Emma",
    senderName: "Sam",
    title: "Do not press",
    message:
      "I knew you would press it. You also open the oven to check, read the last page first and touch the wet paint. It is my favourite thing about you and it has cost us two cakes.\n\nHappy anniversary. **Do not press anything else today.**",
    photos: demoPhotos(["p1", "p3", "p7"], { p1: "the first coffee, you stole my sugar", p3: "cake number one, before you checked it", p7: "July, nobody pressed anything" }),
    fields: {
      warnings: ["I SAID DO NOT PRESS", "EMMA.", "YOU NEVER LISTEN", "LAST WARNING"],
      tape: "(I mean it, Emma)",
      final: "Fine. I love you. That was the whole thing.",
    },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Carla",
    senderName: "Nico",
    title: "No pulsar",
    message:
      "Sabía que lo ibas a pulsar. También abres el horno para mirar, lees la última página primero y tocas la pintura fresca. Es lo que más me gusta de ti y nos ha costado dos bizcochos.\n\nFeliz aniversario. **No pulses nada más hoy.**",
    photos: demoPhotos(["p2", "p3", "p5"], { p2: "Lisboa, perdidos a propósito", p3: "el primer bizcocho, antes de que abrieras el horno", p5: "sin cobertura, sin botones" }),
    fields: {
      warnings: ["HE DICHO QUE NO PULSES", "CARLA.", "NUNCA ME HACES CASO", "ÚLTIMO AVISO"],
      tape: "(va en serio, Carla)",
      final: "Vale. Te quiero. Era solo eso.",
    },
  },
};
