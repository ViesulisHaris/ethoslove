import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { HeartPopupFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "heart-popup",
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

export const demoData: Record<"en" | "es", GiftData<HeartPopupFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Hannah",
    senderName: "Sam",
    title: "Open me",
    message:
      "You keep every card I give you in the drawer by the bed. This one won't fit in the drawer, so it lives on your phone.\n\nSix years, two flats and one very loud dog. **You still make my day better just by walking in.**\n\nSaturday: breakfast at Rosie's, then the long walk by the river. I'll carry the coffees.",
    photos: demoPhotos(["p1", "p4", "p7"], { p1: "Rosie's, our table", p4: "the day Biscuit chose us", p7: "the bikes, last July" }),
    fields: { line: "you make my heart pop" },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Marta",
    senderName: "Javi",
    title: "Ábrela",
    message:
      "Guardas todas mis tarjetas en una caja de zapatos debajo de la cama. Esta no cabe, así que vive en tu móvil.\n\nCuatro años, un piso con terraza y demasiadas plantas. **Sigues siendo lo mejor de mi semana.**\n\nEl domingo: churros en la plaza y luego al cine de verano, aunque ya no sea verano. Invito yo.",
    photos: demoPhotos(["p1", "p2", "p8"], { p1: "nuestro café de siempre", p2: "Cádiz, perdidos a propósito", p8: "tus notitas, las guardo todas" }),
    fields: { line: "contigo se me sale el corazón" },
  },
};
