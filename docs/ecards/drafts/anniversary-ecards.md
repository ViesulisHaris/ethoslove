# Draft: /gifts/anniversary-ecards (held 2026-12-18, 2026-12-21, 2026-12-23, 2026-12-25 and 2026-12-28, not published)

Panel-reviewed over twenty-five rounds in five runs (docs/ecards/reviews/anniversary-ecards.json). 28 Dec: 8/10/9, 8/10/9, 9/10/9, 10/10/9, 7/10/9. The searcher gave 10 in every round. The round-4 fact-checker gave 10 with nothing to fix; the round-5 fact-checker found the real-song sentences false with the song strip on (NEXT_PUBLIC_SONG_STRIP=1, src/templates/_shared/SongStrip.tsx:14-30: a sound button plays the song from the start, not held for the end), so The Letter and Vinyl now say "a real song they tap to hear" and "the record spins without it, and the song plays when they tap it". Round 5's reader asked for the tenth-anniversary wish off the New Year page's count-and-couch shape (now the good scissors), fewer "the two of you", the Picnic bracket and a repeated "tu pareja". Every one of those fixes is applied below. With the page in the index (this exact text) it passed every ecard test, the type check, lint, `npm run test` (7,018 passed) and the build (both languages, 8 sitemap mentions; build run on the round-4 text). Copy the block into `src/content/ecards/pages/anniversary-ecards.ts`, set `added` to the day it goes out, add `import { page as anniversaryEcards } from "./pages/anniversary-ecards";` and `anniversaryEcards` at the end of `PAGES` in `src/content/ecards/index.ts`, mark the queue entry done, run the checks and a fresh panel.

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
    description: "Anniversary ecards sent as one link, one free: a rose under glass, a record that spins, a picnic basket of notes, each with a line to borrow.",
    h1: "Anniversary ecards with your years written in",
    label: "Anniversary ecards",
    hero: {
      line: "For the date you both still count from.",
      sentence: "{note:The Letter, a sealed note of up to 500 characters, is free|The Letter, a sealed letter with photos, is free}; the other five are paid once and can stay shut until the hour you pick.",
    },
    ideasTitle: "Six to send on the day",
    craft: "Words for the date itself",
    film: "rose-dome",
    lead: [
      "An anniversary card should hold something that happened only to the two of you. These six are short scenes your partner taps through on their phone: a candle to light and a rose under glass, a record that spins when they drop the needle, a picnic basket that brings out the things you tag, one at a time. The words that matter in them are yours, and so are the photos and the song if the card has room for them; the whole card travels as one link, in a text or an email.",
      "{note:You pay nothing for The Letter while it stays a short note, 500 characters at most and no photos, with a song if you like.|You pay nothing for The Letter with one to ten photos.} Each of the other five is paid once, and no subscription follows; the design stays yours, ready for next year’s card too. Try it with your own words and photos before you pay, and whoever opens it never pays a thing.",
    ],
    ideas: [
      {
        template: "the-letter",
        heading: "The free one: a letter sealed in wax",
        brief: "One tap cracks the wax seal and your words appear in handwriting.",
        body: "Wax seals the envelope. One tap cracks it, and {note:a note no longer than 500 characters|your letter} appears in handwriting, dated the day they open it. You can add a library track or your own file to play underneath, or a real song they tap to hear. Say one thing only they would recognize, and end with the plan, down to the day.",
        line: { field: "freeNote", where: "The whole note", text: "Happy anniversary. Six years ago you missed the last train on purpose and walked me home in the rain, and I’m still glad you did. I booked the place with the terrible parking for Saturday. Wear the green sweater." },
      },
      {
        template: "rose-dome",
        heading: "A rose under glass, by candlelight",
        brief: "They light a candle, lift the glass, touch the rose, and your line comes up.",
        body: "A red rose under a glass dome on a table by a night window, with a candle beside it. They light the candle, lift the glass off with a tap or by sliding it upward, then touch the rose, and a few petals drift down. Their name comes up over the window in small spaced letters, your line under it in up to 44 characters, then your letter by candlelight with up to six photos. Put the number of years in the line.",
        line: { field: "line", where: "Your line", text: "seven years, and you still pour mine first" },
      },
      {
        template: "paper-moon",
        heading: "Two paper figures who meet on the hill",
        body: "A cut-paper evening in a cream frame: a moon, a tree of hearts, and the two of you standing far apart on a red hill. They pull a paper tab under the window and you slide toward each other until you hold hands. The moon lights up, paper hearts come down on threads, and your line is written by hand under the window, up to 48 characters. If you are apart, put the distance or the time difference in the line.",
        line: { field: "line", where: "The line under the window", text: "nine hours apart, still our day" },
      },
      {
        template: "vinyl",
        heading: "An album of your years, with liner notes",
        body: "A record on a shelf with your names over it. One tap drops the needle and the record spins, in time with a library track or your own file if you add one; pick a real song instead and the record spins without it, and the song plays when they tap it. Below sits a crate of your photos as album covers, one to twelve, with your captions, and your letter is printed as the liner notes. Name the album after something only you two would get, in up to 40 characters.",
        line: { field: "album", where: "Album title", text: "Kitchen Dancing, 2019 to Now" },
      },
      {
        template: "picnic",
        heading: "A picnic basket with a year on every tag",
        body: "A picnic basket on a gingham blanket. The first tap lifts the lid; from then on every tap brings one thing out, strawberries first, each with a handwritten tag in your words: three to eight tags, up to 48 characters each. Your photos come out mixed in with them in gingham frames, and at the end comes a folded note with your letter inside (after the date you planned, if there is one). Write one tag per year, in order, or pick the eight years that mattered most; the basket needs three at least.",
        line: { field: "labels", where: "The little tags", text: "year one: the bookcase with two spare screws" },
      },
      {
        template: "the-award",
        heading: "The funny one: a trophy for what they deny",
        brief: "A drum roll, a gold trophy, and a dusty plaque they rub clean to read.",
        body: "On a dark stage they tap for a drum roll and a cymbal, a spotlight finds a gold trophy, then they tap the brass plaque: the view moves in close, and they rub the dust off with a finger to read what the award is for, in up to 64 characters. The room applauds, their name comes up, and then your speech, with any photos you add as the highlights. Give the award for one real habit they would deny.",
        line: { field: "award", where: "What the award is for", text: "Twelve Years of Just Resting My Eyes" },
      },
    ],
    sections: [
      {
        heading: "One memory, told properly",
        body: "Let the letter tell one evening well instead of every year in a hurry: where you were, what one of you said, why it still comes up. A first anniversary can quote the first message. A tenth can say what has not changed.",
      },
      {
        heading: "Timed for when they wake up",
        body: "A paid card can hold off until breakfast: turn on Schedule the reveal in Extras, then set the date, the hour they usually wake up and their time zone. Text it before bed; until that hour, the link shows your name, when it opens and a countdown, but none of the card. You can’t schedule {note:the free note|a free card}, so send it when you want it read, by text, since email can sit unread until lunch.",
      },
      {
        heading: "How to celebrate an anniversary virtually",
        body: "When you are apart, schedule a paid card for the hour you would have sat down to dinner where they are, then call on video as that hour comes around and watch their face while they tap through it. Have the same dinner delivered to both doors, play the song from the card at the same moment, or watch the film from your first date together on the call. Put a plan in the P.S.: the dinner you will have when you land, with the date.",
      },
    ],
    faq: [
      {
        q: "Are these anniversary ecards free?",
        a: "{note:Just one: The Letter, as a note of up to 500 characters with no photos, plus a song if you like; it carries a small “Made with Ethos” line at the foot.|Just one: The Letter, with one to ten photos; it carries a small “Made with Ethos” line at the foot.} Each of the other five is one payment for the template, never a monthly fee; next year you can reuse the design without paying again.",
      },
      { q: "Can I create an anniversary card online for free?", a: "Yes. Open The Letter, put both names on it and {note:keep the note within 500 characters, with no photos but a song if you want one|write the letter and give it one to ten photos}, then publish: what you get is a link to drop into a text or an email, and you pay nothing for it." },
      { q: "How can I create a digital anniversary card?", a: "Choose a card, put both names on it and write {note:your note or letter|your letter}, plus the short words the card asks for: a line for the rose or the moon, an album title, the picnic tags or the award. Add photos and a song wherever there is a place for them. Play it through on your phone, then publish and send the link. {note:A short note on The Letter, with no photos, is free|The Letter is free}; each of the others is a one-time purchase of its design." },
      { q: "Where can I send free anniversary ecards online or by email?", a: "Here: publish {note:the free note|the free Letter} and paste its link into any email or text. Nothing is attached: the card plays straight from the link. Put a sentence of your own in the email as well, or it may read like a notification." },
      { q: "What should I look for in an ecard site?", a: "Four things: whether anything is really free or only a trial, whether the person opening it needs an account or an app, whether it can open at a set hour in their time zone, and whether you pay once or every month. Here, {note:a short note on The Letter, with no photos, costs nothing|The Letter, with one to ten photos, costs nothing}; nobody needs an account or an app to open a card; a paid card can open at a set hour with Schedule the reveal, in Extras; and each design is paid for once." },
      { q: "How do I send an anniversary ecard online?", a: "Publishing gives you the link. Text it, email it, or post it in the chat you always use. For a surprise, print the QR card from the dashboard and leave it by the coffee machine; one scan opens the link on their phone." },
      { q: "Can it arrive on the day of our anniversary?", a: "Yes, if it is a paid card: the Extras panel in the editor has Schedule the reveal, with a date, an hour and their time zone. Open it early and it shows how long is left. {note:The free note|The free Letter} opens as soon as they tap it, so send it that morning." },
      { q: "Will my husband or wife have to download an app?", a: "No. The card is a web page behind the link: it opens in a browser on a phone, a tablet or a laptop, and they never make an account or download anything." },
      { q: "Can I send a virtual anniversary card?", a: "Yes, as a link, and it reaches any country the same way. Send {note:the free note|the free Letter} when you know they are awake, or schedule a paid card to open in their morning. Paper Moon, where the two of you slide toward each other until you hold hands, suits a date spent apart." },
      { q: "What are some good anniversary ecards to send to my wife?", a: "Go by what she likes; the same works for a husband. If she loves a grand gesture: the rose under glass. If she teases you more than she flatters you: the award, the funny one. If there’s a song that’s yours: the record. For a list of small reasons: the picnic. If you would rather just tell her: The Letter{note:, free while it stays a note|, free}." },
      { q: "What are some good ecards for a couple?", a: "For your parents or a couple who are close friends, make one card for both of them and send it where both will see it, so they can open it side by side. Paper Moon suits them best: two paper figures who start far apart on a hill and end up holding hands. The picnic works for a long marriage, with one tag for each chapter of their years together. Put both names where the card asks for a name, and sign it from everyone in your household." },
      { q: "What are some good ecards for anniversary wishes?", a: "Any of the six works if it carries one memory and one plan; the wish goes in the letter, and a shorter version in the card’s short words. For a first anniversary: “A year ago you laughed at my umbrella. Same café on Sunday, my turn to pay.” For a tenth: “Ten years, three addresses, and you still hide the good scissors from me. I’d sign up for ten more.” For your parents’ wedding anniversary: “Thirty-five years, and you two still bring each other coffee in bed. We noticed.” For a couple you are friends with: “Five years and you still argue about how to load the dishwasher. I’m bringing the wine this time.”" },
      { q: "What can I say instead of happy anniversary to a couple?", a: "Name something you have watched them keep doing. “Twenty years of Sunday pancakes, and you two still split the last one.” “Fifteen years, and you still dance to every song at every wedding.” “You taught me that a fight can end with someone making toast.” Put it in the first line of the letter, or cut it down to fit the card’s short words." },
      { q: "What can I do for my anniversary with no money?", a: "Write {note:the free note|the free Letter} about the evening you met, and put a plan in it that costs nothing: walk the route of your first date, cook the first meal you made together, or play the song from your wedding and dance in the living room." },
      { q: "Where can I find a free printable anniversary card in PDF for my wife?", a: "Not as a PDF or a sheet to print. The card itself is the link, because it moves and can play music. What you can print is the QR card, to tuck into flowers or a paper card, so the anniversary ecard opens on their phone when they scan it." },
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
    description: "Tarjetas de aniversario virtuales que se mandan en un enlace: una rosa bajo cristal, un disco en un tocadiscos, un pícnic. Hay una gratis.",
    h1: "Tarjetas de aniversario virtuales con vuestros años dentro",
    label: "Tarjetas de aniversario virtuales",
    hero: {
      line: "Para la fecha desde la que seguís contando.",
      sentence: "{note:La gratuita es La carta, una nota lacrada de hasta 500 caracteres|La gratuita es La carta, una carta lacrada con fotos}; las otras cinco son de pago único y pueden quedarse cerradas hasta el día y la hora que elijas.",
    },
    ideasTitle: "Seis para vuestra fecha",
    craft: "Palabras para la fecha",
    film: "rose-dome",
    lead: [
      "Una tarjeta de aniversario debería guardar algo que solo os ha pasado a ti y a tu pareja. Estas seis son escenas cortas que se van tocando en el móvil: una vela que encender y una rosa bajo cristal, un disco que gira al bajar la aguja, una cesta de pícnic de la que van saliendo, de una en una, las cosas a las que pones etiqueta. Las palabras que importan son tuyas, y también las fotos y la canción si la tarjeta tiene sitio para ellas; toda la tarjeta viaja en un solo enlace, que mandas en un mensaje o un correo.",
      "{note:No pagas nada por La carta mientras sea una nota corta, de 500 caracteres o menos y sin fotos, con canción si quieres.|No pagas nada por La carta con entre una y diez fotos.} Por cada una de las otras cinco pagas una vez, sin suscripción que cancelar después, y el diseño sigue siendo tuyo, también para la tarjeta del año que viene. Prueba la tarjeta con tus palabras y tus fotos antes de pagar, y a quien la recibe abrirla no le cuesta nada.",
    ],
    ideas: [
      {
        template: "the-letter",
        heading: "La gratis: una carta sellada con lacre",
        brief: "Un toque rompe el lacre y tus palabras aparecen escritas a mano.",
        body: "Un lacre cierra el sobre. Un toque lo rompe y {note:una nota que no pasa de 500 caracteres|tu carta} aparece escrita a mano, fechada el día en que la abren. Puedes poner debajo una canción de la biblioteca o tu propio archivo, o una canción de verdad que suena con un toque. Di algo que solo reconozca esa persona y termina con el plan, con el día.",
        line: { field: "freeNote", where: "La nota entera", text: "Feliz aniversario. Hace seis años perdiste el último tren a propósito y me acompañaste a casa bajo la lluvia, y todavía me alegro de que lo perdieras. He reservado el sábado en el sitio donde nunca hay aparcamiento. Ponte el jersey verde." },
      },
      {
        template: "rose-dome",
        heading: "Una rosa bajo cristal y una vela encendida",
        brief: "Se enciende la vela, se levanta el cristal, se toca la rosa y aparece tu frase.",
        body: "Una rosa roja bajo una campana de cristal, en una mesa junto a una ventana de noche, con una vela al lado. Se enciende la vela, se levanta el cristal con un toque o deslizándolo hacia arriba y se toca la rosa: caen unos pétalos. Su nombre aparece sobre la ventana en letras pequeñas y espaciadas, tu frase debajo con hasta 44 caracteres, y luego tu carta a la luz de la vela con hasta seis fotos. Pon los años en la frase.",
        line: { field: "line", where: "Tu frase", text: "siete años y aún me sirves primero a mí" },
      },
      {
        template: "paper-moon",
        heading: "Dos figuras de papel que se encuentran",
        body: "Una tarde de papel recortado en un marco color crema: una luna, un árbol de corazones y vuestras dos figuras, cada una en un extremo de una colina roja. Se tira de una pestaña de papel bajo la ventana y os vais acercando hasta daros la mano. La luna se enciende, bajan corazones colgados de hilos y tu frase se escribe a mano bajo la ventana, con hasta 48 caracteres. Si estáis lejos, pon en la frase la distancia o la diferencia horaria.",
        line: { field: "line", where: "La frase bajo la ventana", text: "a nueve horas, y sigue siendo nuestro día" },
      },
      {
        template: "vinyl",
        heading: "Un álbum con vuestro propio título",
        body: "Un disco en una estantería con vuestros nombres encima. Un toque baja la aguja y el disco gira, al ritmo de una canción de la biblioteca o de tu propio archivo si añades uno; si eliges una canción de verdad, el disco gira sin ella y la canción suena cuando la tocan. Debajo hay una caja con tus fotos como portadas de discos, de una a doce, con tus pies de foto, y tu carta va impresa en el libreto. Ponle al disco un título que solo entendáis tu pareja y tú, con hasta 40 caracteres.",
        line: { field: "album", where: "Título del disco", text: "Bailes en la cocina, de 2019 a hoy" },
      },
      {
        template: "picnic",
        heading: "Una cesta de pícnic, un año por etiqueta",
        body: "Una cesta de pícnic sobre una manta de cuadros. Al tocarla se levanta la tapa; después, con cada toque sale una cosa, primero las fresas, cada una con una etiqueta tuya escrita a mano (de tres a ocho, de hasta 48 caracteres). Tus fotos van saliendo mezcladas con ellas en marcos de cuadros, y al final sale una nota doblada con tu carta dentro (después de la cita que hayas planeado, si la hay). Escribe una etiqueta por año, en orden (tres como mínimo), o elige los ocho años que más cuentan.",
        line: { field: "labels", where: "Las etiquetas", text: "año uno: la estantería y dos tornillos de sobra" },
      },
      {
        template: "the-award",
        heading: "La divertida: un trofeo por lo que nunca admitiría",
        brief: "Un redoble, un trofeo de oro y una placa con polvo que se frota para leerla.",
        body: "En un escenario a oscuras un toque trae el redoble y el platillo, un foco ilumina un trofeo de oro y luego se toca la placa de latón: la vista se acerca y se frota el polvo con el dedo para leer el motivo del premio, con hasta 64 caracteres. El público aplaude, aparece su nombre y llega tu discurso, con las fotos que añadas como los mejores momentos. Dale el premio por una costumbre real que nunca reconocería.",
        line: { field: "award", where: "El motivo del premio", text: "Doce años de «no duermo, descanso la vista»" },
      },
    ],
    sections: [
      {
        heading: "Un recuerdo, bien contado",
        body: "Deja que la carta cuente bien una sola tarde en vez de todos los años con prisa: dónde estabais, qué os dijisteis, por qué todavía sale cuando habláis. En el primer aniversario puedes citar el primer mensaje. En el décimo, lo que no ha cambiado.",
      },
      {
        heading: "Para cuando se despierte",
        body: "Si es de pago, la tarjeta puede quedarse cerrada hasta el desayuno: activa Programar la apertura en Extras y dale la fecha, la hora a la que suele despertarse y su zona horaria. Envía el enlace antes de acostarte; hasta esa hora, el enlace enseña tu nombre, cuándo se abre y una cuenta atrás, pero nada de la tarjeta. {note:La nota gratuita|La tarjeta gratuita} no se programa, así que mándala cuando quieras que se lea, mejor por mensaje, que el correo puede quedarse sin abrir hasta mediodía.",
      },
      {
        heading: "Cómo celebrar un aniversario a distancia",
        body: "Si estáis lejos, programa una tarjeta de pago para la hora de allí en que os habríais sentado a cenar, y llamad por vídeo en ese momento: le verás la cara mientras la abre. Pedid la misma cena a domicilio, cada casa la suya, poned a la vez la canción de la tarjeta o ved en la llamada la película de vuestra primera cita. Pon un plan en la posdata: la cena a la que iréis cuando aterrices, con la fecha.",
      },
    ],
    faq: [
      {
        q: "¿Son gratis estas tarjetas de aniversario?",
        a: "{note:Una sí: La carta, como nota de hasta 500 caracteres y sin fotos, con una canción si quieres y un pequeño «Hecho con Ethos» al pie.|Una sí: La carta, con entre una y diez fotos y un pequeño «Hecho con Ethos» al pie.} Cada una de las otras cinco es un pago por la plantilla, nunca una cuota; el año que viene puedes reutilizar el diseño sin pagar otra vez.",
      },
      { q: "¿Puedo hacer una tarjeta de aniversario online gratis?", a: "Sí. Abre La carta, pon los dos nombres y {note:escribe hasta 500 caracteres, sin fotos, y con canción si te apetece|escribe la carta y ponle de una a diez fotos}. Publícala y te queda un enlace listo para un mensaje o un correo, sin pagar nada." },
      { q: "¿Cómo se hace una tarjeta de aniversario digital?", a: "Escoge una tarjeta, pon los dos nombres y escribe {note:tu nota o tu carta|tu carta}, más las palabras cortas que pida la tarjeta: la frase de la rosa o de la luna, el título del disco, las etiquetas del pícnic o el premio. Añade fotos y una canción allí donde haya hueco. Mírala entera en el móvil, publica y manda el enlace. {note:Una nota corta en La carta, sin fotos, es gratis|La carta es gratis}; las demás se compran una vez y el diseño sigue siendo tuyo." },
      { q: "¿Dónde mando gratis una felicitación de aniversario por correo?", a: "Publica {note:la nota gratis|la carta gratis} y pega su enlace en cualquier correo. No va nada adjunto: la tarjeta se abre desde el propio enlace. Añade una frase tuya en el correo; sin ella, puede parecer una notificación." },
      { q: "¿Qué miro al elegir una web de tarjetas virtuales?", a: "Cuatro cosas: si hay algo gratis de verdad o solo una prueba, si quien la recibe necesita una cuenta o una app, si se puede abrir a una hora fijada en su zona horaria y si pagas una vez o cada mes. Aquí, {note:una nota corta en La carta, sin fotos, no cuesta nada|La carta, con entre una y diez fotos, no cuesta nada}; nadie necesita cuenta ni app para abrir una tarjeta; las de pago pueden abrirse a la hora que fijes con «Programar la apertura», en Extras, y cada diseño se paga una vez." },
      { q: "¿Cómo se manda una tarjeta de aniversario virtual?", a: "Al publicarla tienes el enlace; pásalo por mensaje o por correo, o déjalo en vuestro chat de siempre. Si quieres que sea una sorpresa, imprime la tarjeta QR desde el panel y déjala junto a la cafetera; basta escanearla para abrir el enlace en su móvil." },
      { q: "¿Puede llegar justo el día del aniversario?", a: "Sí, si es de pago: «Programar la apertura», en Extras, deja fijar la fecha y la hora de su zona horaria. Si se abre antes, enseña cuánto falta. {note:La nota gratis|La carta gratis} se abre en cuanto la tocan, así que mándala esa misma mañana." },
      { q: "¿Tu pareja necesita una app para abrirla?", a: "No. La tarjeta es una página web a la que lleva el enlace: la ve en el móvil, en una tableta o en el ordenador, sin descargar nada ni hacerse una cuenta." },
      { q: "¿Puedo mandar una tarjeta virtual de aniversario si vivimos lejos?", a: "Sí, y el enlace llega igual a cualquier país. Manda {note:la nota gratis|la carta gratis} cuando sepas que allí ya es de día, o programa una tarjeta de pago para que se abra cuando se levante. Luna de papel, donde os vais acercando hasta daros la mano, va bien para una fecha a distancia." },
      { q: "¿Qué tarjeta de aniversario elijo para mi pareja?", a: "Según la persona. A quien le gustan los grandes gestos: la rosa bajo cristal. A quien se ríe de ti más de lo que te piropea: el premio, la divertida. Si tenéis una canción: el disco. Para una lista de pequeñas razones: el pícnic. Si prefieres decírselo sin más: La carta{note:, gratis mientras sea una nota|, gratis}." },
      { q: "¿Qué tarjeta de aniversario mando a una pareja?", a: "A tus padres o a una pareja amiga, mándales una sola tarjeta al chat que comparten, para que la abran a la vez. Luna de papel es la que mejor les va: dos figuras de papel que empiezan lejos en una colina y acaban de la mano. El pícnic sirve para un matrimonio largo, con una etiqueta por cada etapa de su vida en pareja. Pon los dos nombres donde la tarjeta pide un nombre y firma la carta con el nombre de cada persona de tu casa." },
      { q: "¿Cómo felicitar un aniversario por escrito?", a: "Con un recuerdo y un plan. Para el primero: «Hace un año te reíste de mi paraguas. El domingo, mismo café, y esta vez pago yo». Para el décimo: «Diez años, tres casas, y todavía me escondes las tijeras buenas. Firmo diez más». Para el aniversario de boda de tus padres: «Treinta y cinco años y seguís llevándoos el café a la cama. Nos hemos fijado». Para una pareja amiga: «Cinco años y todavía discutís cómo se carga el lavavajillas. Esta vez el vino lo llevo yo»." },
      { q: "¿Qué decir en vez de feliz aniversario a una pareja?", a: "Algo que les hayas visto seguir haciendo. «Veinte años de tortitas los domingos, y todavía os repartís la última». «Quince años y seguís bailando todas las canciones en todas las bodas». «Me enseñasteis que una discusión puede acabar con alguien haciendo tostadas». Ponlo en la primera línea de la carta, o recórtalo para que quepa en las palabras cortas de la tarjeta." },
      { q: "¿Qué hago para nuestro aniversario sin dinero?", a: "Escribe {note:la nota gratis|la carta gratis} sobre la tarde en que os conocisteis y mete dentro un plan que no cueste nada: repetir el paseo de la primera cita, volver a hacer la primera cena que cocinasteis en casa o poner la canción de la boda y bailar en el salón." },
      { q: "¿Hay tarjetas de aniversario para imprimir gratis en PDF?", a: "No como PDF ni como hoja para imprimir: la tarjeta es el enlace, porque se mueve y puede sonar. Lo que sí se imprime es la tarjeta QR, para meterla en un ramo o en una tarjeta de papel, y al escanearla la felicitación se abre en su móvil." },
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
