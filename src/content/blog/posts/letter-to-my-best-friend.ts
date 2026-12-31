import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "letter-to-my-best-friend",
  published: "2026-12-31",
  occasion: "just-because",
  templates: ["the-letter", "scrapbook"],
  content: {
    en: {
      title: "Letter to my best friend: what to say, with 8 examples",
      description: "How to write a letter to your best friend for no occasion: five parts, prompts, eight sample letters (thank you, moving away, a hard year) and how to give it.",
      keyword: "letter to my best friend",
      lead: "A letter to your best friend works when it tells them one true thing they don't already know you think: thank them for one specific day, tell one memory properly, and say what they are to you now. It needs no occasion. Below are a five-part shape, prompts to find what to say, eight sample letters for different situations, how long to make it and how to give it.",
      takeaways: [
        "You don't need a birthday. \"I was thinking about you\" is reason enough, and often lands harder.",
        "Thank them for one day, by place or date. That's the line they'll reread.",
        "Half a page to a page is plenty: about 200 to 400 words.",
        "Write it in your own voice, in-jokes included, and end with a plan, not a goodbye.",
      ],
      body: [
        { type: "h2", text: "How to write a letter to your best friend" },
        {
          type: "p",
          text: "Write it in five short parts: why you're writing now, one memory told properly, one thing they did for you, what they are to you now, and something ahead you'll do together. Use the name you actually call them and the words you use in your texts. Specific beats eloquent every time.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Why now.** One line on what made you sit down: \"I found the photo from the lake house\" or \"I realised I've never told you this.\" A letter with no occasion needs a first line that explains it, or they'll wonder what's wrong.",
            "**One memory, told properly.** Where you were, what they did, what was said. \"The night you drove forty minutes in your slippers to pick me up from a party I hated\" beats \"all our adventures\".",
            "**One thing they did for you.** A specific day they showed up, and what it meant. Most people never say this out loud, which is why it's the sentence that gets read twice.",
            "**What they are to you now.** Not a string of adjectives but a role: the first person you tell good news, the one whose opinion you check before your own.",
            "**Something ahead.** A plan with a date in it, or a promise you can keep: \"Lisbon in May. I'm booking the flights on Friday.\" It ends the letter facing forward.",
          ],
        },
        {
          type: "p",
          text: "If the third part feels like too much, write it anyway. In a set of experiments published in *Psychological Science*, [Amit Kumar and Nicholas Epley](https://pubmed.ncbi.nlm.nih.gov/29949445/) had people write letters of thanks and predict how the reader would react. The writers underestimated how surprised and pleased the readers would be, and overestimated how awkward the readers would feel.",
        },
        {
          type: "p",
          text: "When it's written, let it sit overnight, read it once out loud, and cut every sentence that could be in a card from someone who barely knows them.",
        },
        {
          type: "p",
          text: "To end it, state the plan, then sign off the way you would in a text: \"See you Saturday, bring the good snacks.\" \"Love you, even when you take three days to reply.\" \"Still yours, still saving you a seat.\" Leave \"Sincerely\" for your landlord.",
        },
        { type: "h2", text: "What to say in a letter to your best friend" },
        {
          type: "p",
          text: "Say the things you think about them but have never put into words: what you noticed about them early on, the day they showed up for you, what you've learned from them, and what you'd miss. If you're stuck, ten minutes in your camera roll and your oldest messages with them will turn up the material.",
        },
        {
          type: "list",
          items: [
            "**The moment you knew they'd matter.** Where were you, and what did they say?",
            "**Something they say that you now say too.** Friends borrow each other's phrases without noticing. Pointing it out is a small, true line.",
            "**The worst week of your last few years.** What did they do? The text, the food left at the door, the call that went past midnight.",
            "**Something they're good at and don't see.** How calm they are in a crisis, how they remember everyone's coffee order.",
            "**What you've learned from them.** To send the email, to leave the party early, to stop apologising for everything.",
            "**Where your oldest inside joke started.** They have probably forgotten too, and the story is a gift.",
            "**What you'd miss.** Not in a gloomy way: the Sunday calls, the voice notes, the way they narrate a trip to the supermarket.",
            "**Something you never apologised for**, if there is one. One sentence, no excuses.",
          ],
        },
        {
          type: "tip",
          title: "Leave out",
          text: "Complaints dressed up as honesty, anything about their partner or an ex, and promises you won't keep. A letter is read many times, so anything that stings once stings every time.",
        },
        { type: "h2", text: "Letter to my best friend: 8 examples by situation" },
        {
          type: "p",
          text: "Below are eight short letters for the usual reasons people write to a best friend without an occasion: to say thank you, for no reason at all, when one of you moves away, after a hard year, after drifting apart, after a fight, before a big change, and one that's mostly jokes. Copy the shape and change every detail.",
        },
        {
          type: "p",
          text: "Each is under 120 words, short enough to read in one go on a phone. A borrowed memory is worse than none, so keep only the structure. For a full page of 200 to 400 words, keep the same order, give each part two or three sentences, and give the memory four or five: what you could see, what they said, what you did next and why it stayed with you.",
        },
        { type: "h3", text: "A thank-you letter to your best friend" },
        {
          type: "quote",
          text: "Ana. I've meant to write this since March, so here it is. When I lost my job, you didn't ask what happened. You turned up with a pizza, sat on my floor and helped me rewrite cover letters until one in the morning. Then you sent me three job listings a day for six weeks. I start the new job on Monday, and the first person I wanted to tell was you. Thank you, properly this time. I owe you a lot more than pizza. Dinner on Friday, my treat.",
        },
        { type: "h3", text: "A letter for no reason" },
        {
          type: "quote",
          text: "No reason for this letter except that I was clearing out my phone and found the video of you trying to park outside the bakery. Eleven attempts. I watched it four times. It made me realise I've never told you that you're the person I'd most like to do nothing with. Errands with you beat parties with anyone else. That's it. That's the letter. Love you, see you Saturday.",
        },
        { type: "h3", text: "When your best friend is moving away" },
        {
          type: "p",
          text: "Distance tests something that took years to build. In two studies, communication professor [Jeffrey Hall](https://news.ku.edu/news/article/2018/03/06/study-reveals-number-hours-it-takes-make-friend) estimated that it takes more than 200 hours together to become close friends. A letter before the move says those hours counted, and says how you'll keep adding to them.",
        },
        {
          type: "quote",
          text: "You leave on Thursday and I've been pretending it isn't happening. So, before the boxes: you were the first friend I made in this city, at a terrible quiz night where we came last and stayed until they turned the lights off. For six years you've been ten minutes away. Now you'll be a flight away, and I'll be bad at it for a while. Here's my promise: a call every Sunday, a voice note whenever anything funny happens, and a visit in April whether you've unpacked or not. Go be brilliant.",
        },
        { type: "h3", text: "To a best friend after a hard year" },
        {
          type: "quote",
          text: "I know this year took more out of you than you let anyone see. I watched you hold it together at the hospital, cry in the car where you thought nobody could see, and then go back in. You still remembered my birthday. I don't need you to be fine. I want you to know I'm not going anywhere, and that you don't have to answer this. I'll be at yours on Sunday with the soup you like. Love you.",
        },
        { type: "h3", text: "When you've drifted apart" },
        {
          type: "quote",
          text: "It's been too long, and that's mostly on me. I let the new job and the move swallow a year, and every week I didn't call made the next call harder. I miss you. I miss you texting me the strangest thing you saw on the bus. I'm not writing to make you feel guilty or to pretend nothing changed. I'm writing because you still matter to me. Coffee next week? I'll come to you.",
        },
        { type: "h3", text: "After a fight" },
        {
          type: "quote",
          text: "I've rewritten this six times, so I'll keep it simple. I was wrong about what I said at dinner, and I was wrong to make it about me. You were right to be hurt. I'm sorry. Twelve years of you is worth more than being right about one night. Whenever you're ready, I'd like to talk. If you're not ready yet, I'll wait.",
        },
        { type: "h3", text: "Before a big change" },
        {
          type: "quote",
          text: "Next week you get married, and everyone will tell you how happy they are for you. I am too. But I want to say this before the busy part starts: whatever changes, you're still the girl who taught me to whistle on the school bus, and I'll still pick up at two in the morning. Sam is lucky. So am I, for having you first. See you at the front, in the shoes you made me buy.",
        },
        {
          type: "p",
          text: "If you're also giving a toast at the wedding, the [maid of honor speech](/blog/maid-of-honor-speech) guide turns the same kind of memory into three minutes you can say out loud.",
        },
        { type: "h3", text: "A funny letter with one sincere line" },
        {
          type: "quote",
          text: "To the person who has seen me eat cereal out of a saucepan at four in the afternoon and still answers my calls. Thank you for keeping every secret, including the karaoke night we agreed never happened. In return I won't tell anyone about the stuffed rabbit. Seriously, though: life with you in it is louder, sillier and a lot easier. Drinks on Thursday. First round's mine.",
        },
        {
          type: "p",
          text: "If the reason you're writing is their birthday, the [birthday letter to your best friend](/blog/birthday-letter-to-best-friend) has eight more letters built around the day itself.",
        },
        { type: "h2", text: "How long a letter to your best friend should be" },
        {
          type: "p",
          text: "Half a page to a page, about 200 to 400 words, is enough for a letter with no occasion. A card holds three to six sentences, and a letter they open on their phone reads best under 300 words. Length matters less than detail: stop when the specifics run out, because the padding is the part they'll skim.",
        },
        {
          type: "table",
          head: ["Format", "How long", "Best for"],
          rows: [
            ["A handwritten card", "Three to six sentences", "Tucked into a bag, a book or a parcel"],
            ["A handwritten letter", "200 to 400 words", "Handing over in person, or sending to a friend who has moved"],
            ["A digital letter sent as a link", "100 to 300 words, plus a few photos", "A friend far away, or a letter that should open at a set time"],
            ["Read out loud", "Under two minutes", "A leaving party, a wedding, a birthday dinner"],
          ],
        },
        { type: "h2", text: "How to give a letter to your best friend" },
        {
          type: "p",
          text: "Give it on an ordinary day when they aren't rushed, and don't watch them read it unless they ask you to. A paper letter is lovely for a friend far away. A digital one can arrive when you choose, so it opens on a Sunday morning, the night before an interview or the day after they move.",
        },
        {
          type: "list",
          items: [
            "**Hide it where they'll find it later:** a coat pocket, the book they're reading, a suitcase before a trip.",
            "**Send it the night before something hard:** a first day, an exam, a hospital appointment.",
            "**Add one photo** of the two of you from the memory in the letter.",
            "**For a friend who has just moved**, a set of [open when letters](/blog/open-when-letter-ideas) gives them a short letter for each kind of day they'll have.",
            "**Keep it off social media.** A birthday post is for an audience; a letter is for one reader.",
          ],
        },
        {
          type: "p",
          text: "Giving it in person is the oldest version of this. In a 2005 study led by psychologist Martin Seligman, people who wrote and delivered a letter of thanks to someone they had never properly thanked had the biggest rise in happiness a month later of five exercises tested, as UC Berkeley's [Greater Good in Action](https://ggia.berkeley.edu/practice/gratitude_letter) describes. By six months the effect had faded, which is a fair argument for writing another one next year.",
        },
        {
          type: "p",
          text: "If the letter is part of a present, our [digital gifts](/gifts) page and the ideas for your [best friend](/gifts/for-best-friend) show what pairs well with words, and the [just-because](/occasions/just-because) page collects gifts that need no date. On Ethos, a paid gift can be scheduled to open at a set time in their time zone.",
        },
        {
          type: "template",
          slug: "the-letter",
          note: "For the letter itself. They tap to break a wax seal, the letter unfolds on a candle-lit desk, your words appear in handwriting and your photos drop in as polaroids. {note:Free as a short note of up to 500 characters, enough for any one of the eight letters above. The full letter and photos come with \"Make it special\", paid once ([prices](/pricing)).|Free, with the whole letter and your photos.}",
        },
        {
          type: "template",
          slug: "scrapbook",
          note: "For a friend you have years of photos with. Your photos land on the page as polaroids, a photo-booth strip and a roll of film, with a torn note in handwriting, a typewritten letter from you and their song playing. One of its page themes is called Favorite person. Paid once ([prices](/pricing)).",
        },
      ],
      faq: [
        {
          q: "How do I write a letter to my best friend?",
          a: "Write five short parts: why you're writing now, one memory told in detail, one specific thing they did for you, what they are to you now, and a plan with a date in it. Use the name you call them and your normal voice. About 200 to 400 words is enough.",
        },
        {
          q: "How do you start a letter to your best friend?",
          a: "Start with the name you actually call them, then one line on why you're writing: \"I found the photo from the lake house and needed to tell you something.\" A letter with no occasion reads more easily when the first sentence explains it, so they don't think something is wrong.",
        },
        {
          q: "What should I write to my best friend to make them cry?",
          a: "Thank them for one specific day they showed up for you, and say what it meant: \"Thank you for sitting in the hospital with me in October. I never told you how much that helped.\" Naming the day moves people far more than a list of compliments does.",
        },
        {
          q: "How long should a letter to my best friend be?",
          a: "Half a page to a page, about 200 to 400 words. A card holds three to six sentences, and a letter read on a phone works best under 300 words. Stop writing when the specific details run out.",
        },
        {
          q: "What do I write to a best friend who is moving away?",
          a: "Tell the story of how you met, say what you'll miss in concrete terms, and end with promises you'll keep: a weekly call, a voice note when something funny happens, a visit with a month attached. Give it before moving day, so it isn't lost in the boxes.",
        },
      ],
    },
    es: {
      title: "Carta para mi mejor amiga: qué decirle y 8 ejemplos",
      description: "Cómo escribir una carta para tu mejor amiga sin motivo especial: cinco partes, ideas, ocho cartas de ejemplo (gracias, se muda, un año duro) y cómo dársela.",
      keyword: "carta para mi mejor amiga",
      lead: "Una carta para tu mejor amiga funciona cuando le dice algo verdadero que ella no sabe que piensas: le das las gracias por un día concreto, le cuentas bien un recuerdo y le dices qué es para ti ahora. No hace falta ninguna ocasión. Aquí tienes una estructura de cinco partes, ideas para saber qué decirle, ocho cartas de ejemplo para distintas situaciones, cuánto debe ocupar y cómo dársela.",
      takeaways: [
        "No necesitas su cumpleaños. \"Me he acordado de ti\" es motivo de sobra, y muchas veces llega más.",
        "Dale las gracias por un día, con lugar o fecha. Es la frase que va a releer.",
        "Media página o una página bastan: entre 200 y 400 palabras.",
        "Escríbela con tu voz, bromas internas incluidas, y termina con un plan, no con una despedida.",
      ],
      body: [
        { type: "h2", text: "Cómo escribir una carta para tu mejor amiga" },
        {
          type: "p",
          text: "Escríbela en cinco partes cortas: por qué le escribes ahora, un recuerdo bien contado, algo que hizo por ti, qué es para ti hoy y algo que vais a hacer juntas. Usa el nombre con el que la llamas de verdad y las palabras de vuestros mensajes. Lo concreto gana siempre a lo bonito.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Por qué ahora.** Una frase sobre lo que te ha hecho sentarte a escribir: \"He encontrado la foto de la casa del lago\" o \"Me he dado cuenta de que nunca te he dicho esto\". Una carta sin ocasión necesita una primera frase que lo explique, o pensará que pasa algo.",
            "**Un recuerdo, bien contado.** Dónde estabais, qué hizo, qué os dijisteis. \"La noche que condujiste cuarenta minutos en zapatillas de estar por casa para recogerme de una fiesta que odiaba\" gana a \"todas nuestras aventuras\".",
            "**Algo que hizo por ti.** Un día concreto en que estuvo ahí, y lo que significó. Casi nadie lo dice en voz alta, y por eso es la frase que se lee dos veces.",
            "**Qué es para ti ahora.** No una ristra de adjetivos, sino un papel: la primera persona a la que le cuentas las buenas noticias, la persona cuya opinión consultas antes que la tuya.",
            "**Algo por delante.** Un plan con fecha o una promesa que vayas a cumplir: \"Lisboa en mayo. El viernes compro los vuelos\". Así la carta termina mirando hacia delante.",
          ],
        },
        {
          type: "p",
          text: "Si la tercera parte te da apuro, escríbela igual. En una serie de experimentos publicados en *Psychological Science*, [Amit Kumar y Nicholas Epley](https://pubmed.ncbi.nlm.nih.gov/29949445/) pidieron a varias personas que escribieran cartas de agradecimiento y que predijeran cómo reaccionaría quien las leyera. Quienes las escribieron subestimaron cuánto se sorprenderían y se alegrarían los destinatarios, y sobrestimaron lo incómodos que se sentirían.",
        },
        {
          type: "p",
          text: "Cuando la tengas, déjala reposar una noche, léela una vez en voz alta y quita cada frase que podría estar en una tarjeta de alguien que apenas la conoce.",
        },
        {
          type: "p",
          text: "Para terminar, di el plan y despídete como lo harías en un mensaje: \"Nos vemos el sábado, trae las patatas buenas\". \"Te quiero, aunque tardes tres días en contestar\". \"Siempre tuya, y siempre guardándote el sitio\". El \"atentamente\" déjalo para tu casero.",
        },
        { type: "h2", text: "Qué decirle en una carta a tu mejor amiga" },
        {
          type: "p",
          text: "Dile lo que piensas de ella y nunca has puesto en palabras: lo que te llamó la atención de ella al principio, el día que estuvo ahí para ti, lo que has aprendido de ella y lo que echarías de menos. Si te atascas, diez minutos en la galería del móvil y en vuestros mensajes más antiguos te darán el material.",
        },
        {
          type: "list",
          items: [
            "**El momento en que supiste que iba a ser importante.** ¿Dónde estabais y qué te dijo?",
            "**Algo que dice ella y ahora dices tú.** Las amigas se copian las frases sin darse cuenta. Señalarlo es una línea pequeña y verdadera.",
            "**La peor semana de tus últimos años.** ¿Qué hizo? El mensaje, la comida que te dejó en la puerta, la llamada que pasó de medianoche.",
            "**Algo que hace bien y no ve.** Lo tranquila que está en una crisis, cómo se acuerda de qué café toma cada uno.",
            "**Lo que has aprendido de ella.** A mandar ese correo, a irte pronto de una fiesta, a dejar de pedir perdón por todo.",
            "**Dónde empezó vuestra broma más antigua.** Seguramente ella también lo ha olvidado, y contarlo es un regalo.",
            "**Lo que echarías de menos.** Sin ponerte triste: las llamadas del domingo, los audios, cómo te narra la compra del súper.",
            "**Algo por lo que nunca le pediste perdón**, si lo hay. Una frase, sin excusas.",
          ],
        },
        {
          type: "tip",
          title: "Mejor fuera",
          text: "Reproches disfrazados de sinceridad, cualquier cosa sobre su pareja o su ex y promesas que no vas a cumplir. Una carta se lee muchas veces, así que lo que duele una vez duele cada vez.",
        },
        { type: "h2", text: "Carta para mi mejor amiga: 8 ejemplos según el momento" },
        {
          type: "p",
          text: "Aquí tienes ocho cartas cortas para los motivos más habituales de escribir a una mejor amiga sin ocasión: para darle las gracias, sin ningún motivo, cuando una de las dos se muda, después de un año duro, cuando os habéis distanciado, después de una pelea, antes de un gran cambio y una casi toda en broma. Copia la forma y cambia cada detalle.",
        },
        {
          type: "p",
          text: "Ninguna pasa de 120 palabras, así que se leen de una vez en el móvil. Un recuerdo prestado es peor que ninguno, así que quédate solo con la estructura. Para una página entera, de 200 a 400 palabras, sigue el mismo orden, dedica dos o tres frases a cada parte y cuatro o cinco al recuerdo: qué se veía, qué dijo, qué hicisteis después y por qué se te quedó grabado.",
        },
        { type: "h3", text: "Una carta para darle las gracias a tu mejor amiga" },
        {
          type: "quote",
          text: "Ana. Llevo desde marzo queriendo escribirte esto. Cuando me quedé sin trabajo, no me preguntaste qué había pasado. Te presentaste con una pizza, te sentaste en el suelo de mi casa y me ayudaste a reescribir cartas de presentación hasta la una de la mañana. Me pasaste tres ofertas al día durante seis semanas. El lunes empiezo en el trabajo nuevo, y la primera a quien quise contárselo fuiste tú. Esta vez, gracias como es debido. Te debo mucho más que una pizza. El viernes te invito a cenar.",
        },
        { type: "h3", text: "Una carta sin motivo" },
        {
          type: "quote",
          text: "Esta carta no tiene más motivo que este: estaba haciendo limpieza en el móvil y encontré el vídeo en el que intentas aparcar delante de la panadería. Once intentos. Lo he visto cuatro veces. Y me he dado cuenta de que nunca te he dicho que eres la persona con la que más me gusta no hacer nada. Hacer recados contigo es mejor que ir de fiesta con cualquiera. Ya está. Esa es la carta. Te quiero, nos vemos el sábado.",
        },
        { type: "h3", text: "Cuando tu mejor amiga se muda lejos" },
        {
          type: "p",
          text: "La distancia pone a prueba algo que ha costado años construir. En dos estudios, el profesor de comunicación [Jeffrey Hall](https://news.ku.edu/news/article/2018/03/06/study-reveals-number-hours-it-takes-make-friend) calculó que hacen falta más de 200 horas juntos para llegar a ser amigos íntimos. Una carta antes de la mudanza le dice que esas horas contaron, y cómo vais a seguir sumando.",
        },
        {
          type: "quote",
          text: "Te vas el jueves y llevo días fingiendo que no pasa. Así que, antes de las cajas: fuiste la primera amiga que hice en esta ciudad, en un concurso de preguntas horrible en el que quedamos últimas y seguimos allí hasta que apagaron las luces. Llevas seis años viviendo a diez minutos. Ahora vas a estar a un vuelo, y una temporada lo llevaré fatal. Te prometo esto: una llamada cada domingo, un audio cuando pase algo gracioso y una visita en abril, hayas deshecho las cajas o no. Cómete el mundo.",
        },
        { type: "h3", text: "Para tu mejor amiga después de un año duro" },
        {
          type: "quote",
          text: "Sé que este año te ha quitado más de lo que has dejado ver. Te vi aguantar el tipo en el hospital, llorar en el coche cuando creías que nadie te veía y volver a entrar. Y aun así te acordaste de mi cumpleaños. No necesito que estés bien. Quiero que sepas que no me voy a ninguna parte, y que no hace falta que contestes a esto. El domingo me paso por tu casa con la sopa que te gusta. Te quiero.",
        },
        { type: "h3", text: "Cuando os habéis distanciado" },
        {
          type: "quote",
          text: "Ha pasado demasiado tiempo, y la culpa es sobre todo mía. Dejé que el trabajo nuevo y la mudanza se comieran un año, y cada semana que no te llamaba hacía más difícil la siguiente llamada. Te echo de menos. Echo de menos que me escribas lo más raro que has visto en el autobús. No te escribo para que te sientas culpable ni para hacer como si nada hubiera cambiado. Te escribo porque me sigues importando. ¿Un café la semana que viene? Voy yo.",
        },
        { type: "h3", text: "Después de una pelea" },
        {
          type: "quote",
          text: "He reescrito esto seis veces, así que voy a ser breve. Me equivoqué con lo que dije en la cena, y me equivoqué al convertirlo en algo sobre mí. Tenías razón en sentirte dolida. Lo siento. Doce años contigo valen más que tener razón sobre una noche. Cuando estés lista, me gustaría hablar. Si todavía no lo estás, esperaré.",
        },
        { type: "h3", text: "Antes de un gran cambio" },
        {
          type: "quote",
          text: "La semana que viene te casas, y todo el mundo te va a decir lo felices que están por ti. Yo también. Pero quiero decirte esto antes de que empiece el lío: cambie lo que cambie, sigues siendo la niña que me enseñó a silbar en el autobús del colegio, y yo te seguiré cogiendo el teléfono a las dos de la mañana. Sam tiene mucha suerte. Yo también, por haberte tenido primero. Nos vemos en el altar, con los zapatos que me obligaste a comprar.",
        },
        {
          type: "p",
          text: "Si además vas a dar un discurso en la boda, la guía del [discurso de boda para una amiga](/blog/maid-of-honor-speech) convierte ese mismo tipo de recuerdo en tres minutos que puedes decir en voz alta.",
        },
        { type: "h3", text: "Una carta divertida con una frase sincera" },
        {
          type: "quote",
          text: "Para la persona que me ha visto comer cereales de un cazo a las cuatro de la tarde y aun así me coge el teléfono. Gracias por guardarme todos los secretos, incluida la noche de karaoke que acordamos que nunca pasó. A cambio, no le contaré a nadie lo del conejo de peluche. Ahora en serio: la vida contigo es más ruidosa, más tonta y mucho más fácil. El jueves, unas cañas. La primera ronda es mía.",
        },
        {
          type: "p",
          text: "Si le escribes por su cumpleaños, la [carta de cumpleaños para tu mejor amiga](/blog/birthday-letter-to-best-friend) tiene ocho cartas más pensadas para ese día.",
        },
        { type: "h2", text: "Cuánto debe ocupar una carta para tu mejor amiga" },
        {
          type: "p",
          text: "Entre media página y una página, unas 200 a 400 palabras, basta para una carta sin ocasión. Una tarjeta admite de tres a seis frases, y una carta que abre en el móvil se lee mejor por debajo de 300 palabras. Importa más el detalle que la extensión: deja de escribir cuando se acaben los detalles concretos, porque el relleno es lo que se salta.",
        },
        {
          type: "table",
          head: ["Formato", "Extensión", "Ideal para"],
          rows: [
            ["Una tarjeta a mano", "De tres a seis frases", "Metida en un bolso, un libro o un paquete"],
            ["Una carta a mano", "De 200 a 400 palabras", "Dársela en persona o enviársela si se ha mudado"],
            ["Una carta digital enviada por enlace", "De 100 a 300 palabras, con algunas fotos", "Una amiga lejos, o una carta que deba abrirse a una hora concreta"],
            ["Leída en voz alta", "Menos de dos minutos", "Una despedida, una boda, una cena de cumpleaños"],
          ],
        },
        { type: "h2", text: "Cómo darle la carta a tu mejor amiga" },
        {
          type: "p",
          text: "Dásela un día cualquiera en que no vaya con prisa, y no la mires mientras la lee salvo que te lo pida. Una carta en papel es preciosa para una amiga que vive lejos. Una digital puede llegar cuando tú elijas, para que la abra un domingo por la mañana, la noche antes de una entrevista o el día después de mudarse.",
        },
        {
          type: "list",
          items: [
            "**Escóndela donde la encuentre más tarde:** el bolsillo del abrigo, el libro que está leyendo, la maleta antes de un viaje.",
            "**Mándasela la noche antes de algo difícil:** un primer día, un examen, una cita en el hospital.",
            "**Añade una foto** de las dos del recuerdo que cuentas en la carta.",
            "**Para una amiga que acaba de mudarse**, unas [cartas \"ábrela cuando\"](/blog/open-when-letter-ideas) le dan una carta corta para cada tipo de día que va a tener.",
            "**No la subas a redes.** Una publicación de cumpleaños es para un público; una carta es para una sola lectora.",
          ],
        },
        {
          type: "p",
          text: "Dársela en persona es la versión más antigua de todo esto. En un estudio de 2005 dirigido por el psicólogo Martin Seligman, las personas que escribieron y entregaron una carta de agradecimiento a alguien a quien nunca habían dado las gracias como es debido tuvieron, de los cinco ejercicios probados, la mayor subida de felicidad un mes después, según explica [Greater Good in Action](https://ggia.berkeley.edu/practice/gratitude_letter), de la Universidad de California en Berkeley. A los seis meses el efecto había pasado, lo que es un buen argumento para escribirle otra el año que viene.",
        },
        {
          type: "p",
          text: "Si la carta forma parte de un regalo, nuestra página de [regalos digitales](/gifts) y las ideas para tu [mejor amiga](/gifts/for-best-friend) muestran qué combina bien con unas palabras, y la página de [regalos sin motivo](/occasions/just-because) reúne regalos que no necesitan fecha. En Ethos, un regalo de pago se puede programar para que se abra a una hora concreta en su zona horaria.",
        },
        {
          type: "template",
          slug: "the-letter",
          note: "Para la carta en sí. Ella toca para romper un sello de lacre, la carta se despliega sobre un escritorio a la luz de una vela, tus palabras aparecen escritas a mano y tus fotos caen como polaroids. {note:Gratis como nota corta de hasta 500 caracteres, suficiente para cualquiera de las ocho cartas de arriba. La carta completa y las fotos vienen con «Hazlo especial», de pago único ([precios](/pricing)).|Gratis con la carta entera y tus fotos.}",
        },
        {
          type: "template",
          slug: "scrapbook",
          note: "Para una amiga con la que tienes años de fotos. Tus fotos caen en la página como polaroids, una tira de fotomatón y un carrete, con una nota rasgada escrita a mano, una carta tuya a máquina y su canción sonando. Uno de sus diseños de página se llama Persona favorita. De pago único ([precios](/pricing)).",
        },
      ],
      faq: [
        {
          q: "¿Cómo escribir una carta para mi mejor amiga?",
          a: "Escribe cinco partes cortas: por qué le escribes ahora, un recuerdo contado con detalle, algo concreto que hizo por ti, qué es para ti hoy y un plan con fecha. Usa el nombre con el que la llamas y tu forma normal de hablar. Con 200 a 400 palabras basta.",
        },
        {
          q: "¿Cómo empezar una carta para mi mejor amiga?",
          a: "Empieza con el nombre con el que la llamas de verdad y una frase sobre por qué le escribes: \"He encontrado la foto de la casa del lago y tenía que decirte algo\". Una carta sin ocasión se lee mejor cuando la primera frase lo explica, para que no piense que pasa algo malo.",
        },
        {
          q: "¿Qué le escribo a mi mejor amiga para hacerla llorar?",
          a: "Dale las gracias por un día concreto en que estuvo ahí y dile lo que significó: \"Gracias por quedarte conmigo en el hospital en octubre. Nunca te dije cuánto me ayudó\". Nombrar el día emociona mucho más que cualquier lista de cumplidos.",
        },
        {
          q: "¿Cuánto debe ocupar una carta para mi mejor amiga?",
          a: "Entre media página y una página, unas 200 a 400 palabras. Una tarjeta admite de tres a seis frases, y una carta que se lee en el móvil funciona mejor por debajo de 300 palabras. Deja de escribir cuando se acaben los detalles concretos.",
        },
        {
          q: "¿Qué le escribo a mi mejor amiga si se va a vivir lejos?",
          a: "Cuéntale cómo os conocisteis, dile lo que vas a echar de menos con cosas concretas y termina con promesas que vayas a cumplir: una llamada a la semana, un audio cuando pase algo gracioso, una visita con el mes ya decidido. Dásela antes del día de la mudanza, para que no se pierda entre las cajas.",
        },
      ],
    },
  },
};
