# Draft: /gifts/thank-you-ecards (held 2027-01-01, not published)

Panel-reviewed over five rounds on 1 Jan 2027 (docs/ecards/reviews/thank-you-ecards.json): 9/8/7, 9/9/7, 9/9/7, 10/10/7, 7/9/7. The fact-checker gave 10 in round 4; round 5 found The Toast's photos overstated (only the first six rise in the bubbles, `src/templates/the-toast/Template.tsx:276`; all of them, up to eight, show after the speech), now fixed below. The searcher gave 10 in round 4; round 5 asked for "Will I know when they open it?", now a FAQ (the first-open email, `src/app/api/gift/[shortId]/view/route.ts:74`, `src/lib/email/notify.ts:104-115`, and the reaction email, `notify.ts:119`). The reader stayed at 7, each round with new echoes of the six sibling pages; round 5's points (the Letter, award, lead, sign-up, digital-card and scheduling wording, the toast body repeating its brief, "stem by stem" five times, Spanish "sus pies", "se toca", "un familiar mayor") are all applied below. With the page in the index, this exact text passed every ecard test (352) and the type check; lint, `npm run test` and the build passed on the round-4 text (both languages, 8 sitemap mentions). Copy the block into `src/content/ecards/pages/thank-you-ecards.ts`, set `added` to the day it goes out, add `import { page as thankYouEcards } from "./pages/thank-you-ecards";` and `thankYouEcards` at the end of `PAGES` in `src/content/ecards/index.ts`, mark the queue entry done, run the checks and a fresh panel.

