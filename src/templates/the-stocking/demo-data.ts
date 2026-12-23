import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { StockingFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "the-stocking",
  messageStyle: "fade" as const,
  accentColor: "#A8231F",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  music: { source: "library" as const, url: "/audio/library/merry-christmas.mp3", trackId: "merry-christmas", title: "We Wish You a Merry Christmas", startAt: 0 },
  video: undefined,
  countdown: undefined,
  surprise: undefined,
};

export const demoData: Record<"en" | "es", GiftData<StockingFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Sophie",
    senderName: "Ben",
    title: "Look in your stocking",
    message:
      "You told me nobody has filled a stocking for you since you were eleven. I have thought about that since June.\n\nSo this one is yours, every year. **There will always be an orange in it, and you will always say you don't like oranges.** Then you will eat it at the window in my sweater.\n\nThe real one is behind the couch. You can look now.",
    photos: demoPhotos(["p1", "p4"], { p1: "the café where you told me", p4: "he already ate his" }),
    fields: {
      notes: ["for the drive home, not for before dinner", "you will say you don't like it. you will eat it", "good for one breakfast in bed", "he has your eyebrows", "too small to be a pony. sorry"],
    },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Marta",
    senderName: "Pablo",
    title: "Mira en tu calcetín",
    message:
      "Me contaste que nadie te llenaba un calcetín desde los once años. Llevo desde junio pensando en eso.\n\nAsí que este es tuyo, todos los años. **Siempre llevará una naranja y siempre dirás que no te gustan.** Y luego te la comerás en la ventana con mi jersey puesto.\n\nEl de verdad está detrás del sofá. Ya puedes mirar.",
    photos: demoPhotos(["p1", "p4"], { p1: "la cafetería donde me lo contaste", p4: "él ya se comió el suyo" }),
    fields: {
      notes: ["para el viaje, no para antes de cenar", "dirás que no te gusta. te la comerás", "vale por un desayuno en la cama", "tiene tus cejas", "un poni no cabía. lo intenté"],
    },
  },
};
