import type { GiftContribution, GiftData } from "@/lib/gift/schema";
import { DEMO_PHOTOS, demoPhotos } from "../_shared/demo-photos";
import type { SignedBookFields } from "./schema";

const shared = {
  version: 1 as const,
  templateSlug: "signed-book",
  messageStyle: "fade" as const,
  accentColor: "#8C3B2E",
  fontPairing: "editorial" as const,
  showReactionCta: true,
  watermark: false,
  cover: "classic" as const,
  music: { source: "library" as const, url: "/audio/library/quiet-hours.mp3", trackId: "quiet-hours", title: "Quiet Hours", startAt: 0 },
  video: undefined,
  countdown: undefined,
  fields: {},
};

const photo = (id: "p8" | "p7") => ({ url: DEMO_PHOTOS[id].url, width: DEMO_PHOTOS[id].width, height: DEMO_PHOTOS[id].height });

/**
 * A teacher retiring after thirty-one years, and seven pages. Between them the pages hold what a signed
 * book usually does: a short one, two photos, a name signed for a whole family, a colleague among the
 * pupils, and one note that runs to the template's 220. No name here is longer than a page shows whole:
 * a name of the full 24 characters is the test cases' (`notes-<n>-long`, _shared/e2e/edge-cases.ts).
 */
const en: GiftContribution[] = [
  { key: "signed00a1", name: "Marcus, 2009", note: "You kept me in at lunch to finish the essay I said I couldn’t write. I am a journalist now. On a bad day I still hear you: “Then write the next sentence.”" },
  { key: "signed00a2", name: "Aisha, 1998", note: "You lent me a novel and never asked for it back. It has been to four countries with me. It is yours whenever you want it, and I don’t think you do.", photo: photo("p8") },
  { key: "signed00a3", name: "Mr. Lindqvist", note: "Twenty-two years across the corridor. I am keeping your coffee mug. The teachers’ lounge voted and it was unanimous." },
  { key: "signed00a4", name: "Chidi, 2015", note: "I failed the practice exam. You wrote “see me” on it and gave me an hour of your lunch every Thursday until June. I passed the real one by two points. Both were yours, and I never told you until now." },
  { key: "signed00a5", name: "The Petrovs", note: "Three of our children sat in your room. All three still say “Mrs. Okafor says” at dinner. We gave up correcting the tense." },
  { key: "signed00a6", name: "Bea, 2021", note: "You noticed. That’s all. You noticed and you asked, and that was the week things started getting better." },
  { key: "signed00a7", name: "Tomasz, 2003", note: "Room 12, back row, by the radiator. I carved my initials under the desk. Sorry about that. I am a carpenter now, so I can come and fix it.", photo: photo("p7") },
];

const es: GiftContribution[] = [
  { key: "signed00a1", name: "Marcos, 2009", note: "Me dejaste sin recreo para acabar la redacción que yo decía que no sabía escribir. Ahora soy periodista. En los días malos aún te oigo: «Pues escribe la frase siguiente»." },
  { key: "signed00a2", name: "Aisha, 1998", note: "Me prestaste una novela y nunca me la pediste. Ha estado conmigo en cuatro países. Es suya cuando la quiera, y me parece que no la quiere.", photo: photo("p8") },
  { key: "signed00a3", name: "Don Andrés", note: "Veintidós años al otro lado del pasillo. Me quedo con su cafetera. La sala de profesores votó y fue por unanimidad." },
  { key: "signed00a4", name: "Chidi, 2015", note: "Suspendí el simulacro. Usted escribió «ven a verme» y me dio una hora de su recreo cada jueves hasta junio. Aprobé el de verdad por dos décimas. Las dos eran suyas, y no se lo había dicho nunca hasta hoy." },
  { key: "signed00a5", name: "Los Petrov", note: "Tres de nuestros hijos pasaron por su aula. Los tres siguen diciendo «la señora Ortega dice» en la cena. Ya no les corregimos el tiempo verbal." },
  { key: "signed00a6", name: "Bea, 2021", note: "Usted se dio cuenta. Nada más. Se dio cuenta y preguntó, y esa fue la semana en que todo empezó a ir mejor." },
  { key: "signed00a7", name: "Tomás, 2003", note: "Aula 12, última fila, junto al radiador. Grabé mis iniciales debajo del pupitre. Perdón. Ahora soy carpintero, así que puedo ir a arreglarlo.", photo: photo("p7") },
];

export const demoData: Record<"en" | "es", GiftData<SignedBookFields>> = {
  en: {
    ...shared,
    locale: "en",
    recipientName: "Mrs. Okafor",
    senderName: "Dana",
    title: "Thirty-one years of Room 12",
    message:
      "They told us you wanted to leave quietly on the last Friday of the school year. **We found the old class lists instead.**\n\nNot everyone could be reached, and some pages say more than others. Every one of them was written by somebody who still holds a pen the way you made us.\n\n*Thank you for all of it.*",
    photos: demoPhotos(["p6", "p1"], {
      p6: "the 7:42, which you caught for thirty-one years",
      p1: "the café where you graded our essays, and thought we didn’t know",
    }),
    surprise: { text: "The class of 2009 has booked the old gym for the 14th. You are not allowed to bring a red pen.", reveal: "tap" as const },
    contributions: en,
  },
  es: {
    ...shared,
    locale: "es",
    recipientName: "Sra. Ortega",
    senderName: "Diana",
    title: "Treinta y un años del Aula 12",
    message:
      "Nos dijeron que quería irse sin ruido, el último viernes del curso. **Nosotros encontramos las listas de clase.**\n\nNo dimos con todos, y unas páginas dicen más que otras. Cada una la ha escrito alguien que todavía coge el boli como usted nos enseñó.\n\n*Gracias por todo.*",
    photos: demoPhotos(["p6", "p1"], {
      p6: "el tren de las 7:42, que cogió durante treinta y un años",
      p1: "el café donde corregía nuestras redacciones, creyendo que no lo sabíamos",
    }),
    surprise: { text: "La promoción de 2009 ha reservado el salón de actos para el día 14. Prohibido traer boli rojo.", reveal: "tap" as const },
    contributions: es,
  },
};
