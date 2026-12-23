import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { FireflyFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "fireflies",
  messageStyle: "fade" as const,
  accentColor: "#8A6A1F",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  music: { source: "library" as const, url: "/audio/library/quiet-hours.mp3", trackId: "quiet-hours", title: "Quiet Hours", startAt: 0 },
  video: undefined,
  countdown: undefined,
  surprise: undefined,
};

export const demoData: Record<"en" | "es", GiftData<FireflyFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Maya",
    senderName: "Theo",
    title: "The field behind your parents' house",
    message:
      "You told me that when you were seven you kept a jar of them by your bed, and cried in the morning because the light had gone out.\n\nSo I looked it up. **They only shine to find each other.** That is the whole reason.\n\nI thought you should know that, now that you have been found.",
    photos: demoPhotos(["p5", "p1"], { p5: "the night none of us slept", p1: "the morning after" }),
    fields: {
      lines: ["the night the car broke down and we were glad", "you, barefoot, carrying both our shoes", "every time you said five more minutes", "your hand finding mine in the dark", "the song you hum when you are happy", "tonight, wherever you are reading this"],
    },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Vera",
    senderName: "Bruno",
    title: "El campo de detrás de casa de tus padres",
    message:
      "Me contaste que con siete años tenías un tarro lleno al lado de la cama, y que por la mañana llorabas porque se había apagado la luz.\n\nAsí que lo he buscado. **Solo brillan para encontrarse.** No hay otra razón.\n\nPensé que tenías que saberlo, ahora que te han encontrado.",
    photos: demoPhotos(["p5", "p1"], { p5: "la noche que no durmió nadie", p1: "la mañana siguiente" }),
    fields: {
      lines: ["la noche que se paró el coche y nos alegramos", "tú, descalza, con los zapatos de los dos", "cada vez que dijiste cinco minutos más", "tu mano buscando la mía a oscuras", "la canción que tarareas cuando eres feliz", "esta noche, leas esto donde lo leas"],
    },
  },
};
