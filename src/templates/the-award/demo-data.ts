import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { TheAwardFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "the-award",
  messageStyle: "fade" as const,
  accentColor: "#C9A227",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  music: { source: "library" as const, url: "/audio/library/under-the-stars.mp3", trackId: "under-the-stars", title: "Under the Stars", startAt: 0 },
  video: undefined,
  countdown: undefined,
  surprise: undefined,
};

export const demoData: Record<"en" | "es", GiftData<TheAwardFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Jake",
    senderName: "Mia",
    title: "And the award goes to…",
    message:
      "The jury was unanimous. Four winters, one blanket, and every single morning it is somehow on your side.\n\nAlso noted: best pancakes on the east side of the bed, and the only person who can calm me down by being annoying.\n\n**Congratulations. You earned this. Now give it back.**",
    photos: demoPhotos(["p1", "p4", "p7"], { p1: "the night it all began", p4: "the other blanket thief", p7: "the acceptance ride" }),
    fields: { award: "Lifetime Achievement in Stealing the Blanket", intro: "And the award goes to…" },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Álex",
    senderName: "Marta",
    title: "Y el premio es para…",
    message:
      "El jurado lo tuvo claro. Cuatro inviernos, una manta, y cada mañana aparece, no se sabe cómo, en tu lado.\n\nTambién consta: las mejores tortitas de este lado de la cama y la única persona que me calma a base de hacerme rabiar.\n\n**Enhorabuena. Te lo has ganado. Ahora devuélvemela.**",
    photos: demoPhotos(["p2", "p4", "p5"], { p2: "Lisboa, la noche del primer robo", p4: "el otro ladrón de mantas", p5: "aquí también te la llevaste" }),
    fields: { award: "Premio a toda una vida robando la manta", intro: "Y el premio es para…" },
  },
};
