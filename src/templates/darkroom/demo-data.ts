import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { DarkroomFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "darkroom",
  messageStyle: "fade" as const,
  accentColor: "#B3261E",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  music: { source: "library" as const, url: "/audio/library/first-light.mp3", trackId: "first-light", title: "First Light", startAt: 0 },
  video: undefined,
  countdown: undefined,
  surprise: undefined,
};

export const demoData: Record<"en" | "es", GiftData<DarkroomFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Clara",
    senderName: "Tom",
    title: "Lisbon, the rainy week",
    message:
      "I found the last roll in my coat. The one you said was ruined, because it rained for six days and we never saw the sea.\n\nIt is not ruined. Look at them. **It rained for six days and you are laughing in every single one.**\n\nI would go back tomorrow. We can forget the umbrella again.",
    photos: demoPhotos(["p2", "p1", "p6"], { p2: "the only dry hour", p1: "waiting for it to stop", p6: "not wanting to leave" }),
    fields: { roll: "Lisbon, the rainy week" },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Marina",
    senderName: "Hugo",
    title: "Lisboa, la semana de lluvia",
    message:
      "He encontrado el último carrete en mi abrigo. El que decías que se había estropeado, porque llovió seis días y no llegamos a ver el mar.\n\nNo se ha estropeado. Míralas. **Llovió seis días y en todas te estás riendo.**\n\nYo volvería mañana mismo. Podemos olvidarnos otra vez el paraguas.",
    photos: demoPhotos(["p2", "p1", "p6"], { p2: "la única hora sin lluvia", p1: "esperando a que parara", p6: "sin ganas de volver" }),
    fields: { roll: "Lisboa, la semana de lluvia" },
  },
};
