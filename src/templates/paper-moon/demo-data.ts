import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { PaperMoonFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "paper-moon",
  messageStyle: "fade" as const,
  accentColor: "#D12F45",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  music: {
    source: "library" as const,
    url: "/audio/library/quiet-hours.mp3",
    trackId: "quiet-hours",
    title: "Quiet Hours",
    startAt: 0,
  },
  video: undefined,
  countdown: undefined,
  surprise: undefined,
};

export const demoData: Record<"en" | "es", GiftData<PaperMoonFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Nora",
    senderName: "Sam",
    title: "Closer",
    message:
      "Four hundred miles is a stupid number. I have done the drive so many times I know which gas station has the good coffee.\n\nYou still call me when the moon is out, just to say it is out. **I look every time.**\n\nThree weeks until I am at your door. Keep Saturday free, and keep the porch light on.",
    photos: demoPhotos(["p1", "p2", "p3"], {
      p1: "your coffee, my sugar, as usual",
      p2: "the street we got lost on",
      p3: "thirty candles. I drove up for it.",
    }),
    fields: { line: "to the moon and back", look: "crimson", figures: "trousers-dress" },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Irene",
    senderName: "Marcos",
    title: "Más cerca",
    message:
      "Entre Bilbao y Sevilla hay casi novecientos kilómetros. Me los sé de memoria, con la parada en el bar de carretera de las tortillas.\n\nTú me mandas una foto de la luna cada vez que sale bonita, aunque no se vea nada. **Yo la miro siempre.**\n\nEl viernes 14 llego en el tren de las siete. Esta vez me quedo diez días.",
    photos: demoPhotos(["p2", "p4", "p5"], {
      p2: "Lisboa, perdidos a propósito",
      p4: "Nube, el día que nos eligió",
      p5: "sin cobertura, solo estrellas",
    }),
    fields: { line: "hasta la luna y de vuelta", look: "crimson", figures: "trousers-dress" },
  },
};
