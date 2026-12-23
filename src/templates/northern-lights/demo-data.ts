import type { GiftData } from "@/lib/gift/schema";
import { demoPhotos } from "../_shared/demo-photos";
import type { LightsFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "northern-lights",
  messageStyle: "fade" as const,
  accentColor: "#1F7A5C",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  music: { source: "library" as const, url: "/audio/library/under-the-stars.mp3", trackId: "under-the-stars", title: "Under the Stars", startAt: 0 },
  video: undefined,
  countdown: undefined,
  surprise: undefined,
};

export const demoData: Record<"en" | "es", GiftData<LightsFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Nora",
    senderName: "Elias",
    title: "For a cold night",
    message:
      "We set four alarms in Tromsø and saw clouds every single time. You stood on that lake at two in the morning in my socks and said it was still worth it.\n\nI think about that more than I would have thought about the lights. **You were the best thing in that sky's whole week.**\n\nWe are going back in February. I have booked the cabin with the bad heater. Bring the socks.",
    photos: demoPhotos(["p5", "p6"], { p5: "the one clear night, and it was in June", p6: "the night train north" }),
    fields: { line: "one day we see them for real", lights: "green" },
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Alba",
    senderName: "Hugo",
    title: "Para una noche de frío",
    message:
      "En Tromsø pusimos cuatro despertadores y las cuatro veces vimos nubes. Tú estabas en aquel lago a las dos de la mañana, con mis calcetines, diciendo que había valido la pena.\n\nPienso en eso más de lo que habría pensado en las luces. **Fuiste lo mejor que vio ese cielo en toda la semana.**\n\nVolvemos en febrero. He reservado la cabaña de la estufa mala. Trae los calcetines.",
    photos: demoPhotos(["p5", "p6"], { p5: "la única noche despejada, y era junio", p6: "el tren nocturno hacia el norte" }),
    fields: { line: "un día las vemos de verdad", lights: "green" },
  },
};
