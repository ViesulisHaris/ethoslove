import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { RoseDomeFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "rose-dome",
  messageStyle: "fade" as const,
  accentColor: "#D12F45",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  music: { source: "library" as const, url: "/audio/library/slow-dance.mp3", trackId: "slow-dance", title: "Slow Dance", startAt: 0 },
  video: undefined,
  countdown: undefined,
  surprise: undefined,
};

export const demoData: Record<"en" | "es", GiftData<RoseDomeFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Grace",
    senderName: "Daniel",
    title: "Light the candle",
    message:
      "Eight years ago you said yes to one drink after the pub quiz, and we closed the place.\n\nSince then: three flats, a balcony full of basil we keep forgetting to water, and a lot of Sunday mornings I would not trade for anything. **I would pick you again tomorrow, and the day after.**\n\nDinner on Friday at the Italian place on Kemble Street. I booked the table by the window.",
    photos: demoPhotos(["p1", "p6", "p7"], { p1: "the night of the pub quiz", p6: "coming home to you", p7: "the coast, last summer" }),
    fields: { line: "eight years, still choosing you" },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Carmen",
    senderName: "Pablo",
    title: "Enciende la vela",
    message:
      "Nos conocimos en la boda de tu prima, en la mesa de los que no conocían a nadie. Acabamos bailando pasodobles con tu abuela.\n\nDesde entonces, dos mudanzas, un gato que no nos hace caso y muchos domingos de vermú en tu barrio. **Contigo todo es más fácil, hasta los lunes.**\n\nEl sábado te recojo a las nueve. No preguntes dónde vamos, ponte los zapatos cómodos.",
    photos: demoPhotos(["p2", "p5", "p8"], { p2: "Lisboa, perdidos a propósito", p5: "aquella noche sin cobertura", p8: "tus notas, las guardo todas" }),
    fields: { line: "cada día, otra vez tú" },
  },
};
