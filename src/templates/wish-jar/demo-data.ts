import type { GiftContribution, GiftData } from "@/lib/gift/schema";
import { DEMO_PHOTOS, demoPhotos } from "../_shared/demo-photos";
import type { WishJarFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "wish-jar",
  messageStyle: "fade" as const,
  accentColor: "#C98A3C",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  cover: "classic" as const,
  music: { source: "library" as const, url: "/audio/library/fireside.mp3", trackId: "fireside", title: "Fireside", startAt: 0 },
  video: undefined,
  countdown: undefined,
  fields: {},
};

const photo = (id: "p4" | "p5") => ({ url: DEMO_PHOTOS[id].url, width: DEMO_PHOTOS[id].width, height: DEMO_PHOTOS[id].height });

/**
 * An eightieth birthday with no party, and eight people with a roll each. Between them the notes hold
 * what a jar usually does: a one-liner from a child, two photos, a name signed for a whole household,
 * and one note that runs to the template's 180. No name here is longer than the slip shows whole: a
 * name of the full 24 characters is the test cases' (`notes-<n>-long`, _shared/e2e/edge-cases.ts).
 */
const en: GiftContribution[] = [
  { key: "wishjar0a1", name: "Martin", note: "You taught me to drive in the church parking lot and never once grabbed the wheel. I only found out last year how scared you were." },
  { key: "wishjar0a2", name: "Priya", note: "Your lemon cake recipe says “butter, enough”. I have tried eleven times. Please write down what enough is." },
  { key: "wishjar0a3", name: "Leo, 7", note: "You are the best at cards. Even when you cheat." },
  { key: "wishjar0a4", name: "Jo", note: "The summer of the tent in your garden. You brought us cocoa at midnight and pretended not to hear us laughing.", photo: photo("p5") },
  { key: "wishjar0a5", name: "Aunt Carol", note: "Sixty years of you being right about the weather. Take a coat, you said. I took the coat." },
  { key: "wishjar0a6", name: "Sam", note: "I called you from every bad apartment I lived in, and you always picked up on the second ring. I never said what was wrong. You never asked. You just told me what you were cooking." },
  { key: "wishjar0a7", name: "Tom & Bea", note: "Biscuit sleeps on the blanket you knitted. He has eaten one corner. He says sorry.", photo: photo("p4") },
  { key: "wishjar0a8", name: "The Hendersons", note: "Next door since 1987. The fence is yours, the roses are ours, and we stopped arguing about it in 1994." },
];

const es: GiftContribution[] = [
  { key: "wishjar0a1", name: "Martín", note: "Me enseñaste a conducir en el aparcamiento de la iglesia y no tocaste el volante ni una vez. Hasta el año pasado no supe el miedo que pasabas." },
  { key: "wishjar0a2", name: "Paula", note: "Tu receta del bizcocho de limón dice «mantequilla, la que pida». Lo he intentado once veces. Apunta cuánta pide, por favor." },
  { key: "wishjar0a3", name: "Leo, 7 años", note: "Eres la mejor jugando a las cartas. Hasta cuando haces trampas." },
  { key: "wishjar0a4", name: "Jimena", note: "El verano de la tienda en tu jardín. Nos traías cacao a medianoche y hacías como que no nos oías reír.", photo: photo("p5") },
  { key: "wishjar0a5", name: "Tía Carmen", note: "Sesenta años acertando con el tiempo. Llévate una rebeca, decías. Me llevé la rebeca." },
  { key: "wishjar0a6", name: "Samuel", note: "Te llamé desde todos los pisos malos en los que viví y siempre cogías al segundo tono. Nunca dije qué pasaba. Nunca preguntaste. Me contabas qué estabas cocinando." },
  { key: "wishjar0a7", name: "Tomás y Bea", note: "Galleta duerme en la manta que tejiste. Se ha comido una esquina. Dice que lo siente.", photo: photo("p4") },
  { key: "wishjar0a8", name: "Los Herrero", note: "Vecinos desde 1987. La valla es tuya, los rosales son nuestros, y dejamos de discutirlo en 1994." },
];

export const demoData: Record<"en" | "es", GiftData<WishJarFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Rose",
    senderName: "Ellie",
    title: "Eighty, Nana",
    message:
      "You said no party and no presents. So there isn’t one of either.\n\nThere is a jar. **Everyone you ever fed is in it**, more or less, with one note each. Take them out in any order. One a day if you can make them last, though none of us thinks you can.\n\n*Happy eightieth. The cake is coming anyway.*",
    photos: demoPhotos(["p3", "p8"], {
      p3: "your seventy-ninth, when the candles set off the alarm",
      p8: "your handwriting, inside every book you ever lent me",
    }),
    surprise: { text: "Sunday lunch is at yours and we are bringing all of it. You are not allowed in the kitchen.", reveal: "tap" as const },
    contributions: en,
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Rosa",
    senderName: "Elena",
    title: "Ochenta, abuela",
    message:
      "Dijiste que ni fiesta ni regalos. Pues no hay ni una cosa ni la otra.\n\nHay un tarro. **Dentro está toda la gente a la que has dado de comer**, más o menos, con una nota cada uno. Sácalas en el orden que quieras. Una al día, si consigues que te duren, aunque ninguno lo creemos.\n\n*Felices ochenta. La tarta va a llegar igual.*",
    photos: demoPhotos(["p3", "p8"], {
      p3: "tus setenta y nueve, cuando las velas hicieron saltar la alarma",
      p8: "tu letra, dentro de cada libro que me prestaste",
    }),
    surprise: { text: "El domingo comemos en tu casa y lo llevamos todo nosotros. Tienes prohibido entrar en la cocina.", reveal: "tap" as const },
    contributions: es,
  },
};
