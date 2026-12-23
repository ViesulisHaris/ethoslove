import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { OrnamentFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "the-ornament",
  messageStyle: "fade" as const,
  accentColor: "#B3202C",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  music: { source: "library" as const, url: "/audio/library/o-christmas-tree.mp3", trackId: "o-christmas-tree", title: "O Christmas Tree", startAt: 0 },
  video: undefined,
  countdown: undefined,
  surprise: undefined,
};

export const demoData: Record<"en" | "es", GiftData<OrnamentFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Emma",
    senderName: "Jack",
    title: "For our tree",
    message:
      "My mom has a box of ornaments with a year on every one. I used to think it was a strange thing to collect.\n\nThis is ours, number one. It was the year of the leaking roof, the road trip with no radio, and you teaching me to make your grandma's soup. **I would hang it on any tree, as long as it is yours too.**\n\nThere is room in the box for a lot more of these.",
    photos: demoPhotos(["p1", "p7", "p5"], { p1: "the café, in March", p7: "July, no radio", p5: "the night the tent held" }),
    fields: { line: "Our first Christmas", year: "2026", look: "red" },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Lucía",
    senderName: "Mateo",
    title: "Para nuestro árbol",
    message:
      "Mi madre guarda una caja de bolas, cada una con su año. De pequeño me parecía una colección rarísima.\n\nEsta es la nuestra, la número uno. El año del piso con goteras, del viaje sin radio y de aprender el caldo de tu abuela. **La colgaría en cualquier árbol, mientras también sea el tuyo.**\n\nEn la caja caben muchas más.",
    photos: demoPhotos(["p1", "p7", "p5"], { p1: "la cafetería, en marzo", p7: "julio, sin radio", p5: "la noche que aguantó la tienda" }),
    fields: { line: "Nuestra primera Navidad", year: "2026", look: "red" },
  },
};
