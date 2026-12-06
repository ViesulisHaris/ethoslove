import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { PaperHeartsFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "paper-hearts",
  messageStyle: "fade" as const,
  accentColor: "#D12F45",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  music: { source: "library" as const, url: "/audio/library/quiet-hours.mp3", trackId: "quiet-hours", title: "Quiet Hours", startAt: 0 },
  video: undefined,
  countdown: undefined,
  surprise: undefined,
};

export const demoData: Record<"en" | "es", GiftData<PaperHeartsFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Noor",
    senderName: "Sam",
    title: "Four reasons",
    message:
      "I wrote four reasons on four hearts and had to cross out eleven others to make them fit.\n\nYou still text me when you get home, three years in. You learned my mum’s soup without being asked. **You make the boring parts the good parts.**\n\nSaturday I’m taking you up the hill behind the station. Bring the thick socks. I’ll bring the flask.",
    photos: demoPhotos(["p2", "p6", "p7"], { p2: "lost in Lisbon, on purpose", p6: "the late train home", p7: "the slowest July" }),
    fields: {
      reasons: ["you laugh at my worst jokes", "you warm your feet on me", "you remember everyone’s birthday", "you make a Tuesday feel like a trip"],
      figures: "trousers-dress",
      sky: "blush",
    },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Vera",
    senderName: "Álex",
    title: "Cuatro motivos",
    message:
      "Escribí cuatro motivos en cuatro corazones y tuve que tachar otros once para que cupieran.\n\nMe sigues escribiendo cuando llegas a casa, y ya van tres años. Aprendiste el caldo de mi madre sin que nadie te lo pidiera. **Contigo las partes aburridas son las buenas.**\n\nEl sábado te llevo al monte de detrás de la estación. Trae los calcetines gordos, que yo llevo el termo.",
    photos: demoPhotos(["p2", "p6", "p7"], { p2: "perdidos en Lisboa, a propósito", p6: "el último tren a casa", p7: "el julio más lento" }),
    fields: {
      reasons: ["te ríes de mis chistes malos", "me usas de estufa para los pies", "te sabes el cumple de todo el mundo", "conviertes un martes en un viaje"],
      figures: "trousers-dress",
      sky: "blush",
    },
  },
};
