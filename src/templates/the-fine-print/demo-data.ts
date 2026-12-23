import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { FinePrintFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "the-fine-print",
  messageStyle: "fade" as const,
  accentColor: "#B0212F",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  music: { source: "library" as const, url: "/audio/library/paper-boats.mp3", trackId: "paper-boats", title: "Paper Boats", startAt: 0 },
  video: undefined,
  countdown: undefined,
  surprise: undefined,
};

export const demoData: Record<"en" | "es", GiftData<FinePrintFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Emma",
    senderName: "Jake",
    title: "Your coupons",
    message:
      "I looked for a present for three weeks and then remembered that you own everything already and mostly want me to do the dishes.\n\nSo here is a book of promises, each one legally airtight. Redeem every one. **I will complain during all of them and mean none of it.**\n\nHappy birthday.",
    photos: demoPhotos(["p1", "p4"], { p1: "exhibit A", p4: "our witness" }),
    fields: {
      coupons: ["One back rub", "Control of the remote", "Breakfast in bed", "One argument, won"],
      smallPrint: [
        "Valid for ninety seconds. Sighing voids this coupon. Jake's decision is final.",
        "For one evening. Excludes finals, premieres and anything Jake was already watching.",
        "Toast counts as breakfast. Crumbs are the holder's responsibility.",
        "Cannot be used on arguments Jake was about to win anyway. So, none of them.",
      ],
      final: "No expiry date. I checked with management.",
    },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Lucía",
    senderName: "Dani",
    title: "Tus vales",
    message:
      "Busqué un regalo durante tres semanas y luego me acordé de que ya lo tienes todo y de que lo que quieres es que yo friegue los platos.\n\nAsí que aquí va un talonario de promesas, cada una blindada legalmente. Canjéalos todos. **Me quejaré durante cada uno y no lo diré en serio ni una vez.**\n\nFeliz cumpleaños.",
    photos: demoPhotos(["p1", "p4"], { p1: "prueba A", p4: "nuestro testigo" }),
    fields: {
      coupons: ["Un masaje de espalda", "El mando de la tele", "Desayuno en la cama", "Una discusión ganada"],
      smallPrint: [
        "Válido durante noventa segundos. Suspirar anula este vale. La decisión de Dani es inapelable.",
        "Durante una tarde. No incluye finales, estrenos ni nada que Dani ya estuviera viendo.",
        "Las tostadas cuentan como desayuno. Las migas corren a cargo de quien lo canjea.",
        "No sirve para discusiones que Dani fuera a ganar de todos modos. O sea, ninguna.",
      ],
      final: "Sin fecha de caducidad. Lo he consultado con dirección.",
    },
  },
};
