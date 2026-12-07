import type { GiftContribution, GiftData } from "@/lib/gift/schema";
import { DEMO_PHOTOS, demoPhotos } from "../_shared/demo-photos";
import type { CandleEachFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "candle-each",
  messageStyle: "fade" as const,
  accentColor: "#E39A3B",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  cover: "classic" as const,
  music: { source: "library" as const, url: "/audio/library/golden-hour.mp3", trackId: "golden-hour", title: "Golden Hour", startAt: 0 },
  video: undefined,
  countdown: undefined,
  fields: { line: "" },
};

const photo = (id: "p3" | "p4" | "p7") => ({ url: DEMO_PHOTOS[id].url, width: DEMO_PHOTOS[id].width, height: DEMO_PHOTOS[id].height });

/**
 * A thirtieth birthday and nine candles: one wish each for the year ahead. Between them the wishes hold
 * what a cake usually does: a very short one, three photos, a name signed for two people, and one that
 * runs to the template's 120. No name here is longer than the card shows whole: a name of the full 24
 * characters is the test cases' (`notes-<n>-long`, _shared/e2e/edge-cases.ts).
 */
const en: GiftContribution[] = [
  { key: "candle00a1", name: "Mika", note: "A year with no flat-pack furniture in it. You know why." },
  { key: "candle00a2", name: "Dad", note: "May the car finally pass inspection. And call your mother on Sundays." },
  { key: "candle00a3", name: "Lena", note: "More mornings like the one by the sea. Fewer 6 a.m. flights. I’ll drive next time.", photo: photo("p7") },
  { key: "candle00a4", name: "Oskar", note: "That you finally beat me at chess. I wish it only a little." },
  { key: "candle00a5", name: "Mom", note: "Thirty years ago today you arrived two weeks late. You have been on time twice since. Still worth the wait.", photo: photo("p3") },
  { key: "candle00a6", name: "Tess & Rob", note: "One more trip with all of us before somebody has a baby." },
  { key: "candle00a7", name: "Coach", note: "Knees that last. Sunday league needs you till forty." },
  { key: "candle00a8", name: "Ines", note: "That you say yes to the job. You know which one." },
  { key: "candle00a9", name: "Benji", note: "A dog. This is the year. I have already named him.", photo: photo("p4") },
];

const es: GiftContribution[] = [
  { key: "candle00a1", name: "Mika", note: "Un año sin montar un solo mueble. Tú sabes por qué." },
  { key: "candle00a2", name: "Papá", note: "Que el coche pase la ITV a la primera. Y llama a tu madre los domingos." },
  { key: "candle00a3", name: "Lena", note: "Más mañanas como la del mar. Menos vuelos a las seis. La próxima vez conduzco yo.", photo: photo("p7") },
  { key: "candle00a4", name: "Óscar", note: "Que por fin me ganes al ajedrez. Lo deseo, pero poco." },
  { key: "candle00a5", name: "Mamá", note: "Hoy hace treinta años llegaste con dos semanas de retraso. Desde entonces, puntual dos veces. Mereció la espera.", photo: photo("p3") },
  { key: "candle00a6", name: "Tere y Rober", note: "Un viaje más todos juntos antes de que alguien tenga un bebé." },
  { key: "candle00a7", name: "El míster", note: "Rodillas que aguanten. El equipo te necesita hasta los cuarenta." },
  { key: "candle00a8", name: "Inés", note: "Que digas que sí al trabajo. Ya sabes cuál." },
  { key: "candle00a9", name: "Benja", note: "Un perro. Este es el año. Ya le he puesto nombre.", photo: photo("p4") },
];

export const demoData: Record<"en" | "es", GiftData<CandleEachFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Jonas",
    senderName: "Priya",
    title: "Thirty, Jonas",
    message:
      "I asked everyone for one wish for your next year, short enough to fit on a candle. Nobody listened to the short part.\n\n**Light them all before you blow.** Rules are rules.\n\n*Happy birthday, old man.*",
    photos: demoPhotos(["p5", "p2"], {
      p5: "the night nobody slept, and you said it was the best one",
      p2: "the wrong turn you still say was on purpose",
    }),
    surprise: { text: "Saturday, eight o’clock, the place with the bad chairs. Everyone on this cake is coming.", reveal: "tap" as const },
    contributions: en,
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Jonás",
    senderName: "Paula",
    title: "Treinta, Jonás",
    message:
      "Le pedí a cada uno un deseo para tu próximo año, tan corto que cupiera en una vela. Lo de corto no lo escuchó nadie.\n\n**Enciéndelas todas antes de soplar.** Las normas son las normas.\n\n*Feliz cumpleaños, abuelo.*",
    photos: demoPhotos(["p5", "p2"], {
      p5: "la noche que no durmió nadie, y dijiste que fue la mejor",
      p2: "la calle equivocada que todavía dices que fue a propósito",
    }),
    surprise: { text: "El sábado a las ocho, en el sitio de las sillas malas. Viene toda la gente de esta tarta.", reveal: "tap" as const },
    contributions: es,
  },
};