```ts
import type { EcardPage } from "../types";

export const page: EcardPage = {
  slug: "thank-you-ecards",
  added: "YYYY-MM-DD",
  photo: "p1",
  cover: "bouquet",
  en: {
    title: "Thank You Ecards, One Free: Flowers, a Toast, a Trophy",
    description: "Thank you ecards to text or email as one link, no app needed. One is free and five are paid once: a bouquet built stem by stem, a jar of notes, a trophy.",
    h1: "Thank you ecards that say what for",
    label: "Thank you ecards",
    hero: {
      line: "A borrowed drill, a lost Saturday, and curtains that finally hang straight.",
      sentence: "{note:The Letter is free as a short note of up to 500 characters|The Letter is free, photos included}; each of the other five is bought once and kept for good, and whichever you pick goes out as a link.",
    },
    ideasTitle: "Six ways to say thanks",
    craft: "Thanks with the details in",
    film: "the-award",
    lead: [
      "A thank-you works when it names the thing: the afternoon they spent clearing your gutters, the soup left on the doorstep, the reference written in one evening. These six cards hold that sentence inside a short scene that moves on as they tap, tilt or shake their phone: a bouquet that gathers itself stem by stem, a jar that drops one note per shake, a trophy with dust on its plaque. The words are yours, photos and a song go in where a card has room, and the finished card is one link you text or email.",
      "{note:The Letter costs nothing in its short form: up to 500 characters, no photos, and a song if you want one.|The Letter costs nothing with one to ten photos.} Each of the other five is a one-time payment for that design, with no subscription after it, and you can use the design again the next time someone helps you out. You can finish the card, words and all, before paying, and opening it costs them nothing.",
    ],
    ideas: [
      {
        template: "the-letter",
        heading: "The free one: a sealed note of thanks",
        brief: "A sealed envelope with your initial on it opens onto your thanks, written out by hand.",
        body: "Your initial sits in the wax seal of an envelope. When they tap, the seal splits and {note:the note, 500 characters at most,|your letter} writes itself out by hand under the date they open it. Music from the library or a file of yours can play beneath it, or a real song they start with a tap. Put the favor in the first sentence and what it made possible in the second.",
        line: { field: "freeNote", where: "The whole note", text: "Thank you for taking my shift at the bakery the morning of Mia’s recital. I saw the whole thing from the second row, and she waved at me twice. Next time you need a Saturday off, it’s yours." },
      },
      {
        template: "bouquet",
        heading: "Flowers picked one stem at a time",
        brief: "A large bloom opens, the bouquet fills in below, and a little card waits inside.",
        body: "If the bouquet has a large flower in it, one opens wide across the screen first; then the bouquet gathers beneath it, stem after stem, in the paper and ribbon you chose: up to 24 stems from 12 kinds of flower and two greens. When it is done they open the little card tucked into it, up to 30 characters, and your letter follows, with up to six photos taped under it like polaroids. Pick what they would buy at a market stall.",
        line: { field: "cardNote", where: "The little card", text: "For the ride to the ER" },
      },
      {
        template: "jar-of-reasons",
        heading: "A jar of everything they did",
        body: "Folded notes fill a glass jar. Each shake of the phone, or tap on the glass, lets one out in shuffled order, numbered as it opens. Write at least three, up to 160 characters each, and the empty jar leads to your letter. Write your own label, or the jar counts your notes as “reasons I love you”, which is wrong for a mentor. One note per thing they taught you without making a fuss about it.",
        line: { field: "label", where: "Jar label", text: "11 things I never thanked you for" },
      },
      {
        template: "recipe-box",
        heading: "A recipe for the one who fed you",
        body: "A recipe card on a kitchen counter, a mixing bowl beside it. They tilt the phone and a jar tips with it, pouring one ingredient into the bowl, and each is written on the card as it lands: up to six, 64 characters each, written by you (leave them empty and three of ours go in). Then a shake stirs the bowl, and the card turns over into your letter with your photos clipped on. If the phone can’t sense a tilt, buttons do the pouring and stirring. Measure what they gave you: the seat at the table, the leftovers boxed up for you, the ride back.",
        line: { field: "ingredients", where: "One of the ingredients", text: "a plate kept warm whenever I came home late" },
      },
      {
        template: "the-toast",
        heading: "A toast for the hosts who put you up",
        brief: "They tilt the phone to pour, then knock it once to clink.",
        body: "A menu card stands between two glasses and a candle, printed with the place and the date you type. Tilting the phone pours, one knock clinks the glasses, and up to six of your photos rise with the bubbles before the menu card opens into your speech; all of them, up to eight, follow it. On a laptop, a pour button and a clink button do the same. Thank them for what almost nobody mentions on the way out: the spare key, the shelf cleared for your things, the coffee already made.",
        line: { field: "opening", where: "How the toast opens", text: "To Inés and Tom, and the back room we lived in all of June" },
      },
      {
        template: "the-award",
        heading: "The funny one: a prize for the dullest favor",
        brief: "On a dark stage the drums roll, and a dusty plaque names the favor.",
        body: "The curtain is dark until they tap. A drum roll, a cymbal crash, then a spotlight picks out a gold trophy. A tap on its brass plaque brings the view in close, and a finger wipes the dust away to read the award, up to 64 characters. Applause, then their name, then your speech, with your photos and their captions after it. Make the award the exact job they did, down to how long it took.",
        line: { field: "award", where: "What the award is for", text: "Four Hours on Hold With the Bank for Me" },
      },
    ],
    sections: [
      {
        heading: "Name the favor, then what it changed",
        body: "A thank-you that only says thanks reads like a receipt. Say what they did, when, and what it let you do: the weekend they spent on it, the call they made for you, what you did with the hours they saved you. Leave out the adjectives and put in the day. If you mean to return the favor, say how and by when.",
      },
      {
        heading: "Send it within the week",
        body: "The usual rule for a gift or a favor is within a week, and sooner reads warmer: the morning after the dinner, the evening after they fixed the sink. A text gets read the same day; an email can sit under the newsletters until Friday. A paid card can wait for a set hour: in Extras, turn on Schedule the reveal and choose the day, the hour and their time zone. {note:The free note|The free Letter} opens whenever they tap the link.",
      },
      {
        heading: "For a teacher, a nurse or a colleague",
        body: "For a teacher at the end of the year, the jar fits: collect one note from each child first, then type them in. For a nurse or a doctor, write the letter and name the night or the shift. For a colleague who covered for you, the award is fair game, and the link can go in the team chat. One card can come from many people: end the letter with everyone’s names.",
      },
    ],
    faq: [
      {
        q: "Are these thank you ecards free?",
        a: "{note:One is: The Letter, as a note of up to 500 characters with no photos, a song if you like, and a small “Made with Ethos” line at the foot.|One is: The Letter, with one to ten photos and a small “Made with Ethos” line at the foot.} The other five are bought once each, with no subscription, and you can build a card in full before you decide.",
      },
      { q: "How do I send a thank you ecard?", a: "Publish the card and copy its link into a text, an email or a work chat. There is also a QR card to print from the dashboard, for the bottle of wine or the plant you drop off." },
      { q: "Can I send a thank you card online for free?", a: "Yes. Open The Letter, put their name and yours on it, {note:keep the note within 500 characters with no photos,|write the letter and add one to ten photos,} and publish. You get a link to text or email, you pay nothing, and neither do they." },
      { q: "Can a thank you ecard arrive on a certain day?", a: "Yes, with a paid card: in the editor, Extras has Schedule the reveal, where you set the date, the hour and their time zone. Until then the link shows when it opens and a countdown, not the card. {note:The free note|The free Letter} can’t be scheduled, so send it at the moment you would like it opened." },
      { q: "Does the person need an app or an account?", a: "No. The link opens the card in the browser on a phone, a tablet or a computer. Nobody signs up or downloads anything to see it, or to send a reaction back." },
      { q: "Will I know when they open it?", a: "Yes. The first time the link is opened, you get an email saying so, and if they send a reaction back from the end of the card, that comes to your inbox too." },
      { q: "Is it okay to send an ecard as a thank you?", a: "For most thanks, yes: a neighbor, a friend who helped, a host, a colleague, a teacher at the end of the year. It arrives the same day and can carry a photo of the thing they helped with. For wedding gifts, or a gift from an older relative who keeps cards, some people still expect paper: send the ecard that week and tuck the printed QR card into a paper note too." },
      { q: "Can I send a thank you ecard after a funeral?", a: "Yes, for flowers, food, a visit or a kind message, and it saves you writing dozens of paper cards in a hard week. Keep it plain and short. {note:The free note|The free Letter} or the bouquet suits it; leave the trophy and the toast for happier thanks. “Thank you for the lasagna and for taking my mother for a walk on Wednesday. It was the first evening she ate properly all week.”" },
      { q: "Can I send a thank you ecard to my boss or a client?", a: "Yes, when you would thank them in writing anyway: after a project, a reference or a year of work. The Letter suits a client; for a manager who taught you the job, use the jar, one note per lesson. Keep each part short and send it from your work email. After a job interview, a plain email the same day is still the norm; save the card for whoever referred you." },
      { q: "What should I write in a thank you ecard?", a: "Three parts: what they did, what it meant, what happens next. “Thank you for the practice interview on Sunday night. You asked the exact question they opened with, and I start on the 12th. Lunch at the Thai place is mine, whenever you say.” Four or five sentences is plenty; the card carries the rest." },
      { q: "What are some short thank you messages?", a: "A few to copy. Keep the shape and put in your own object and day. For a gift: “Thank you for the blue scarf. I wore it to work on Monday and got three compliments before ten.” For a host: “Thank you for the week in the attic and the list of cafés you taped to the door. We tried all nine.” For a teacher: “Thank you for the reading corner. Leo now reads in bed with a flashlight.” For a nurse: “Thank you for sitting with Dad on Tuesday night. He says you were the only one who laughed at his jokes.” For a colleague: “Thanks for redoing the slides at midnight before Monday’s pitch. The client asked who made the charts, and I said your name.”" },
      { q: "Can I send a thank you ecard for a gift?", a: "Yes. Name the gift and one time you have already used it, and if the card takes photos, add one of it in use. {note:The free note|The free Letter} suits a small present; for a generous one, send flowers back with the bouquet." },
      { q: "Is it too late to send a thank you?", a: "Rarely. A week is the usual mark, but a thank-you a month or three late still reads better than none: own the delay in one line, then get to the favor. “I should have written in October: thank you for feeding Biscuit the whole week we were away. He has waited by the door for you ever since.” A late one shouldn’t wait any longer, so send it today rather than scheduling it." },
      { q: "Can I send a free thank you ecard without signing up?", a: "You need an account to send, not to make. Write the card and play it through first; then {note:the free note|The Letter} asks you to sign in, and a paid card uses, or makes, an account from the email you pay with." },
      { q: "Is a digital thank you card the same as an ecard?", a: "Yes, they are two names for the same thing: a card that arrives on a screen rather than in the mailbox. Here each one is a short scene that plays in the browser, with your words and, on the cards that take them, your photos." },
      { q: "Can I send one thank you ecard to a whole group?", a: "Yes. One link opens for any number of people, so it can go in a group chat or a team thread. Write the letter to all of them and give each person one line about their part. With the jar, each note can be one person’s thanks, signed with a name." },
    ],
    related: [
      { href: "/templates/bouquet", label: "Digital bouquets" },
      { href: "/blog/thank-you-message-for-boyfriend", label: "Thank you messages for a boyfriend" },
      { href: "/digital-cards", label: "Digital cards" },
      { href: "/gifts/last-minute", label: "Last-minute gifts" },
      { href: "/gifts/christmas-ecards", label: "Christmas ecards" },
    ],
  },
  es: {
    title: "Tarjetas de agradecimiento virtuales, una gratis",
    description: "Tarjetas de agradecimiento virtuales para mandar por mensaje o correo, sin app. Una es gratis y cinco, de pago único: un ramo, un frasco de notas, un trofeo.",
    h1: "Tarjetas de agradecimiento virtuales que dicen por qué",
    label: "Tarjetas de agradecimiento virtuales",
    hero: {
      line: "Un taladro prestado, un sábado perdido y unas cortinas que por fin cuelgan rectas.",
      sentence: "{note:La carta sale gratis como nota corta de hasta 500 caracteres|La carta sale gratis, con fotos incluidas}; cada una de las otras cinco se compra una vez y queda tuya, y la que elijas se manda como enlace.",
    },
    ideasTitle: "Seis maneras de dar las gracias",
    craft: "Gracias con nombre y apellidos",
    film: "the-award",
    lead: [
      "Un agradecimiento funciona cuando nombra lo que hizo la otra persona: la mañana que se pasó limpiándote los canalones, la sopa que dejó en tu puerta, la carta de recomendación escrita en una tarde. Estas seis tarjetas guardan esa frase dentro de una escena corta que avanza cuando tocan, inclinan o agitan el móvil: un ramo que se arma tallo a tallo, un frasco que suelta una nota con cada sacudida, un trofeo con polvo en la placa. Las palabras las escribes tú; las fotos y la canción van donde la tarjeta tenga sitio, y todo sale en un solo enlace.",
      "{note:La carta no cuesta nada mientras sea una nota corta: hasta 500 caracteres, sin fotos y con canción si quieres.|La carta no cuesta nada con entre una y diez fotos.} Cada una de las otras cinco es un pago único por ese diseño, sin suscripción detrás, y puedes volver a usar el diseño la próxima vez que alguien te eche una mano. Puedes montar la tarjeta entera con tus palabras antes de pagar, y a quien la abre no le cuesta nada.",
    ],
    ideas: [
      {
        template: "the-letter",
        heading: "La gratis: una nota de gracias lacrada",
        brief: "Un sobre sellado con tu inicial se abre y muestra tu agradecimiento escrito a mano.",
        body: "Tu inicial va en el lacre de un sobre. Al tocarlo, el sello se parte y {note:la nota, de 500 caracteres como mucho,|tu carta} se escribe a mano bajo la fecha del día en que la abren. Puede acompañarla música de la biblioteca, un archivo tuyo o una canción real que arranca con un toque. Pon el favor en la primera frase y lo que te permitió hacer en la segunda.",
        line: { field: "freeNote", where: "La nota entera", text: "Gracias por cubrirme el turno en la panadería la mañana del festival de Mia. Lo vi entero desde la segunda fila y me saludó dos veces. Cuando necesites librar un sábado, lo cubro yo." },
      },
      {
        template: "bouquet",
        heading: "Flores elegidas una a una",
        brief: "Se abre una flor grande, el ramo se completa debajo y dentro espera una tarjetita.",
        body: "Si el ramo lleva alguna flor grande, una se abre primero a toda pantalla; luego, debajo, se va armando el ramo, tallo a tallo, con el papel y el lazo que elegiste: hasta 24 tallos de 12 tipos de flor y dos de follaje. Cuando está listo, se abre la tarjetita metida en el ramo, de hasta 30 caracteres, y llega tu carta con hasta seis fotos pegadas debajo como polaroids. Elige las flores que esa persona compraría en un puesto del mercado.",
        line: { field: "cardNote", where: "La tarjetita", text: "Por llevarme a urgencias" },
      },
      {
        template: "jar-of-reasons",
        heading: "Un frasco con todo lo que hizo",
        body: "Las notas dobladas llenan un frasco de cristal. Cada sacudida del móvil, o cada toque en el cristal, deja salir una, en orden aleatorio y numerada al abrirse. Escribe tres como mínimo, de hasta 160 caracteres cada una; con el frasco vacío llega tu carta. Ponle tu propia etiqueta, o el frasco contará tus notas como «razones por las que te quiero», que no es lo que le dirías a quien te enseñó el oficio. Una nota por cada cosa que te enseñó sin darse importancia.",
        line: { field: "label", where: "Etiqueta del frasco", text: "11 cosas que nunca te agradecí" },
      },
      {
        template: "recipe-box",
        heading: "Una receta para quien te dio de comer",
        body: "Una ficha de receta en la encimera, con un bol al lado. Al inclinar el móvil, un tarro se inclina con él y vierte un ingrediente en el bol, que se escribe en la ficha al caer: hasta seis, de 64 caracteres cada uno, escritos por ti (si los dejas vacíos, van tres nuestros). Luego una sacudida remueve la masa y la ficha se da la vuelta: detrás está tu carta, con tus fotos sujetas con una pinza. Si el móvil no nota la inclinación, hay botones para verter y remover. Mide lo que te dio: el sitio en la mesa, el táper para llevar, el viaje de vuelta.",
        line: { field: "ingredients", where: "Uno de los ingredientes", text: "un plato caliente cuando llegaba tarde" },
      },
      {
        template: "the-toast",
        heading: "Un brindis por quien te acogió en casa",
        brief: "Se inclina el móvil para servir y un golpecito hace chocar las copas.",
        body: "Un menú de pie entre dos copas y una vela, con el lugar y la fecha que escribas. Basta inclinar el móvil para servir y darle un golpecito para brindar; hasta seis fotos tuyas suben con las burbujas y luego el menú se abre y deja ver tu discurso, con todas, hasta ocho, detrás. En un portátil, un botón para servir y otro para brindar hacen lo mismo. Agradece lo que casi nadie menciona al irse: la llave de repuesto, la balda que te vaciaron, el café ya hecho.",
        line: { field: "opening", where: "Cómo empieza el brindis", text: "Por Inés y Tom, y por el cuarto del fondo donde vivimos todo junio" },
      },
      {
        template: "the-award",
        heading: "La divertida: un premio al favor más pesado",
        brief: "En un escenario a oscuras suena el redoble y una placa polvorienta nombra el favor.",
        body: "El escenario está a oscuras hasta el primer toque. Un redoble, un golpe de platillo y un foco que encuentra un trofeo de oro. Un toque en la placa acerca la imagen, y un dedo le quita el polvo para leer el premio, de hasta 64 caracteres. Después llegan los aplausos, su nombre y tu discurso, con tus fotos, cada una con su pie, al final. Que el premio nombre el trabajo exacto que hizo y lo que tardó en hacerlo.",
        line: { field: "award", where: "El motivo del premio", text: "Cuatro horas al teléfono con el banco por mí" },
      },
    ],
    sections: [
      {
        heading: "Nombra el favor y lo que cambió",
        body: "Un agradecimiento que solo dice gracias parece un tique de compra. Di qué hizo, cuándo y qué te permitió hacer: el fin de semana que te dedicó, la llamada que hizo por ti, lo que hiciste con las horas que te ahorró. Quita los adjetivos y pon el día. Si piensas devolver el favor, di cómo y para cuándo.",
      },
      {
        heading: "Mándala antes de una semana",
        body: "Lo habitual con un regalo o un favor es agradecerlo antes de una semana, y cuanto antes, más cálido: la mañana después de la cena, la tarde después de arreglarte el fregadero. Un mensaje se lee ese mismo día; un correo puede quedarse debajo de los boletines hasta el viernes. Una tarjeta de pago puede esperar a una hora fijada: en Extras, activa Programar la apertura y elige el día, la hora y su zona horaria. {note:La nota gratuita|La carta gratuita} se abre en cuanto se toca el enlace.",
      },
      {
        heading: "Para quien enseña, quien cuida o quien te cubre",
        body: "A final de curso, para quien da clase, va bien el frasco: junta primero una nota de cada familia de la clase y luego escríbelas. Para quien te atendió en el hospital, escribe la carta y nombra la noche o el turno. Para quien te cubrió un turno en el trabajo, el trofeo queda bien, y el enlace puede ir al chat del equipo. Una tarjeta puede ir de parte de mucha gente: cierra la carta con el nombre de cada persona.",
      },
    ],
    faq: [
      {
        q: "¿Son gratis estas tarjetas de agradecimiento?",
        a: "{note:Una sí: La carta, como nota de hasta 500 caracteres y sin fotos, con canción si quieres y un pequeño «Hecho con Ethos» al pie.|Una sí: La carta, con entre una y diez fotos y un pequeño «Hecho con Ethos» al pie.} Las otras cinco se compran una vez cada una, sin suscripción, y puedes dejar la tarjeta terminada antes de pagar nada.",
      },
      { q: "¿Cómo se manda una tarjeta de agradecimiento virtual?", a: "Publica la tarjeta y copia su enlace en un mensaje, un correo o el chat del trabajo. También hay una tarjeta QR para imprimir desde el panel, para la botella de vino o la planta que le lleves." },
      { q: "¿Puedo mandar una tarjeta de agradecimiento online gratis?", a: "Sí. Abre La carta, pon su nombre y el tuyo, {note:escribe hasta 500 caracteres sin fotos|escribe la carta y añade de una a diez fotos} y publícala. Te queda un enlace para mandar por mensaje o por correo, sin pagar nada, y a quien lo recibe tampoco le cuesta." },
      { q: "¿Puede llegar una tarjeta de agradecimiento virtual un día concreto?", a: "Sí, si es de pago: en el editor, Extras tiene Programar la apertura, donde fijas la fecha, la hora y su zona horaria. Hasta entonces el enlace enseña cuándo se abre y una cuenta atrás, no la tarjeta. {note:La nota gratuita|La carta gratuita} no se puede programar: mándala en el momento en que quieras que la abran." },
      { q: "¿Hace falta una app o una cuenta para verla?", a: "No. El enlace abre la tarjeta en el navegador del móvil, de una tableta o del ordenador. Nadie se registra ni descarga nada para verla, ni para mandarte una reacción." },
      { q: "¿Sabré cuándo la abre?", a: "Sí. La primera vez que se abre el enlace te llega un correo que te lo dice, y si desde el final de la tarjeta te mandan una reacción, también te llega al correo." },
      { q: "¿Queda bien dar las gracias con una tarjeta virtual?", a: "Casi siempre, sí: a quien vive al lado, a quien te ayudó con algo, a quien te alojó, a alguien del trabajo, a quien da clase a tus peques al acabar el curso. Llega el mismo día y puede llevar una foto de aquello en lo que te echó una mano. Para los regalos de boda, o para alguien mayor de la familia que guarda las tarjetas, hay quien aún espera papel: manda la virtual esa semana y mete también la tarjeta QR impresa en una nota de papel." },
      { q: "¿Puedo dar las gracias con una tarjeta virtual después de un funeral?", a: "Sí, por las flores, la comida, una visita o unas palabras, y te ahorra escribir decenas de tarjetas de papel en una semana difícil. Que sea sencilla y breve. {note:La nota gratuita|La carta gratuita} o el ramo le van bien; deja el trofeo y el brindis para agradecimientos más alegres. «Gracias por la lasaña y por sacar a pasear a mi madre el miércoles. Fue la primera noche de la semana que cenó bien»." },
      { q: "¿Puedo dar las gracias con una tarjeta virtual en el trabajo?", a: "Sí, cuando de todos modos lo agradecerías por escrito: a quien dirige tu equipo tras un año de trabajo, a quien te escribió una carta de recomendación o a quien te encargó un proyecto, al cerrarlo. La carta va bien en ese último caso; para quien te enseñó el oficio, el frasco, una nota por lección. Que cada parte sea breve, y mándala desde el correo del trabajo. Tras una entrevista de trabajo, lo normal sigue siendo un correo sencillo ese mismo día; guarda la tarjeta para quien te recomendó." },
      { q: "¿Qué escribo en una tarjeta de agradecimiento?", a: "Tres partes: qué hizo, qué significó y qué viene ahora. «Gracias por ensayar la entrevista conmigo el domingo por la noche. Me hiciste justo la pregunta con la que empezaron, y entro a trabajar el día 12. Te invito a comer al tailandés, el día que digas». Con cuatro o cinco frases basta; la tarjeta hace el resto." },
      { q: "¿Qué mensajes cortos de agradecimiento puedo escribir?", a: "Unos cuantos para copiar. Cambia el objeto y el día por los tuyos. Por un regalo: «Gracias por la bufanda azul. El lunes la llevé al trabajo y antes de las diez ya me habían dicho tres veces lo bonita que era». A quien te alojó: «Gracias por la semana en la buhardilla y la lista de cafeterías que pegaste en la puerta. Probamos las nueve». A quien da clase: «Gracias por el rincón de lectura. Ahora Leo lee en la cama con una linterna». A quien cuidó de tu familia: «Gracias por quedarte con papá la noche del martes. Dice que fuiste la única persona que se rio de sus chistes». A alguien del trabajo: «Gracias por rehacer las diapositivas a medianoche antes de la presentación del lunes. En la reunión preguntaron quién había hecho los gráficos y dije tu nombre»." },
      { q: "¿Puedo dar las gracias por un regalo con una tarjeta virtual?", a: "Sí. Nombra el regalo y una vez que ya lo hayas usado, y si la tarjeta admite fotos, añade una en la que se vea en uso. {note:La nota gratuita|La carta gratuita} va bien para un detalle pequeño; para uno generoso, devuelve flores con el ramo." },
      { q: "¿Es demasiado tarde para dar las gracias?", a: "Casi nunca. Lo habitual es antes de una semana, pero un agradecimiento con uno o tres meses de retraso se recibe mejor que ninguno: reconoce el retraso en una frase y pasa al favor. «Tendría que haberte escrito en octubre: gracias por dar de comer a Bizcocho toda la semana que estuvimos fuera. Desde entonces te espera junto a la puerta». Si ya va con retraso, no lo programes: mándalo hoy." },
      { q: "¿Puedo mandar una tarjeta de agradecimiento gratis sin registrarme?", a: "La cuenta hace falta para enviarla, no para hacerla. Escribe la tarjeta y mírala entera primero; luego, para {note:la nota gratuita|La carta} tienes que iniciar sesión, y una de pago usa, o crea, una cuenta con el correo con el que pagas." },
      { q: "¿Una tarjeta de agradecimiento digital es lo mismo que una virtual?", a: "Sí, son dos nombres para lo mismo: una tarjeta que llega a la pantalla y no al buzón. Aquí cada una es una escena corta que se abre en el navegador, con tus palabras y, en las que las admiten, tus fotos." },
      { q: "¿Puedo mandar una sola tarjeta a todo un grupo?", a: "Sí. Un enlace se abre para cualquier número de personas, así que puede ir a un chat de grupo o del equipo. Escribe la carta para todo el grupo y dedica una línea a lo que hizo cada persona. En el frasco, cada nota puede ser el agradecimiento de alguien, firmado con su nombre." },
    ],
    related: [
      { href: "/templates/bouquet", label: "Ramos de flores virtuales" },
      { href: "/blog/thank-you-message-for-boyfriend", label: "Mensajes de agradecimiento para tu novio" },
      { href: "/digital-cards", label: "Tarjetas digitales" },
      { href: "/gifts/last-minute", label: "Regalos de última hora" },
      { href: "/gifts/christmas-ecards", label: "Tarjetas de Navidad virtuales" },
    ],
  },
};
```
