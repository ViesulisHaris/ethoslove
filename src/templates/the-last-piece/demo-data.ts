import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { LastPieceFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "the-last-piece",
  messageStyle: "fade" as const,
  accentColor: "#9C3B2E",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  music: { source: "library" as const, url: "/audio/library/sunday-slowly.mp3", trackId: "sunday-slowly", title: "Sunday Slowly", startAt: 0 },
  video: undefined,
  countdown: undefined,
  surprise: undefined,
};

export const demoData: Record<"en" | "es", GiftData<LastPieceFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Nora",
    senderName: "Sam",
    title: "The one that was missing",
    message:
      "Every winter you buy a puzzle, and every winter I hide the last piece so that I can be the one to put it in. You have known for years. You let me.\n\nThis time it is yours. **I would rather watch you finish it.**\n\nHappy anniversary. There is a thousand-piece one under the bed.",
    photos: demoPhotos(["p2", "p1"], { p2: "the street we kept getting lost on", p1: "piece number one" }),
    fields: { label: "all right. I had it all along" },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Alba",
    senderName: "Diego",
    title: "La que faltaba",
    message:
      "Todos los inviernos compras un puzle, y todos los inviernos yo escondo la última pieza para ponerla yo. Lo sabes desde hace años. Y me dejas.\n\nEsta vez es tuya. **Prefiero ver cómo lo terminas tú.**\n\nFeliz aniversario. Debajo de la cama hay uno de mil piezas.",
    photos: demoPhotos(["p2", "p1"], { p2: "la calle en la que siempre nos perdíamos", p1: "la pieza número uno" }),
    fields: { label: "vale, la tenía yo" },
  },
};
