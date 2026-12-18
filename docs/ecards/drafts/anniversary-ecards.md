# Draft: /gifts/anniversary-ecards (held 2026-12-18, not published)

Panel-reviewed over five rounds (docs/ecards/reviews/anniversary-ecards.json): 7/8/7, 8/9/8, 9/9/8, 9/9/8, 9/10/8. No fact-checker found a false claim after round 1. The block below has every fix the fifth round asked for (the fact-checker's "appears in handwriting", since a sender can switch the message style to fade; the reader's seven wording fixes; the searcher's Spanish printable question) and passes every ecard test with the page in the index and the queue entry marked done. Copy the block into `src/content/ecards/pages/anniversary-ecards.ts`, set `added` to the day it goes out, add `import { page as anniversaryEcards } from "./pages/anniversary-ecards";` and `anniversaryEcards` at the end of `PAGES` in `src/content/ecards/index.ts`, mark the queue entry done, run the checks and a fresh panel.

```ts
import type { EcardPage } from "../types";

export const page: EcardPage = {
  slug: "anniversary-ecards",
  added: "YYYY-MM-DD",
  occasion: "anniversary",
  photo: "p7",
  cover: "rose-dome",
  en: {
    title: "Anniversary Ecards, One Free: A Rose, a Record, a Picnic",
    description: "Happy anniversary ecards sent as a link, one of them free: a rose under glass, a record on a turntable, a picnic basket of notes, each with a line to borrow.",
    h1: "Anniversary ecards with your years written in",
    label: "Anniversary ecards",
    hero: {
      line: "For the date you both still count from.",
      sentence: "Make it on your phone in an evening and send it as a link; a paid card can wait, locked, until the morning of the day.",
    },
    ideasTitle: "Six for the two of you",
    craft: "Words for the date itself",
    film: "rose-dome",
    lead: [
      "Most anniversary ecards are a picture with someone else’s verse under it. These are small scenes your partner plays on their phone, with your words inside: a candle to light and a rose under glass, a record that spins when they drop the needle, a picnic basket that brings things out one at a time, each with a tag. You write the lines, add photos and a song where the card takes them, and send one link by text or email.",
      "{note:One is free: The Letter, as a short note of up to 500 characters with a song.|{free:names} go out free.} Every other card here is a one-time payment, made when you publish, with no subscription, and the design is yours for good after that. You can build the whole card and play it through before you decide, and the person you send it to pays nothing to open it.",
    ],
    ideas: [
      {
        template: "the-letter",
        heading: "The free one: a sealed note for the date",
        brief: "One tap cracks the wax seal and your words appear in handwriting.",
        body: "Wax seals the envelope. One tap cracks it, and {note:your note of 500 characters or fewer|your letter} appears in handwriting, dated the day they open it. A song from the library plays under it, or a real song waits at the end for a tap. Say one thing only they would recognize, and end with the plan, down to the day.",
        line: { field: "freeNote", where: "The whole note", text: "Happy anniversary. Six years ago you missed the last train on purpose and walked me home in the rain, and I’m still glad you did. I booked the place with the terrible parking for Saturday. Wear the green sweater." },
      },
      {
        template: "rose-dome",
        heading: "A rose under glass, by candlelight",
        brief: "They light a candle, lift the glass, touch the rose, and your line comes up.",
        body: "A red rose under a glass dome on a table by a night window, with a candle beside it. They light the candle, lift the glass off with a tap or by sliding it upward, then touch the rose, and a few petals drift down. Their name comes up over the window in small spaced letters, your line under it in up to 44 characters, then your letter by candlelight with up to six photos. Put the number of years in the line.",
        line: { field: "line", where: "Your line", text: "seven years, and you still warm my mug first" },
      },
      {
        template: "paper-moon",
        heading: "Two paper figures who meet on the hill",
        body: "A cut-paper evening in a cream frame: a moon, a tree of hearts, and the two of you standing far apart on a red hill. They pull a paper tab under the window and you slide toward each other until you hold hands. The moon lights up, paper hearts come down on threads, and your line is written by hand under the window, up to 48 characters. If you are apart, put the distance or the time difference in the line.",
        line: { field: "line", where: "The line under the window", text: "nine hours apart, still our day" },
      },
      {
        template: "vinyl",
        heading: "An album pressed for the two of you",
        body: "A record on a shelf with your names over it. One tap drops the needle, and the record spins in time with a song from the music library, or, if you pick a real song, spins quietly and saves the song for the end, where one tap plays it. Below sits a crate of your photos as album covers, one to twelve, with your captions, and your letter is printed as the liner notes. Name the album after something only the two of you would get, in up to 40 characters.",
        line: { field: "album", where: "Album title", text: "Kitchen Dancing, 2019 to Now" },
      },
      {
        template: "picnic",
        heading: "A picnic basket with a year on every tag",
        body: "A picnic basket on a gingham blanket. The first tap lifts the lid; from then on every tap brings one thing out, strawberries first, and each carries a handwritten tag: three to eight, up to 48 characters each. Your photos turn up between them in gingham frames, and at the end comes a folded note with your letter inside. Write one tag per year, in order, or pick the eight years that mattered most.",
        line: { field: "labels", where: "The little tags", text: "year one: the bookcase with two spare screws" },
      },
      {
        template: "the-award",
        heading: "A trophy for the habit they swear they lack",
        brief: "A drum roll, a gold trophy, and a dusty plaque they rub clean to read.",
        body: "On a dark stage they tap for a drum roll and a cymbal, a spotlight finds a gold trophy, then they tap the brass plaque: the view moves in close, and they rub the dust off with a finger to read what the award is for, in up to 64 characters. The room applauds, their name comes up, and then your speech, with your photos as the highlights. Give the award for one real habit they would deny.",
        line: { field: "award", where: "What the award is for", text: "Twelve Years of Just Resting My Eyes" },
      },
    ],
    sections: [
      {
        heading: "One memory, told properly",
        body: "Let the letter do one evening properly instead of every year in a hurry: where you were, what one of you said, why it still comes up. A first anniversary can quote the first message. A tenth can say what has not changed.",
      },
      {
        heading: "Timed for when they wake up",
        body: "A paid card can be scheduled: in the editor, open Extras, turn on Schedule the reveal, and pick the date and hour in the time zone they will wake up in. Send the link the night before; until then it shows a countdown. {note:The free note|A free card} can’t be scheduled, so send it when you want it read, by text, since email can sit unread until lunch.",
      },
      {
        heading: "How to celebrate an anniversary virtually",
        body: "When you are apart, schedule a paid card for the hour you would have sat down to dinner where they are, then video-call when they open it, so you hear the reaction. Have the same dinner delivered to both doors, play the song from the card at the same moment, or watch the film from your first date together on the call. A plan in the P.S. turns a card into a promise: the dinner you will have when you land, with the date in it.",
      },
    ],
    faq: [
      {
        q: "Are these anniversary ecards free?",
        a: "{note:One is: The Letter, as a short note of up to 500 characters with a song and a small “Made with Ethos” footer.|One is: The Letter, in full, with your photos and a small “Made with Ethos” footer.} Each of the other five here is a one-time payment, with no subscription, and the design stays yours afterward.",
      },
      { q: "Can I create an anniversary card online for free?", a: "Yes. Open The Letter, put both names on it and {note:write a note of up to 500 characters, then pick a song|write your letter and add at least one photo}. Publish, and you get a link to send by text or email, at no cost." },
      { q: "How can I create a digital anniversary card?", a: "Pick one of the six, put both names on it and write {note:your note or letter|your letter}, plus the short words the card asks for: a line for the rose or the moon, an album title, the picnic tags or the award. Add photos and a song where the card takes them. Play it through on your phone, then publish and send the link. {note:The Letter as a short note|The Letter} costs nothing; each of the others is a one-time payment." },
      { q: "Where can I get free anniversary email cards?", a: "{note:The free note|The free Letter} gives you a link that goes into any email. Nothing is attached; it plays in their browser when they tap the link. Write a sentence in the email itself too, so it does not read like a notification." },
      { q: "How do I send an anniversary ecard?", a: "Publish it and you get one link. Paste it into a text, an email or a chat. You also get a QR code, and the dashboard prints it as a QR card to slip inside a paper card or next to their coffee: scanning it opens the same link." },
      { q: "Can it arrive on the day of our anniversary?", a: "Yes, with a paid card: in the editor, open Extras, turn on Schedule the reveal and set the date and hour in their time zone. Until then the link shows a countdown. {note:The free note|The free Letter} opens as soon as they tap it, so send it that morning." },
      { q: "Does my husband or wife need an app to open it?", a: "No. It opens in the browser of a phone or a computer, and nobody has to sign in to see it." },
      { q: "Can I send a virtual anniversary card?", a: "Yes, as a link, and it reaches any country the same way. Send {note:the free note|the free Letter} when you know they are awake, or, on a paid card, open Extras, turn on Schedule the reveal and pick an hour in their time zone. Paper Moon, where the two of you walk toward each other until you hold hands, suits a date spent apart." },
      { q: "What are some good anniversary ecards for couples?", a: "Pick by the person. Someone who loves a gesture: the rose under glass. Someone who teases you more than they flatter you: the award. Someone who has a song for the two of you: the record. For a list of small reasons: the picnic. For a few plain sentences: The Letter{note:, free as a short note|, free}." },
      { q: "What are some good ecards for anniversary wishes?", a: "Any of the six works if it carries one memory and one plan; the wish goes in the letter or the card’s short words. For a first anniversary: “A year ago you laughed at my umbrella. Same café on Sunday, my turn to pay.” For a tenth: “Ten years, three addresses, one couch you still won’t let me sit on properly. I’d sign up for ten more.” For your parents’ wedding anniversary: “Thirty-five years, and Dad still brings you coffee in bed. We noticed.” For friends: “Five years and you still argue about how to load the dishwasher. I’m bringing the wine this time.”" },
      { q: "What can I do for my anniversary with no money?", a: "Write {note:the free note|the free Letter} about the evening you met, and put a plan in it that costs nothing: walk the route of your first date, cook the first meal you made together, or play the song from your wedding and dance in the living room." },
      { q: "Where can I find a free printable anniversary card in PDF for my wife?", a: "Not as a PDF or a sheet to print. The card itself is the link, because it moves and plays music. What you can print is the QR card, to tuck into flowers or a paper card, so the anniversary ecard opens on their phone when they scan it." },
    ],
    related: [
      { href: "/occasions/anniversary", label: "Anniversary gift ideas" },
      { href: "/gifts/anniversary-website", label: "Anniversary websites" },
      { href: "/gifts/memory-book", label: "Digital memory books" },
      { href: "/digital-cards", label: "Digital cards" },
    ],
  },
  es: {
    title: "Felicitaciones de aniversario virtuales, una gratis",
    description: "Felicitaciones de aniversario en tarjetas virtuales que se mandan en un enlace: una rosa bajo cristal, un disco en un tocadiscos, un pícnic. Una es gratis.",
    h1: "Tarjetas de aniversario virtuales con vuestros años dentro",
    label: "Tarjetas de aniversario virtuales",
    hero: {
      line: "Para la fecha desde la que seguís contando.",
      sentence: "Se hace en el móvil en una tarde y se manda en un enlace; una tarjeta de pago puede esperar cerrada hasta la mañana del día.",
    },
    ideasTitle: "Seis para vosotros dos",
    craft: "Palabras para la fecha",
    film: "rose-dome",
    lead: [
      "Casi todas las tarjetas de aniversario son una imagen con un verso de otra persona debajo. Estas son pequeñas escenas que tu pareja abre en el móvil, con tus palabras dentro: una vela que encender y una rosa bajo cristal, un disco que gira al bajar la aguja, una cesta de pícnic de la que van saliendo, de una en una, cosas con su etiqueta. Escribes las frases, añades fotos y una canción donde la tarjeta las admita y mandas un enlace por mensaje o por correo para felicitar el aniversario.",
      "{note:Una es gratis: La carta, como nota corta de hasta 500 caracteres con una canción.|{free:names} se envían gratis.} Las demás tarjetas de esta página son un pago único, al publicar, sin suscripción, y el diseño queda tuyo para siempre. Puedes montar la tarjeta entera y verla funcionar antes de decidir, y quien la recibe no paga nada por abrirla.",
    ],
    ideas: [
      {
        template: "the-letter",
        heading: "La gratis: una nota sellada para la fecha",
        brief: "Un toque rompe el lacre y tus palabras aparecen escritas a mano.",
        body: "Un lacre cierra el sobre. Un toque lo rompe y {note:tu nota de 500 caracteres o menos|tu carta} aparece escrita a mano, con la fecha del día en que la abren. Suena debajo una canción de la biblioteca, o una canción de verdad espera al final a que la toquen. Di algo que solo reconozca esa persona y termina con el plan, con el día.",
        line: { field: "freeNote", where: "La nota entera", text: "Feliz aniversario. Hace seis años perdiste el último tren a propósito y me acompañaste a casa bajo la lluvia, y todavía me alegro de que lo perdieras. He reservado el sábado en el sitio donde nunca hay aparcamiento. Ponte el jersey verde." },
      },
      {
        template: "rose-dome",
        heading: "Una rosa bajo cristal y una vela encendida",
        brief: "Se enciende la vela, se levanta el cristal, se toca la rosa y aparece tu frase.",
        body: "Una rosa roja bajo una campana de cristal, en una mesa junto a una ventana de noche, con una vela al lado. Se enciende la vela, se levanta el cristal con un toque o deslizándolo hacia arriba y se toca la rosa: caen unos pétalos. Su nombre aparece sobre la ventana en letras pequeñas y espaciadas, tu frase debajo con hasta 44 caracteres, y luego tu carta a la luz de la vela con hasta seis fotos. Pon los años en la frase.",
        line: { field: "line", where: "Tu frase", text: "siete años y aún me calientas la taza" },
      },
      {
        template: "paper-moon",
        heading: "Dos figuras de papel que se encuentran",
        body: "Una tarde de papel recortado en un marco color crema: una luna, un árbol de corazones y vosotros dos, cada figura en un extremo de una colina roja. Se tira de una pestaña de papel bajo la ventana y os vais acercando hasta daros la mano. La luna se enciende, bajan corazones colgados de hilos y tu frase se escribe a mano bajo la ventana, con hasta 48 caracteres. Si estáis lejos, pon en la frase la distancia o la diferencia horaria.",
        line: { field: "line", where: "La frase bajo la ventana", text: "a nueve horas, y sigue siendo nuestro día" },
      },
      {
        template: "vinyl",
        heading: "Un disco grabado para vosotros dos",
        body: "Un disco en una estantería con vuestros nombres encima. Un toque baja la aguja y el disco gira al ritmo de una canción de la biblioteca de música o, si eliges una canción de verdad, gira en silencio y la canción espera al final a que la toquen. Debajo hay una caja con tus fotos como portadas de discos, de una a doce, con tus pies de foto, y tu carta va impresa en las notas del libreto. Ponle al disco un título que solo entendáis vosotros, con hasta 40 caracteres.",
        line: { field: "album", where: "Título del disco", text: "Bailes en la cocina, de 2019 a hoy" },
      },
      {
        template: "picnic",
        heading: "Una cesta de pícnic, un año por etiqueta",
        body: "Una cesta de pícnic sobre una manta de cuadros. Al tocarla se levanta la tapa; después, con cada toque sale una cosa, primero las fresas, y cada una lleva una etiqueta escrita a mano: de tres a ocho, de hasta 48 caracteres. Tus fotos aparecen entre ellas en marcos de cuadros, y al final sale una nota doblada: dentro está tu carta. Escribe una etiqueta por año, en orden, o elige los ocho años que más cuentan.",
        line: { field: "labels", where: "Las etiquetas", text: "año uno: la estantería y dos tornillos de sobra" },
      },
      {
        template: "the-award",
        heading: "Un trofeo por la costumbre que jura no tener",
        brief: "Un redoble, un trofeo de oro y una placa con polvo que se frota para leerla.",
        body: "En un escenario a oscuras un toque trae el redoble y el platillo, un foco ilumina un trofeo de oro y luego se toca la placa de latón: la vista se acerca y se frota el polvo con el dedo para leer por qué es el premio, con hasta 64 caracteres. El público aplaude, aparece su nombre y llega tu discurso, con tus fotos como los mejores momentos. Dale el premio por una costumbre real que nunca reconocería.",
        line: { field: "award", where: "Por qué es el premio", text: "Doce años «solo descansando la vista»" },
      },
    ],
    sections: [
      {
        heading: "Un recuerdo, bien contado",
        body: "Deja que la carta cuente bien una sola tarde en vez de todos los años con prisa: dónde estabais, qué dijo uno de los dos, por qué sigue saliendo en las conversaciones. En el primer aniversario puedes citar el primer mensaje. En el décimo, lo que no ha cambiado.",
      },
      {
        heading: "Para cuando se despierte",
        body: "Una tarjeta de pago se puede programar: en el editor, abre Extras, activa Programar la apertura y elige el día y la hora en la zona horaria donde se va a despertar. Manda el enlace la noche antes; hasta entonces muestra una cuenta atrás. {note:La nota gratis|Una tarjeta gratis} no se programa, así que mándala cuando quieras que se lea, mejor por mensaje, que el correo puede quedarse sin abrir hasta mediodía.",
      },
      {
        heading: "Cómo celebrar un aniversario a distancia",
        body: "Si estáis lejos, programa una tarjeta de pago para la hora en que os habríais sentado a cenar donde está, y haced una videollamada cuando la abra para oír la reacción. Pedid la misma cena a domicilio, cada casa la suya, poned a la vez la canción de la tarjeta o ved en la llamada la película de vuestra primera cita. Un plan en la posdata convierte la tarjeta en una promesa: la cena que tendréis cuando aterrices, con la fecha puesta.",
      },
    ],
    faq: [
      {
        q: "¿Son gratis estas tarjetas de aniversario?",
        a: "{note:Una sí: La carta, como nota corta de hasta 500 caracteres con una canción y un pequeño pie «Hecho con Ethos».|Una sí: La carta, entera, con tus fotos y un pequeño pie «Hecho con Ethos».} Cada una de las otras cinco es un pago único, sin suscripción, y el diseño queda tuyo después.",
      },
      { q: "¿Puedo hacer una tarjeta de aniversario online gratis?", a: "Sí. Abre La carta, pon los dos nombres y {note:escribe una nota de hasta 500 caracteres y elige una canción|escribe tu carta y añade al menos una foto}. Publica y tendrás un enlace para mandar por mensaje o por correo, sin pagar nada." },
      { q: "¿Cómo se hace una tarjeta de aniversario digital?", a: "Elige una de las seis, pon los dos nombres y escribe {note:tu nota o tu carta|tu carta}, más las palabras cortas que pida la tarjeta: la frase de la rosa o de la luna, el título del disco, las etiquetas del pícnic o el premio. Añade fotos y una canción donde la tarjeta las admita. Mírala entera en el móvil, publica y manda el enlace. {note:La carta como nota corta|La carta} no cuesta nada; cada una de las demás es un pago único." },
      { q: "¿Dónde mando gratis una felicitación de aniversario por correo?", a: "{note:La nota gratis|La carta gratis} te da un enlace que se pega en cualquier correo. No va nada adjunto: se abre en su navegador al tocar el enlace. Escribe también una frase en el propio correo, para que no parezca una notificación." },
      { q: "¿Cómo se manda una tarjeta de aniversario virtual?", a: "Al publicar recibes un enlace. Pégalo en un mensaje, un correo o un chat. También tienes un código QR, y el panel lo imprime como tarjeta QR para meterla en una tarjeta de papel o dejarla junto al café: al escanearla se abre el mismo enlace." },
      { q: "¿Puede llegar justo el día del aniversario?", a: "Sí, con una tarjeta de pago: en el editor, abre Extras, activa «Programar la apertura» y fija el día y la hora en su zona horaria. Hasta entonces, el enlace muestra una cuenta atrás. {note:La nota gratis|La carta gratis} se abre en cuanto la tocan, así que mándala esa misma mañana." },
      { q: "¿Hace falta una app para abrirla?", a: "No. Se abre en el navegador del móvil o del ordenador, y nadie tiene que iniciar sesión para verla." },
      { q: "¿Puedo mandar una tarjeta virtual de aniversario si vivimos lejos?", a: "Sí, y el enlace llega igual a cualquier país. Manda {note:la nota gratis|la carta gratis} cuando sepas que ya es de día allí o, en una tarjeta de pago, abre Extras, activa «Programar la apertura» y elige una hora de su zona horaria. Luna de papel, donde os vais acercando hasta daros la mano, va bien para una fecha a distancia." },
      { q: "¿Qué tarjeta de aniversario elijo para mi pareja?", a: "Según la persona. A quien le gustan los gestos: la rosa bajo cristal. A quien se ríe de ti más de lo que te piropea: el premio. A quien tiene una canción vuestra: el disco. Para una lista de pequeñas razones: el pícnic. Para unas pocas frases sencillas: La carta{note:, gratis como nota corta|, gratis}." },
      { q: "¿Cómo felicitar un aniversario por escrito?", a: "Con un recuerdo y un plan. Para el primero: «Hace un año te reíste de mi paraguas. El domingo, mismo café, y esta vez pago yo». Para el décimo: «Diez años, tres casas y un sofá del que me sigues echando. Firmo diez más». Para el aniversario de boda de tus padres: «Treinta y cinco años, y papá te sigue llevando el café a la cama. Nos hemos dado cuenta». Para una pareja amiga: «Cinco años y todavía discutís cómo se carga el lavavajillas. Esta vez el vino lo llevo yo»." },
      { q: "¿Qué hago para nuestro aniversario sin dinero?", a: "Escribe {note:la nota gratis|la carta gratis} sobre la tarde en que os conocisteis y mete dentro un plan que no cueste nada: repetir el paseo de la primera cita, volver a hacer la primera cena que cocinasteis en casa o poner la canción de la boda y bailar en el salón." },
      { q: "¿Hay tarjetas de aniversario para imprimir gratis en PDF?", a: "No como PDF ni como hoja para imprimir: la tarjeta es el enlace, porque se mueve y suena. Lo que sí se imprime es la tarjeta QR, para meterla en un ramo o en una tarjeta de papel, y al escanearla la felicitación se abre en su móvil." },
    ],
    related: [
      { href: "/occasions/anniversary", label: "Ideas de regalo de aniversario" },
      { href: "/gifts/anniversary-website", label: "Páginas web de aniversario" },
      { href: "/gifts/memory-book", label: "Libros de recuerdos digitales" },
      { href: "/digital-cards", label: "Tarjetas digitales" },
    ],
  },
};
```
