# Draft: /gifts/new-year-ecards (held 2026-12-14, not published)

Panel-reviewed over five rounds (docs/ecards/reviews/new-year-ecards.json): 6/7/7, 9/8/8, 9/9/8, 9/9/8, 9/10/9. The block below has every fix the fifth round asked for (the reader's six wording fixes and the fact-checker's note-off cost answer) and passes every ecard test once the queue entry is marked done. Copy the block into `src/content/ecards/pages/new-year-ecards.ts`, set `added` to the day it goes out, add `import { page as newYearEcards } from "./pages/new-year-ecards";` and `newYearEcards` at the end of `PAGES` in `src/content/ecards/index.ts`, mark the queue entry done, run the checks and a fresh panel.

```ts
import type { EcardPage } from "../types";

export const page: EcardPage = {
  slug: "new-year-ecards",
  added: "YYYY-MM-DD",
  photo: "p5",
  cover: "unwrapped",
  en: {
    title: "Happy New Year Ecards: Animated, With One Free",
    description: "Animated New Year ecards sent as a link: your year unwrapped in numbers, fireworks at zero, a champagne toast. One is free, and each has a line to borrow.",
    h1: "Happy New Year ecards they unwrap, pour and crack open",
    label: "New Year ecards",
    hero: {
      line: "A card for the last night of the year, with something to do in it.",
      sentence: "Make one on your phone tonight, send it as a link, and a paid card can stay locked until midnight where they are.",
    },
    ideasTitle: "Seven for the turn of the year",
    craft: "Timing it for midnight",
    film: "unwrapped",
    lead: [
      "A New Year ecard used to be a glittering picture with a stock wish under it. These are small scenes they play on their phone, with your words in them: presents that open to the numbers of your year, a clock that runs down to fireworks, two glasses they fill by tilting the phone, fortune cookies about the twelve months ahead. Nothing goes through the mail. You send one link by text, email or the group chat.",
      "{note:{free:names} goes out free, as a note of up to 500 characters with a song.|{free:names} go out free.} Each of the other six cards here is a one-time payment, made when you publish, with no subscription, and the design is yours for good after that. Build the whole card and play it through before you decide.",
    ],
    ideas: [
      {
        template: "the-letter",
        heading: "The free one: a letter for the first morning",
        body: "On the desk is an envelope with twine around it and your initial in the wax. They tap the seal, the twine falls away and the letter opens, with {note:your note of 500 characters or fewer|your letter} typing itself out, letter by letter, under their name and music from the library behind it.{note: The free note holds words and a song, no photos.|} The date at the top is the day they open it, so {note:a note|a letter} sent on the 31st and read after midnight is dated January 1. Write it for that morning.",
        line: { field: "freeNote", where: "The whole note", text: "Happy New Year. Last January you said this was the year you’d learn to swim, and by August you were swimming out to the buoy while I held the towels. Whatever you pick for 2027, I’ll hold the towels again." },
      },
      {
        template: "midnight-countdown",
        heading: "A clock that runs down to fireworks",
        body: "Their name hangs on a red banner over a rooftop at dusk. A lit sign below it already shows a live timer running down to the minute you set; they tap it to start, and the sky goes dark as it gets close. At zero, fireworks and confetti fill the screen, 00:00 lights up with your line, and a panel slides up with your photos and your letter. Under Extras, set the countdown to 12:00 a.m. on January 1 in the time zone they will be in. Write the line at zero yourself: left blank, it wishes them a happy birthday.",
        line: { field: "zeroLine", where: "The line at zero", text: "Happy 2027, Sam. Call me, I want to hear you say it." },
      },
      {
        template: "unwrapped",
        heading: "The year just ended, counted in presents",
        body: "Wrapped presents arrive one at a time, the last one gold. Each tap or swipe tears away more of the paper, and inside is one of your numbers in gold, counting up as it shows. Up to eight, 48 characters each. The gold one prints a receipt headed with the year and your two names, every number on it and a total that reads “one very good year”. Opened in January, the receipt still names the year that just ended. Start every line with a number, even a small one.",
        line: { field: "stats", where: "One of the eight numbers", text: "52 Sunday crosswords, 4 finished" },
      },
      {
        template: "the-toast",
        heading: "Two glasses to pour, then clink to the year",
        body: "Two glasses stand on linen beside a candle and a menu card. They tilt the phone and the bottle pours with it; pour too much and it spills over. Then a gentle knock on the phone clinks the glasses, gold rings spread out, your first photos float up in the bubbles, and your speech opens. Under The evening, pick Midnight; in the glasses, champagne or no alcohol. The opening line is printed on the menu card, so make it about the year ahead.",
        line: { field: "opening", where: "How the toast opens", text: "To 2027, the year we finally paint the hallway" },
      },
      {
        template: "fortune-cookie",
        heading: "Twelve months of fortunes, cracked one by one",
        body: "Fortune cookies on a lacquer tray, under both your names. A tap breaks one in half, and out slides a paper slip with a fortune you wrote, plus your lucky numbers if you set them. Three to twenty fortunes, 140 characters each, and a photo can sit on a slip. One cookie keeps your message, and when one is left, a line under the tray says the last is the real one. Write fortunes for the coming year that you can make come true yourself.",
        line: { field: "fortunes", where: "One fortune", text: "In 2027 you will never wait for me outside a restaurant. I’ll be the one who’s early." },
      },
      {
        template: "front-page",
        heading: "The front page of their new year",
        body: "A folded paper on a wooden table, next to a cup of coffee. One tap opens a front page with their name on the masthead, or your own title for the paper, then your headline over a photo and your message as the story. It needs at least one photo. The weather box forecasts a 100% chance of cake until you change it, so change it: “Clear, with confetti after midnight.” The classifieds, up to eight, and the horoscope print only if you write them. Use the horoscope for the year ahead.",
        line: { field: "horoscope", where: "The horoscope", text: "Your stars for 2027: the bike gets fixed by March. Someone will have the coffee ready before you’re up." },
      },
      {
        template: "scratch-card",
        heading: "Next year’s plan under the gold foil",
        body: "A scratch ticket with their name on it waits on a counter beside a coin. They tap to start and rub the foil off card after card; each one clears with confetti and shows one of your photos with its caption, up to twelve. The last card holds your big line, up to 60 characters, above your message. Look back on the photo cards, then put the first plan of the new year on the last card, with a date.",
        line: { field: "finalTitle", where: "The big line on the last card", text: "Shelter visit, January 9. We come home with a dog." },
      },
    ],
    sections: [
      {
        heading: "Looking back or looking ahead",
        body: "Some people want the year they just had told back to them: give them the presents full of numbers or the front page. Some want to hear what comes next: the fortune cookies or the scratch card, with a real plan on the last card. For someone you will be with, or missing, at midnight, send the countdown or the toast. The Letter suits anyone you could write a few plain sentences to.",
      },
      {
        heading: "Make it open at their midnight",
        body: "Midnight on January 1 takes a little over a day to cross the world, so a friend abroad may toast hours before you do. A paid card can wait for their hour: under Extras in the editor, turn on Schedule the reveal and set the day and hour in the time zone they will be in. Send the link in the afternoon; open it early and they see a countdown.",
      },
      {
        heading: "When midnight has already passed",
        body: "A card that arrives on January 2 still lands. If midnight has passed, lean on the look back: the Unwrapped presents or the front page tell the year just ended, and a first line like “Before 2026 goes in a drawer, here’s what I want to keep from it” beats an apology for being late.",
      },
    ],
    faq: [
      {
        q: "Are these New Year ecards free to send?",
        a: "{note:One is: The Letter, as a note of up to 500 characters with a song and a small “Made with Ethos” footer.|Yes: The Letter, with a small “Made with Ethos” footer.} Each of the other six is a one-time payment, with no subscription, and the design stays yours afterward.",
      },
      { q: "How do I get a free New Year ecard?", a: "Open The Letter, put their name on it and {note:write a note of up to 500 characters, then pick a song|write your letter and add at least one photo}. Publish, and you get a link to send by text, email or the group chat.{note: You can send as many free notes as you like, one for each person on your list.|}" },
      { q: "How much do these ecards cost?", a: "{note:The Letter costs nothing as a short note.|The Letter costs nothing.} Each of the other six is one payment, shown on its page and at checkout in dollars, euros or pounds, and nothing renews. That payment unlocks the template for good." },
      { q: "How do I send a New Year ecard?", a: "Publish it and you get one link. Paste it into a text, an email or a group chat; it opens in their browser. You also get a QR code, and the dashboard prints it as a QR card to slip inside a paper card: scanning it opens the same link." },
      { q: "Can I send a New Year ecard to everyone at once?", a: "Yes. One link works for anyone you give it to, so a card signed from all of you can go straight into the family or group chat. For a card with one person’s name on it, make one for each: the link for each person is ready as soon as you publish." },
      { q: "Can I send an ecard by email?", a: "Yes. Paste the link into any email and it arrives as a link, not an attachment, so nothing is blocked for size. They tap it and the card plays in their browser. A text gets opened sooner on the night itself, though, and the same link works there too." },
      { q: "Can it open right at midnight on New Year’s?", a: "Yes, with a paid card: in the editor, open Extras, turn on Schedule the reveal and set January 1, 12:00 a.m., in the time zone they will be in. Until then the link shows a countdown. {note:The free note|The free Letter} can’t be scheduled: send it on the evening of the 31st, and if they open it after midnight it is dated January 1." },
      { q: "What is a good message to write on a New Year’s card?", a: "Their name, one thing from the year that is ending and one thing you are planning for the next. For example: “Happy New Year, Priya. Thank you for every Thursday call this year. Lisbon in May, and this time I’m bringing the map.” Short is fine; specific is what they keep." },
      { q: "What is a good message to wish someone a Happy New Year in 2027?", a: "Keep it short enough to read in the notification, and fit it to the person. For a partner: “Happy 2027. Another year of your cold feet on my legs. I’ve already bought you thicker socks.” For a parent: “Happy New Year. Sunday lunch is at our place this time, and I’m cooking.” For someone abroad: “Happy 2027 from three hours behind you. Save me a toast.” For a coworker: “Happy New Year, Ana. Thanks for covering for me in October; the first round of 2027 is mine.”" },
      { q: "What is a unique way to say Happy New Year?", a: "Say it with a number from your year instead of a wish: “Happy New Year. 212 bus rides, 3 flat tires, 1 couch we finally agreed on.” Or make a promise you will keep in January: “Happy 2027. First Sunday of every month, dinner is on me.” Both say you were paying attention." },
      { q: "How do I write Happy New Year in a card?", a: "Capitalize it: Happy New Year. Use “New Year’s” only for the day or the night, as in New Year’s Eve, not for the wish itself. Then add their name and one line that is only yours: “Happy New Year, Dad. I owe you one 6 a.m. airport run, any day you like.”" },
      { q: "Can I send a free ecard without signing up?", a: "You can make the card and play it start to finish with no account. To send {note:the free note|The Letter free} you sign in; for a paid card, the account is made from the email you give at checkout. The person who gets it signs up for nothing and just opens the link." },
      { q: "Where can I find New Year wishes to copy?", a: "Here, whether or not you make a card: each of the seven cards above has a line to borrow, and the Happy New Year wishes guide linked below has more, for a partner, family and friends. Change one detail to something only the two of you know." },
      { q: "Does the person need an app to open it?", a: "No. The link opens in whatever browser their phone or computer already has, and nobody has to sign up or sign in to see the card. The QR code opens the same link." },
    ],
    related: [
      { href: "/blog/happy-new-year-wishes", label: "Happy New Year wishes" },
      { href: "/gifts/christmas-ecards", label: "Christmas ecards" },
      { href: "/templates/midnight-countdown", label: "Midnight Countdown" },
      { href: "/digital-cards", label: "Digital cards" },
    ],
  },
  es: {
    title: "Felicitaciones de Año Nuevo animadas, una gratis",
    description: "Felicitaciones de Año Nuevo animadas en un enlace: tu año en números, fuegos artificiales a las doce, un brindis. Una es gratis y cada una trae su frase.",
    h1: "Tarjetas de Año Nuevo para desenvolver, brindar y rascar",
    label: "Tarjetas de Año Nuevo",
    hero: {
      line: "Una tarjeta para la última noche del año, con algo que hacer dentro.",
      sentence: "Hazla esta noche en el móvil y mándala en un enlace; una tarjeta de pago puede esperar cerrada hasta que den las doce donde esté.",
    },
    ideasTitle: "Siete para el cambio de año",
    craft: "Que llegue a las doce",
    film: "unwrapped",
    lead: [
      "Una felicitación de Año Nuevo solía ser una imagen con purpurina y un deseo de catálogo debajo. Estas son pequeñas escenas que se abren en el móvil, con tus palabras dentro: regalos que, al abrirse, muestran los números de vuestro año, una cuenta atrás que acaba en fuegos artificiales, dos copas que se llenan inclinando el teléfono, galletas de la fortuna sobre los doce meses que vienen. Nada viaja por correo postal. Mandas un enlace por mensaje, por correo o al chat del grupo.",
      "{note:{free:names} se manda gratis, como nota de hasta 500 caracteres con una canción.|{free:names} se mandan gratis.} Cada una de las otras seis tarjetas de esta página es un pago único, al publicar, sin suscripción, y el diseño es tuyo para siempre. Monta la tarjeta entera y mírala de principio a fin antes de decidir.",
    ],
    ideas: [
      {
        template: "the-letter",
        heading: "La gratis: una carta para la primera mañana",
        body: "En el escritorio hay un sobre atado con cordel y tu inicial en el lacre. Con un toque en el sello el cordel se suelta y la carta se abre, y {note:tu nota de 500 caracteres o menos|tu carta} se va escribiendo letra a letra bajo su nombre, con música de la biblioteca de fondo.{note: La nota gratis lleva palabras y una canción, sin fotos.|} La fecha de arriba es la del día en que la abre, así que {note:una nota enviada|una carta enviada} el 31 y leída pasadas las doce sale fechada el 1 de enero. Escríbela para esa mañana.",
        line: { field: "freeNote", where: "La nota entera", text: "Feliz año nuevo. En enero dijiste que este era el año en que aprenderías a nadar, y en agosto ya nadabas hasta la boya mientras yo te esperaba en la orilla con las toallas. Elijas lo que elijas para 2027, las toallas vuelven a ser cosa mía." },
      },
      {
        template: "midnight-countdown",
        heading: "Una cuenta atrás que acaba en fuegos",
        body: "Su nombre cuelga en una pancarta roja sobre una azotea al atardecer. Debajo, un letrero iluminado ya muestra una cuenta atrás en marcha hacia el minuto que elijas; un toque y empieza, y el cielo se oscurece a medida que se acerca. Al llegar a cero, los fuegos artificiales y el confeti llenan la pantalla, se enciende 00:00 con tu frase y sube un panel con tus fotos y tu carta. En Extras, pon la cuenta atrás a las 00:00 del 1 de enero en la zona horaria donde vaya a estar. Escribe tú la frase de las doce: si la dejas vacía, le desea feliz cumpleaños.",
        line: { field: "zeroLine", where: "La frase de las doce", text: "Feliz 2027, Sam. Llámame, quiero oírtelo decir." },
      },
      {
        template: "unwrapped",
        heading: "El año que se acaba, contado en regalos",
        body: "Los regalos envueltos llegan de uno en uno, y el último es dorado. Cada toque o pasada del dedo arranca más papel, y dentro hay uno de tus números en dorado, que va subiendo al aparecer. Hasta ocho, de 48 caracteres cada uno. El dorado imprime un tique con el año y vuestros dos nombres arriba, cada número y un total que dice «un año buenísimo». Si se abre en enero, el tique sigue llevando el año que acaba de terminar. Empieza cada línea por un número, aunque sea pequeño.",
        line: { field: "stats", where: "Uno de los ocho números", text: "52 crucigramas del domingo, 4 terminados" },
      },
      {
        template: "the-toast",
        heading: "Dos copas que llenar para brindar por el año",
        body: "Dos copas sobre un mantel de lino, junto a una vela y un menú. Al inclinar el móvil, la botella se inclina con él y sirve; si se pasa, la copa rebosa. Luego, un golpe suave en el teléfono hace chocar las copas, se extienden unos anillos dorados, tus primeras fotos suben entre las burbujas y se abre tu discurso. En La noche, elige Medianoche; en las copas, champán o sin alcohol. La primera frase va impresa en el menú, así que dedícala al año que empieza.",
        line: { field: "opening", where: "Cómo empieza el brindis", text: "Por 2027, el año en que por fin pintemos el pasillo" },
      },
      {
        template: "fortune-cookie",
        heading: "Doce meses de fortunas, una galleta cada vez",
        body: "Galletas de la fortuna en una bandeja lacada, bajo vuestros dos nombres. Basta tocar una para romperla, y del interior asoma un papelito con la fortuna que le has escrito, más tus números de la suerte si los has puesto. Caben de tres a veinte fortunas, de 140 caracteres como máximo, y las fotos van en los papelitos por orden, desde el primero. Una de las galletas guarda tu mensaje: cuando queda una, una frase bajo la bandeja anuncia que la última es la de verdad. Escribe para el año que viene fortunas que puedas cumplir tú.",
        line: { field: "fortunes", where: "Una fortuna", text: "En 2027 no vas a esperarme en la puerta de ningún restaurante. Llegaré antes que tú." },
      },
      {
        template: "front-page",
        heading: "La portada de su año nuevo",
        body: "Un periódico doblado en una mesa de madera, al lado de un café. Un toque abre una portada con su nombre en la cabecera, o el título que le pongas, y después tu titular sobre una foto y tu mensaje como noticia. Necesita al menos una foto. El recuadro del tiempo anuncia un 100 % de probabilidad de tarta hasta que lo cambies, así que cámbialo: «Despejado, con confeti a partir de las doce». Los clasificados, hasta ocho, y el horóscopo solo salen si los escribes. Usa el horóscopo para el año que empieza.",
        line: { field: "horoscope", where: "El horóscopo", text: "Tu horóscopo para 2027: la bici, arreglada en marzo. Alguien tendrá el café hecho antes de que te levantes." },
      },
      {
        template: "scratch-card",
        heading: "El plan del año nuevo, bajo la capa dorada",
        body: "Un boleto de rasca y gana con su nombre espera en un mostrador, junto a una moneda. Con un toque empieza, y va rascando tarjeta tras tarjeta; al despejarse, cada una suelta confeti y descubre una de tus fotos con su pie, y puede haber hasta doce. En la última aparece tu frase grande, de hasta 60 caracteres, y tu mensaje debajo. Repasa el año con las fotos y deja para la última el primer plan del año nuevo, con fecha.",
        line: { field: "finalTitle", where: "La frase grande de la última tarjeta", text: "Refugio, 9 de enero. Volvemos a casa con perro." },
      },
    ],
    sections: [
      {
        heading: "Mirar atrás o mirar adelante",
        body: "Hay quien quiere que le cuenten el año que acaba de vivir: para eso, los regalos llenos de números o la portada. Hay quien prefiere oír lo que viene: las galletas de la fortuna o el rasca y gana, con un plan de verdad en la última tarjeta. Para alguien con quien vas a pasar las doce, o a quien echarás de menos a esa hora, la cuenta atrás o el brindis. La carta sirve para cualquiera a quien tengas algo sencillo que decir.",
      },
      {
        heading: "Que se abra cuando allí den las doce",
        body: "Las campanadas tardan algo más de un día en dar la vuelta al mundo, así que alguien que vive fuera puede comerse las uvas horas antes que tú. Una tarjeta de pago puede esperar a su hora: en Extras, dentro del editor, activa «Programar la apertura» y fija el día y la hora en la zona horaria donde esté. Manda el enlace por la tarde; si lo abre antes, verá una cuenta atrás.",
      },
      {
        heading: "Si ya han dado las doce",
        body: "Una felicitación que llega el 2 de enero todavía cuenta. Si ya han pasado las doce, tira de la mirada atrás: los regalos con números o la portada cuentan el año que acaba de terminar, y una primera frase como «Antes de que 2026 se quede en un cajón, esto es lo que quiero guardar de él» funciona mejor que pedir perdón por el retraso.",
      },
    ],
    faq: [
      {
        q: "¿Estas felicitaciones de Año Nuevo son gratis?",
        a: "{note:Una sí: La carta, como nota de hasta 500 caracteres con una canción y un pequeño pie de «Hecho con Ethos».|Sí: La carta, con un pequeño pie de «Hecho con Ethos».} Cada una de las otras seis es un pago único, sin suscripción, y el diseño es tuyo después.",
      },
      { q: "¿Cómo mando una felicitación de Año Nuevo gratis?", a: "Abre La carta, pon su nombre y {note:escribe una nota de hasta 500 caracteres y elige una canción|escribe tu carta y añade al menos una foto}. Al publicar recibes un enlace para mandarla por mensaje, correo o al chat del grupo.{note: Puedes mandar tantas notas gratis como quieras, una para cada persona.|}" },
      { q: "¿Cuánto cuestan estas tarjetas?", a: "{note:La carta no cuesta nada como nota corta.|La carta no cuesta nada.} Cada una de las otras seis es un solo pago, que ves en su página y al pagar, en dólares, euros o libras, y nada se renueva. Ese pago desbloquea la plantilla para siempre." },
      { q: "¿Cómo se manda una felicitación de Año Nuevo virtual?", a: "Al publicar recibes un enlace. Pégalo en un mensaje, un correo o un chat de grupo; se abre en su navegador. También tienes un código QR, y el panel lo imprime como Tarjeta QR para meterla en una tarjeta de papel: al escanearla se abre el mismo enlace." },
      { q: "¿Puedo mandar una felicitación a todo el mundo a la vez?", a: "Sí. Un enlace sirve para cualquiera que lo reciba, así que una tarjeta firmada por toda la casa puede ir directa al chat de la familia o del grupo. Si lleva el nombre de una persona, haz una para cada una: cada enlace está listo en cuanto publicas." },
      { q: "¿Puedo mandarla por correo electrónico?", a: "Sí. Pega el enlace en cualquier correo y llega como enlace, no como archivo adjunto, así que nada se bloquea por tamaño. Lo toca y la tarjeta se reproduce en su navegador. Esa noche, eso sí, un mensaje se abre antes, y el mismo enlace sirve también ahí." },
      { q: "¿Puede abrirse justo con las campanadas?", a: "Sí, con una tarjeta de pago: en el editor, abre Extras, activa «Programar la apertura» y fija el 1 de enero a las 00:00, en la zona horaria donde esté. Hasta entonces, el enlace enseña una cuenta atrás. {note:La nota gratis|La carta gratis} no se puede programar: mándala la tarde del 31 y, si la abre pasadas las doce, saldrá fechada el 1 de enero." },
      { q: "¿Qué mensaje escribir en una felicitación de Año Nuevo?", a: "Su nombre, algo del año que termina y algo que planeas para el siguiente. Por ejemplo: «Feliz año nuevo, Priya. Gracias por cada llamada de los jueves este año. Lisboa en mayo, y esta vez llevo yo el mapa». Puede ser corto; lo que se guarda es lo concreto." },
      { q: "¿Qué mensaje mandar para felicitar el año nuevo 2027?", a: "Que se lea entero en la notificación y que sea para esa persona. A tu pareja: «Feliz 2027. Otro año de tus pies fríos en mis piernas. Ya te he comprado calcetines más gordos». A tu madre o a tu padre: «Feliz año nuevo. Este año la comida del domingo es en nuestra casa, y cocino yo». A alguien que vive fuera: «Aquí aún faltan tres horas, pero feliz 2027. Guárdame un brindis». A alguien del trabajo: «Feliz año nuevo, Ana. Gracias por cubrirme en octubre; la primera ronda de 2027 la pago yo»." },
      { q: "¿Cómo felicitar el Año Nuevo de forma original?", a: "Hazlo con un número de vuestro año en vez de un deseo: «Feliz año nuevo. 212 trayectos en bus, 3 pinchazos, 1 sofá en el que por fin nos pusimos de acuerdo». O con una promesa que cumplirás en enero: «Feliz 2027. El primer domingo de cada mes, la cena la pago yo». Las dos demuestran que prestabas atención." },
      { q: "¿Cómo se escribe feliz año nuevo en una tarjeta?", a: "En la felicitación va en minúscula, «feliz año nuevo», porque habla del año que empieza; Año Nuevo lleva mayúsculas cuando nombra la fiesta del 1 de enero. El año, en cifras y sin punto: 2027. Después, su nombre y una frase que solo puedas escribir tú: «Feliz año nuevo, papá. Te debo un viaje al aeropuerto a las seis de la mañana, el día que quieras»." },
      { q: "¿Puedo mandar una felicitación gratis sin registrarme?", a: "Puedes hacer la tarjeta y verla de principio a fin sin cuenta. Para mandar {note:la nota gratis|La carta gratis} inicias sesión; en una tarjeta de pago, la cuenta se crea con el correo que das al pagar. Quien la recibe no se registra en nada: solo abre el enlace." },
      { q: "¿Dónde encuentro frases para felicitar el Año Nuevo?", a: "Aquí mismo, hagas o no una tarjeta: cada una de las siete de arriba trae una frase para copiar, y la guía de felicitaciones de Año Nuevo enlazada abajo tiene más, para pareja, familia y amistades. Cambia un detalle por algo de vuestra historia que nadie más sepa." },
      { q: "¿Hace falta una app para abrirla?", a: "No. El enlace se abre en el navegador que ya tenga su móvil o su ordenador, y nadie tiene que registrarse ni iniciar sesión para ver la tarjeta. El código QR abre el mismo enlace." },
    ],
    related: [
      { href: "/blog/happy-new-year-wishes", label: "Felicitaciones de Año Nuevo" },
      { href: "/gifts/christmas-ecards", label: "Tarjetas de Navidad virtuales" },
      { href: "/templates/midnight-countdown", label: "Cuenta atrás de medianoche" },
      { href: "/digital-cards", label: "Tarjetas digitales" },
    ],
  },
};
```
