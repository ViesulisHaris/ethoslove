# Draft: /gifts/birthday-ecards (not published: held twice, 9/10/9 on 2026-12-02 and 9/9/8 on 2026-12-04)

Panel-reviewed over ten rounds (docs/ecards/reviews/birthday-ecards.json). The block below has every fix the last round asked for and passes every ecard test except "is marked done in the queue", which passes once the queue entry is marked done. Copy the block into `src/content/ecards/pages/birthday-ecards.ts`, set `added` to the day it goes out, add it to `src/content/ecards/index.ts`, run the checks and a fresh panel.

```ts
import type { EcardPage } from "../types";

export const page: EcardPage = {
  slug: "birthday-ecards",
  added: "YYYY-MM-DD",
  occasion: "birthday",
  photo: "p3",
  cover: "front-page",
  en: {
    title: "Happy Birthday Ecards: Funny, Animated, One Free",
    description: "Happy birthday ecards that open on a phone, one of them free: a newspaper front page about them, stickers to slap, a court of cats. Each has a line to copy.",
    h1: "Birthday ecards that start with a tap",
    label: "Birthday ecards",
    hero: {
      line: "An animated birthday card they tap, scratch, pop or scroll through.",
      sentence: "Write any of these on your phone and send it as a single link. The Letter is free, and a paid one can stay shut until midnight.",
    },
    ideasTitle: "Seven to send today",
    craft: "Before you press send",
    film: "sticker-bomb",
    lead: [
      "A birthday ecard used to be a cartoon in an email. These seven are small animated scenes that open on a phone with your words inside: a front page about them, a page they cover in stickers, a court of cats, a chat that types itself out. You write the words, add photos and a song where the card takes them, and send one link by text, email or the group chat.",
      "{note:One is free: The Letter, as a short note of up to 500 characters with a song.|One of these is free: The Letter.} The other six are paid once, when you publish, with no subscription needed, and after that the design is yours for good. Make it from start to finish and play it through before you decide. A paid card can also be set to open at midnight on the day.",
    ],
    ideas: [
      {
        template: "the-letter",
        heading: "The free one: a birthday note under a seal",
        body: "There is an envelope on a desk, twine around it and your initial pressed into the seal. One tap there and the twine goes, the flap lifts and the letter opens out, carrying the date they open it. Under “Dear” and their name, {note:your note of up to 500 characters|your letter} types itself out, with music from the library under it or {note:30 seconds of a real song|a real song} they tap to hear.{note: The free note is words and a song, with no photos.|} Instead of a list of wishes, tell them what happened on their last birthday and what you have planned for this one.",
        line: { field: "freeNote", where: "The whole note", text: "Happy birthday. Last year you spent it carrying boxes into the new place and still made pancakes for everyone who helped. This year the only thing you’re lifting is a fork. Breakfast out on Sunday at eleven, my treat." },
      },
      {
        template: "front-page",
        heading: "A newspaper where they are the only story",
        body: "A folded newspaper waits on a table by some glasses, a pen and a coffee cup. One tap opens it into a front page: The Daily and their name on the masthead unless you rename the paper, today’s date, your headline in capitals, a lead photo with its caption and your message set as the story. Then the weather (sunny, with a 100% chance of cake, unless you write your own), up to eight classified ads and a horoscope if you write one. Make the headline a small failing everyone who knows them has seen, reported dead straight.",
        line: { field: "headline", where: "The headline", text: "Maya, 35, leaves the house without her keys three times a week" },
      },
      {
        template: "sticker-bomb",
        heading: "Twelve taps, twelve stickers, then the card",
        body: "An empty page with one line on it: their name and an order to slap some stickers. Each tap slaps one down right under their finger: cats in shark hats, a hamster with cake, your photos as polaroids, and under some a label-maker strip of up to 28 characters, written by you. After the twelfth comes confetti and a button to read the card, which slides up in handwriting. Fill the strips with the jokes only your group gets.",
        line: { field: "labels", where: "One of the label-maker strips", text: "texts back in 4 to 6 weeks" },
      },
      {
        template: "the-council",
        heading: "The funny one: a court of cats passes sentence",
        body: "A bench of cats hears the case against the birthday person. The charge is yours to write. They tap through the hearing: the cats read out your findings, up to six of 90 characters, then the ruling comes with a rubber stamp, guilty, approved, certified icon or pardoned, as you choose. Your photos go in as exhibits, up to six, and the full ruling is your letter. For a birthday, charge them with the year they just had.",
        line: { field: "charge", where: "The charge", text: "a whole year of “I’ll call you back”" },
      },
      {
        template: "text-thread",
        heading: "Their phone lights up with your messages",
        body: "Three messages from you land on their lock screen, the last one saying you made them something. They tap, the chat opens, and your messages arrive one by one, typing dots between them and a small pop as each lands, with a photo wherever you typed [photo], up to twelve. Your name is in the header and your letter is the final message. Keep the first lines as ordinary as a real text, so the last one lands.",
        line: { field: "lines", where: "The first message of the chat", text: "it’s 12:01 and I wanted to be the first" },
      },
      {
        template: "scratch-card",
        heading: "The present, under the foil of the last card",
        body: "A ticket lies on a counter with a coin beside it and their name printed on it. They tap to begin and rub the foil off each card with a finger; when it clears, confetti bursts and one of your photos shows with its caption, up to twelve of them. Then a last card carries your big line, up to 60 characters, with your message under it. Put the actual present there, written as plainly as a booking.",
        line: { field: "finalTitle", where: "The big line on the last card", text: "Saturday, 10 a.m.: the pottery class you keep mentioning" },
      },
      {
        template: "balloons",
        heading: "Balloons to pop, with your photos inside",
        body: "Balloons float up into the room under their age in gold foil numbers. Their name is handwritten on the wall, and the numbers show if you add the age. Bunting spells out a line of yours, one letter to a pennant, up to 24. Each balloon with a photo drops it as a captioned polaroid when they pop it, up to eight; two or three others burst into confetti. The biggest waits until no others are left, and it is holding your letter. Leave their name on the wall and give the bunting the joke.",
        line: { field: "banner", where: "The bunting", text: "30 and in bed by ten" },
      },
    ],
    sections: [
      {
        heading: "Which card for which person",
        body: "Someone who laughs at themselves gets the front page or the court of cats. A group of friends that lives in one chat gets the stickers, with labels only they understand. Someone far away gets the text thread, because it looks like the conversation you already have. Someone who swears they want no fuss gets the balloons: they pop them and your photos fall out. Then add one thing nobody else would think to mention.",
      },
      {
        heading: "Make it open at midnight",
        body: "Most birthday messages arrive after breakfast, so the one that opens at midnight is the first on their phone. A paid card can wait for that hour: under Extras in the editor, turn on Schedule the reveal, then pick the day and hour, in the time zone they will be in. Send the link the evening before; until then it shows a countdown.",
      },
      {
        heading: "Sending it by text or in the group chat",
        body: "Paste the link into a text, an email or the group chat, and everyone in it can open it. It opens in the browser with nothing to install. Print the QR code as well if there is a paper card or a present to tuck it into, and pointing a phone camera at it brings up the same card.",
      },
    ],
    faq: [
      {
        q: "Are there really free birthday ecards here?",
        a: "{note:One is: The Letter as a short note, up to 500 characters with a song and a small “Made with Ethos” footer.|One is: The Letter, with a small “Made with Ethos” footer.} The other six are paid for once, with no subscription needed, and you keep the design after that. You can finish the card and play it through before paying.",
      },
      { q: "How do I make a virtual birthday card for free?", a: "Open The Letter, put their name on it and {note:write a note of up to 500 characters, then pick a song|write your letter and add at least one photo}. Publish, and you get the link to send by text, email or chat. You can also build any of the other six and watch it in full before deciding whether to pay." },
      { q: "Where can I find free birthday wishes?", a: "Right here, free to copy whether or not you make a card. Each of the seven cards above has a line to borrow, and here are three more: “Happy birthday to the one person who knows my coffee order and my mother’s birthday.” “Happy birthday. I still owe you a pizza and a rematch from the game night you won by cheating.” “Another year of remembering everyone else’s birthday. Today it’s yours.” Change one detail to something only you know, and it reads as yours." },
      { q: "Can you send a birthday ecard by email or text?", a: "Yes. Publish it and you get one link. Paste it into a text, a chat app or an email, and they tap it to open the card. You also get a QR code to print for the inside of a paper card." },
      { q: "Can I send a free ecard without signing up?", a: "Not quite: you can make the whole card and watch it with no account, but to send {note:the free note|The Letter free} you sign in with your email; for a paid card, your account is made from the email you give at checkout. The person who gets it signs up for nothing: they just open the link." },
      { q: "Can a birthday ecard arrive on the day, at midnight?", a: "Yes. Any card arrives the moment you send the link; to have one open by itself at midnight, use a paid card. Open Extras in the editor, turn on Schedule the reveal, and pick the day, the hour and the time zone they are in. Until then it shows a countdown." },
      { q: "How do I write a funny birthday card?", a: "Tease them about something they already laugh at themselves: the plant they keep killing, the alarm they snooze five times. Say it with a straight face and keep it to one joke. The front page and the court of cats are built for exactly that. For example: “Every week this year you’ve said you’ll start running on Monday. The shoes still have the tags on.”" },
      { q: "What images work best in a birthday ecard?", a: "The scene comes with the card, so the images you choose are your own photos. Pick unposed ones from this year: a blurry night out, the trip that went wrong, them asleep on the couch. Put the one that makes them laugh first, and save for the end the one that makes them pick up the phone." },
      { q: "Are these animated birthday cards videos?", a: "No. Each is a page that plays in their browser as they tap through it, not a file to download, which is why it travels as a link that opens from any chat. For a clip to post, record your screen as you tap through it." },
      { q: "Does the person need an app to open it?", a: "No. The link opens it in whatever browser their phone or computer already has, and so does the QR code. There is nothing to sign up for." },
      { q: "What should I write to make them feel special on their birthday?", a: "One thing from this year that only the two of you know about, then what you hope the next year holds for them. A joke works best when it is one they already tell about themselves. For example: “The week the car died, you drove me to work at six every morning and never once brought it up. I hope this year someone does that for you.” Each card above has a line you can borrow." },
    ],
    related: [
      { href: "/occasions/birthday", label: "Birthday gift ideas" },
      { href: "/gifts/interactive-birthday-card", label: "Interactive birthday cards" },
      { href: "/gifts/virtual-birthday-cake", label: "Virtual birthday cakes" },
      { href: "/digital-cards", label: "Digital cards" },
    ],
  },
  es: {
    title: "Tarjetas de cumpleaños virtuales, una gratis",
    description: "Tarjetas de cumpleaños virtuales para el móvil, una de ellas gratis: una portada de periódico sobre quien cumple, stickers que pegar, un tribunal de gatos.",
    h1: "Tarjetas de cumpleaños virtuales y animadas que empiezan con un toque",
    label: "Tarjetas de cumpleaños virtuales",
    hero: {
      line: "Una tarjeta animada para tocar, rascar, reventar globos o leer como un chat.",
      sentence: "La escribes desde el móvil y la mandas en un solo enlace. La carta es gratis, y una de pago puede seguir cerrada hasta medianoche.",
    },
    ideasTitle: "Siete para mandar hoy",
    craft: "Antes de darle a enviar",
    film: "sticker-bomb",
    lead: [
      "Una tarjeta de cumpleaños virtual solía ser un dibujo en un correo. Estas siete son pequeñas escenas animadas que se abren en el móvil con tus palabras dentro: una portada de periódico sobre quien cumple, una página que se llena de stickers, un tribunal de gatos, un chat que se escribe solo. Tú escribes, añades fotos y una canción donde la tarjeta las admite, y mandas un enlace por mensaje, por correo o al chat del grupo.",
      "{note:Una es gratis: La carta, como nota corta de hasta 500 caracteres con una canción.|Una de ellas es gratis: La carta.} Las otras seis se pagan una sola vez, al publicar, sin necesidad de suscripción, y a partir de ahí el diseño es tuyo para siempre. Hazla de principio a fin y mírala entera antes de decidir. Una tarjeta de pago puede programarse, además, para abrirse justo a medianoche, cuando empieza su cumpleaños.",
    ],
    ideas: [
      {
        template: "the-letter",
        heading: "La gratis: una nota de cumpleaños bajo un sello",
        body: "Sobre un escritorio hay un sobre con cordel y un sello con tu inicial. Basta un toque en el sello: el cordel cae, sube la solapa y aparece la carta, fechada el mismo día en que la abre. Debajo de su nombre, {note:tu nota de hasta 500 caracteres|tu carta} aparece letra a letra, con música de la biblioteca acompañándola o {note:30 segundos de una canción de verdad|una canción de verdad} que escucha con un toque.{note: La nota gratis lleva palabras y canción, sin fotos.|} En vez de una lista de deseos, cuéntale qué pasó en su último cumpleaños y qué tienes preparado para este.",
        line: { field: "freeNote", where: "La nota entera", text: "Feliz cumpleaños. El año pasado te tocó subir cajas a la casa nueva y aun así hiciste tortitas para toda la gente que vino a ayudar. Este año lo único que vas a levantar es el tenedor. El domingo desayunamos fuera a las once, invito yo." },
      },
      {
        template: "front-page",
        heading: "Un periódico donde la única noticia es quien cumple",
        body: "Un periódico doblado espera en una mesa junto a unas gafas, un boli y una taza de café. Con un toque se abre en una portada: en la cabecera, «El Diario de» y su nombre, salvo que le pongas otro, la fecha de hoy, tu titular en mayúsculas, una foto principal con su pie y tu mensaje contado como la noticia. Luego, el tiempo (soleado, con un 100 % de probabilidad de tarta, si no escribes otro), hasta ocho anuncios clasificados y un horóscopo, si lo escribes. Pon en el titular un pequeño desastre que todo su entorno ha visto, contado muy en serio.",
        line: { field: "headline", where: "El titular", text: "Maya, 35 años, sale de casa sin llaves tres veces por semana" },
      },
      {
        template: "sticker-bomb",
        heading: "Doce toques, doce stickers y luego la tarjeta",
        body: "Una página vacía con una sola frase: su nombre y la orden de pegar unos stickers. Cada toque pega uno justo bajo el dedo: gatos con gorro de tiburón, un hámster con tarta, tus fotos en forma de polaroid y, debajo de algunos, una tira de rotuladora con tus palabras, de hasta 28 caracteres. Con el último salta el confeti y aparece un botón para leer la tarjeta, que sube escrita a mano. Llena las tiras de bromas que solo pilla vuestro grupo.",
        line: { field: "labels", where: "Una de las tiras de rotuladora", text: "contesta en 4-6 semanas" },
      },
      {
        template: "the-council",
        heading: "La divertida: un tribunal de gatos dicta sentencia",
        body: "Un tribunal de gatos juzga a quien cumple años. El cargo lo escribes tú. La vista avanza con cada toque: los gatos leen tus conclusiones, hasta seis de 90 caracteres, y luego llega la sentencia con un sello de goma, culpable, visto bueno, icono certificado o indulto, a tu elección. Tus fotos entran como pruebas, hasta seis, y la sentencia completa es tu carta. En un cumpleaños, el cargo puede ser el año entero.",
        line: { field: "charge", where: "El cargo", text: "un año entero de «luego te llamo»" },
      },
      {
        template: "text-thread",
        heading: "Su móvil se enciende con tus mensajes",
        body: "Tres mensajes tuyos llegan a su pantalla de bloqueo, y el último dice que le has hecho algo. Con un toque se abre el chat y tus mensajes llegan uno a uno, con los puntitos de «escribiendo» entre ellos y un pequeño pop al llegar, y una foto donde hayas escrito [photo], hasta doce. Tu nombre va en la cabecera y tu carta es el último mensaje. Que los primeros sean tan normales como un mensaje de verdad; así el último le pilla por sorpresa.",
        line: { field: "lines", where: "El primer mensaje del chat", text: "son las 00:01 y quería felicitarte antes que nadie" },
      },
      {
        template: "scratch-card",
        heading: "El regalo, bajo el metalizado de la última tarjeta",
        body: "Un rasca y gana espera en un mostrador, con una moneda al lado y su nombre impreso. Se toca para empezar y se rasca la capa metalizada de cada tarjeta con el dedo; cuando se ve lo que hay debajo, salta el confeti y aparece una de tus fotos con su pie, hasta doce. Luego, una última tarjeta lleva tu frase grande, de hasta 60 caracteres, con tu mensaje debajo. Pon ahí el regalo de verdad, escrito tan claro como una reserva.",
        line: { field: "finalTitle", where: "La frase grande de la última tarjeta", text: "Sábado, 10:00: el taller de cerámica del que tanto hablas" },
      },
      {
        template: "balloons",
        heading: "Globos que reventar, con tus fotos dentro",
        body: "Los globos suben flotando a la habitación, bajo su edad en números dorados. Su nombre va escrito a mano en la pared, y los números salen si añades la edad. Una guirnalda deletrea una frase tuya, una letra por banderín, hasta 24. Cada globo con foto la suelta al reventar, como una polaroid con su pie, hasta ocho; otros dos o tres solo sueltan confeti. El más grande espera a que no quede ninguno y es el que guarda tu carta. Deja su nombre en la pared y pon la broma en los banderines.",
        line: { field: "banner", where: "Los banderines", text: "30 y a la cama a las 10" },
      },
    ],
    sections: [
      {
        heading: "Qué tarjeta para quién",
        body: "A quien sabe reírse de sus cosas, la portada o el tribunal de gatos. A una pandilla que vive en un chat, los stickers, con tiras que nadie más entiende. A quien está lejos, el hilo de mensajes, porque se parece a la conversación que ya tenéis. A quien jura que no quiere fiesta, los globos: los revienta y caen tus fotos. Y añade algo que a nadie más se le ocurriría.",
      },
      {
        heading: "Que se abra a medianoche",
        body: "Casi todas las felicitaciones llegan después del desayuno, así que la que se abre a medianoche es la primera en su móvil. Una tarjeta de pago puede esperar a esa hora: en Extras, dentro del editor, activa «Programar la apertura» y fija el día y la hora, en la zona horaria donde esté. Manda el enlace la víspera; hasta entonces muestra una cuenta atrás.",
      },
      {
        heading: "Mandarla por mensaje o al chat del grupo",
        body: "Pega el enlace en un mensaje, en un correo o en el chat del grupo, y cualquiera que lo reciba puede abrirla. Se abre en el navegador sin instalar nada. Imprime también el código QR si hay una tarjeta de papel o un regalo donde meterlo, y basta con apuntar la cámara del móvil para ver la misma tarjeta.",
      },
    ],
    faq: [
      {
        q: "¿De verdad hay tarjetas de cumpleaños virtuales gratis?",
        a: "{note:Una sí: La carta como nota corta, de hasta 500 caracteres, con una canción y un pequeño pie que dice «Hecho con Ethos».|Una sí: La carta, con un pequeño pie que dice «Hecho con Ethos».} Las otras seis tienen un único pago, sin necesidad de suscripción, y el diseño se queda contigo. Puedes terminar la tarjeta y verla de principio a fin antes de pagar.",
      },
      { q: "¿Cómo hago una tarjeta de cumpleaños virtual gratis?", a: "Abre La carta, pon su nombre y {note:escribe una nota de hasta 500 caracteres y elige una canción|escribe tu carta y añade al menos una foto}. Al publicar recibes el enlace para mandarla por mensaje, correo o chat. Las otras seis también puedes montarlas y verlas enteras antes de decidir si pagas." },
      { q: "¿Dónde encuentro felicitaciones de cumpleaños gratis?", a: "Aquí mismo, para copiar hagas o no una tarjeta. Cada una de las siete de arriba trae una frase, y aquí van tres más: «Feliz cumpleaños a la única persona que sabe cómo tomo el café y cuándo es el cumpleaños de mi madre.» «Feliz cumpleaños. Te debo una pizza y la revancha de aquella noche de juegos que ganaste haciendo trampas.» «Otro año acordándote del cumpleaños de todo el mundo. Hoy te toca a ti.» Cambia un detalle por algo que solo sepas tú, y sonará a ti." },
      { q: "¿Se puede mandar una tarjeta de cumpleaños por correo o por mensaje?", a: "Sí. Al publicarla recibes un enlace. Pégalo en un mensaje, una app de chat o un correo, y con un toque se abre la tarjeta. Además te llevas un código QR para imprimir y guardar dentro de una tarjeta de papel." },
      { q: "¿Se puede mandar una tarjeta gratis sin registrarse?", a: "No del todo: puedes montar la tarjeta entera y verla sin cuenta, pero para mandar {note:la nota gratis|La carta gratis} inicias sesión con tu correo; en una de pago, la cuenta se crea con el correo que das al pagar. Quien la recibe no tiene que registrarse en nada: solo abre el enlace." },
      { q: "¿Puede llegar el día de su cumpleaños, a medianoche?", a: "Sí. Cualquier tarjeta llega en cuanto mandas el enlace; para que se abra sola a medianoche, usa una de pago. Abre Extras en el editor, activa «Programar la apertura» y elige el día, la hora y la zona horaria donde esté. Hasta entonces muestra una cuenta atrás." },
      { q: "¿Cómo se escribe una tarjeta de cumpleaños divertida?", a: "Tómale el pelo con algo de lo que ya se ríe: la planta que siempre se le muere, la alarma que pospone cinco veces. Dilo muy en serio, y con una broma basta. La portada y el tribunal de gatos están hechos justo para eso. Por ejemplo: «Llevas todo el año diciendo que empiezas a correr el lunes. Las zapatillas siguen con la etiqueta.»" },
      { q: "¿Qué imágenes quedan mejor en una tarjeta de cumpleaños?", a: "La escena viene con la tarjeta, así que las imágenes que eliges son tus fotos. Elige fotos de este año y sin posar: una noche borrosa, el viaje que salió mal, una siesta en el sofá. Pon primero la que hace reír y deja para el final la que hace que te llame." },
      { q: "¿Estas tarjetas animadas son vídeos?", a: "No. Cada una es una página que se mueve en su navegador a medida que la toca, no un archivo que descargar, y por eso viaja como un enlace que se abre desde cualquier chat. Si quieres un vídeo para publicar, graba la pantalla mientras la recorres." },
      { q: "¿Hace falta una app para abrirla?", a: "No. El enlace la abre en el navegador que ya tenga su móvil u ordenador, igual que el código QR, y no hay que crearse ninguna cuenta." },
      { q: "¿Qué escribir en una tarjeta de cumpleaños para que se sienta especial?", a: "Algo de este año que nadie más sabe, y luego lo que le deseas para el año que empieza. Una broma funciona mejor si ya es suya, de las que cuenta sin que nadie le pregunte. Por ejemplo: «La semana que se me murió el coche me llevaste al trabajo a las seis cada mañana y nunca me lo echaste en cara. Ojalá este año alguien haga eso por ti.» Cada tarjeta de arriba trae una frase para copiar." },
    ],
    related: [
      { href: "/occasions/birthday", label: "Ideas de regalo de cumpleaños" },
      { href: "/gifts/interactive-birthday-card", label: "Tarjetas de cumpleaños interactivas" },
      { href: "/gifts/virtual-birthday-cake", label: "Tartas de cumpleaños virtuales" },
      { href: "/digital-cards", label: "Tarjetas digitales" },
    ],
  },
};
```
