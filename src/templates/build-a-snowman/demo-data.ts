import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { SnowmanFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "build-a-snowman",
  messageStyle: "fade" as const,
  accentColor: "#B3282D",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  music: { source: "library" as const, url: "/audio/library/simple-gifts.mp3", trackId: "simple-gifts", title: "Simple Gifts", startAt: 0 },
  video: undefined,
  countdown: undefined,
  surprise: undefined,
};

export const demoData: Record<"en" | "es", GiftData<SnowmanFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Maisie",
    senderName: "Ben",
    title: "It finally snowed",
    message:
      "It has not snowed here in three years and I got tired of waiting. So here is a yard, and a hat, and all the snow you want.\n\nYou told me once that your dad built one with you every winter, and that he always gave it his own scarf. **I would like to be the scarf person now.**\n\nWhen it snows for real, wake me up. I do not care what time it is.",
    photos: demoPhotos(["p1", "p4"], { p1: "warming your hands, not mine", p4: "supervising" }),
    fields: { sign: "do not melt him" },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Carla",
    senderName: "Iván",
    title: "Por fin ha nevado",
    message:
      "Aquí no nieva desde hace tres años y me he cansado de esperar. Así que toma: un jardín, un sombrero y toda la nieve que quieras.\n\nUna vez me contaste que tu padre hacía uno contigo cada invierno y que siempre le ponía su propia bufanda. **Ahora quiero ser yo quien ponga la bufanda.**\n\nEl día que nieve de verdad, despiértame. Me da igual la hora que sea.",
    photos: demoPhotos(["p1", "p4"], { p1: "calentando tus manos, no las mías", p4: "supervisando la obra" }),
    fields: { sign: "prohibido derretirlo" },
  },
};
