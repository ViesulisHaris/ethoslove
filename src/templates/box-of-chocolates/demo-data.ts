import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { ChocolateFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "box-of-chocolates",
  messageStyle: "fade" as const,
  accentColor: "#A11F2B",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  music: { source: "library" as const, url: "/audio/library/slow-dance.mp3", trackId: "slow-dance", title: "Slow Dance", startAt: 0 },
  video: undefined,
  countdown: undefined,
  surprise: undefined,
};

export const demoData: Record<"en" | "es", GiftData<ChocolateFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Hannah",
    senderName: "Leo",
    title: "Take the first one",
    message:
      "You always read the little leaflet first, so that you do not get the coffee one by accident. There is no coffee one. I checked.\n\nI have been collecting these for a while, in the notes on my phone, under a title you would laugh at. **Six is only what would fit in the box.**\n\nSave me the empty cups. You know I like to line them up.",
    photos: demoPhotos(["p1", "p2"], { p1: "the café where you ate mine as well", p2: "Lisbon, three custard tarts in" }),
    fields: {
      lines: ["you hum when you think nobody is listening", "you warm your hands on my back and say sorry after", "you cried at a commercial for bread", "you learned my grandmother's recipe without telling me", "you say goodnight to the plants", "you always give me the bigger half"],
    },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Irene",
    senderName: "Mateo",
    title: "Coge el primero",
    message:
      "Siempre lees antes el folletito, no vaya a tocarte el de café. No hay ninguno de café. Lo he comprobado.\n\nLlevo tiempo apuntando estas cosas en el móvil, en una nota con un título del que te reirías. **Seis es solo lo que cabía en la caja.**\n\nGuárdame los papelitos. Ya sabes que me gusta ponerlos en fila.",
    photos: demoPhotos(["p1", "p2"], { p1: "el café donde también te comiste el mío", p2: "Lisboa, después de tres pasteles de nata" }),
    fields: {
      lines: ["que tarareas cuando crees que nadie te oye", "que te calientas las manos en mi espalda y luego pides perdón", "que lloraste con un anuncio de pan", "que aprendiste la receta de mi abuela sin decirme nada", "que les das las buenas noches a las plantas", "que siempre me das el trozo grande"],
    },
  },
};
