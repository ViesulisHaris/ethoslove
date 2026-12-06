import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { DoodleNoteFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "doodle-note",
  recipientName: "Maya",
  senderName: "Theo",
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

export const demoData: Record<"en" | "es", GiftData<DoodleNoteFields>> = {
  en: {
    ...shared,
    locale: "en",
    title: "Pass it on",
    message:
      "I know we are too old for notes. I wrote one anyway.\n\nYou steal my hoodies, you talk through every film, and you still owe me a rematch at mini golf. **I would not swap any of it.**\n\nFriday, 7 pm, the ramen place with the wobbly table. I will bring the pen so you can tick the box in person.",
    photos: demoPhotos(["p1", "p2", "p5"], { p1: "the mini golf incident", p2: "you, stealing my fries", p5: "my favourite one of us" }),
    fields: { opener: "I like you a lot. Like, a LOT a lot.", question: "will you be my valentine?", yes: "yes", alsoYes: "YES!!", figures: "trousers-dress", paper: "ruled", pen: "blue" },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Lucía",
    senderName: "Dani",
    title: "Pásala",
    message:
      "Ya sé que no tenemos edad para notitas. La he escrito igual.\n\nMe robas las sudaderas, hablas en todas las pelis y aún me debes la revancha al minigolf. **No cambiaría nada.**\n\nViernes a las 8, el sitio de ramen de la mesa coja. Llevo el boli para que marques la casilla en persona.",
    photos: demoPhotos(["p1", "p2", "p5"], { p1: "lo del minigolf", p2: "tú, robándome patatas", p5: "mi favorita de los dos" }),
    fields: { opener: "Me gustas mucho. Pero MUCHO mucho.", question: "¿quieres ser mi san valentín?", yes: "sí", alsoYes: "¡¡SÍ!!", figures: "trousers-dress", paper: "ruled", pen: "blue" },
  },
};
