import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "letter-to-my-sister",
  published: "2027-01-02",
  occasion: "just-because",
  templates: ["the-letter", "keepsake"],
  content: {
    en: {
      title: "Letter to my sister: what to write, with examples",
      description: "What to put in a letter to your sister, older or younger, for her wedding, a new baby or after a falling-out, with a structure and six sample letters.",
      keyword: "letter to my sister",
      lead: "A letter to your sister works when it does what you rarely do out loud: names one memory only the two of you share, tells her what she taught you or what you admire now, and says thank you, sorry or I love you in plain words. One page is enough. Below are a structure, six sample letters and when to give each one.",
      takeaways: [
        "One shared memory, one thing you admire now, and the words you don't usually say.",
        "One page, 250 to 400 words. Write it like you text her, not like a card.",
        "An older sister wants to hear what she taught you. A younger one wants to hear you're proud.",
        "After a falling-out, apologise for your part and don't ask for a reply.",
      ],
      body: [
        { type: "h2", text: "What to write in a letter to your sister" },
        {
          type: "p",
          text: "Write about one thing only the two of you remember, one thing about her now that you admire, and the sentence you've never quite said: thank you, I'm sorry, I'm proud of you or I love you. Most siblings go years without saying any of these out loud, so on paper they carry more weight than you'd expect.",
        },
        {
          type: "p",
          text: "Before you start, jot down quick answers to these. You'll use two or three, and one usually turns out to be the heart of the letter:",
        },
        {
          type: "list",
          items: [
            "**What do only the two of you remember?** The back seat on long drives, the song you made up about the neighbour's dog, the night you both hid in the bathroom during a party.",
            "**What did she do for you that she's probably forgotten?** Covered for you, lent you her jacket for an interview, sat on the phone with you until 2 a.m.",
            "**What is she good at now?** The way she handles her job, her kids, a hard diagnosis, a new city. Be specific: \"you always know what to say to Dad\" beats \"you're amazing\".",
            "**What have you never said?** That you copied her. That you were jealous. That you were wrong about that boyfriend, or right and sorry you said so.",
            "**What's coming up?** A wedding, a baby, a move, a birthday with a zero in it. It gives the letter a reason and a date.",
          ],
        },
        {
          type: "p",
          text: "If this is for her birthday and you want a shorter message instead, our [birthday wishes for your sister](/blog/happy-birthday-sister) has lines by type of sister, from funny to teary.",
        },
        { type: "h2", text: "A simple structure for a letter to your sister" },
        {
          type: "p",
          text: "Five short paragraphs are enough: open the way you talk to her, tell one memory with a place and a detail, say what you see in her now, say the thing you came to say, and close with something that sounds like you. That's about 250 to 400 words, one page, two minutes to read. The samples further down are shorter on purpose: take one as your first draft, then add your own scene and the things only you know about her.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Open the way you talk.** Her nickname, \"Hey you\" or just her name. If you've never called her \"Dearest sister\", don't start now.",
            "**One memory.** A scene, not a summary. \"The summer we painted the shed purple\" beats \"all our childhood adventures\".",
            "**Who she is now.** Two specific things you've noticed as adults. This is the part siblings almost never hear.",
            "**The reason for the letter.** Thank you, sorry, congratulations, I miss you. Say it in one plain sentence before you add anything.",
            "**Close like yourself.** An inside joke, a promise (\"I'll call on Sundays\"), \"Love you\" and your name, or the name only she calls you.",
          ],
        },
        {
          type: "p",
          text: "Don't worry about getting the words right. In a [2018 study in Psychological Science](https://pubmed.ncbi.nlm.nih.gov/29949445/), Amit Kumar and Nicholas Epley asked people to write a letter of thanks to someone who had mattered to them. The writers underestimated how happy the letters would make the recipients and overestimated how awkward they'd feel. The writers worried about how well they'd put things. The recipients noticed the warmth.",
        },
        { type: "h2", text: "A letter to your older sister" },
        {
          type: "p",
          text: "An older sister usually did the hard things first: the first curfew fight, the first job, the first heartbreak, with you watching from the stairs. So the best letter to her says what you learned by watching, and thanks her for something specific she did for you that she has almost certainly forgotten.",
        },
        {
          type: "quote",
          text: "You were nine when I was born and, according to family legend, you asked if they could take me back. Then you taught me to ride a bike on the hill behind the school, took the blame for the broken lamp, and drove three hours when I called you crying from my first job. I don't think I've ever said thank you for any of it. So: thank you. Most of what I know about being brave, I learned watching you do things first. I love you. You can have the front seat.",
        },
        { type: "h2", text: "A letter to your younger sister" },
        {
          type: "p",
          text: "A younger sister has spent her whole life being the little one, so the line she wants is that you see her as an adult now and you're proud of who she became. Add an apology for something from childhood if you have one. Big siblings almost always do, and she remembers it.",
        },
        {
          type: "quote",
          text: "I remember the day you came home from the hospital, tiny and furious, and I decided you were mine to look after. You don't need looking after anymore. You moved to a city where you knew nobody and made it yours in a year, and I tell everyone about it, probably too often. I'm sorry for every time I told you to go away when my friends came over. You were more fun than all of them.",
        },
        { type: "h2", text: "A birthday letter to your sister" },
        {
          type: "p",
          text: "A birthday letter is the easiest one to give, because she's expecting a message anyway and a real letter stands out from the rest. Tie it to the years: one small moment from the last twelve months or from long ago, what you like about who she is at this age, and the wish.",
        },
        {
          type: "quote",
          text: "Happy birthday. Every year I mean to say more than that, so here it is. I still think about the night before my exam when you made toast at midnight and quizzed me until I stopped panicking. You probably don't remember. I do. You're still the first person I want to tell when something goes right, and I like who you've become, even the part that reorganises my kitchen. I love you. Cake is on me.",
        },
        { type: "h2", text: "A letter for her wedding day or a new baby" },
        {
          type: "p",
          text: "Big days make the best excuse, because a letter is expected and nobody finds it strange. For a wedding, give it to her in the morning while she's getting ready, not at the reception. For a new baby, wait a week or two, until the visitors thin out and the tiredness sets in.",
        },
        { type: "h3", text: "On her wedding morning" },
        {
          type: "quote",
          text: "We shared a bedroom for eleven years and a bathroom for sixteen, so I've seen you at your worst, and today I get to see you at your happiest. He's lucky, and I've told him so, with a look he understood. Whatever happens next, you still have a key to my place and a sister who picks up at 3 a.m. Now go and get married. Try not to trip.",
        },
        {
          type: "p",
          text: "If you're also giving a toast, keep the childhood stories for the speech and the private things for the letter. Our [maid of honor speech](/blog/maid-of-honor-speech) guide has an example written by a sister.",
        },
        { type: "h3", text: "When she becomes a mother" },
        {
          type: "quote",
          text: "I watched you hold him yesterday and you did the thing Dad used to do, the little sway from foot to foot, and I had to go and stand in the corridor for a minute. You're going to be so good at this. You practised on me for years. I'm twenty minutes away, the freezer is full of lasagne, and I can take the night shift on Fridays.",
        },
        { type: "h2", text: "A letter to your sister after a falling-out" },
        {
          type: "p",
          text: "After a fight or a long silence, keep the letter short. Apologise for your part without a \"but\", say you miss her with one small, specific detail, and tell her she doesn't have to answer. A letter that reargues the fight, or asks for an apology back, usually starts the next one.",
        },
        {
          type: "quote",
          text: "I've started this letter four times, so I'm just going to say it. I'm sorry for what I said at Christmas. I was wrong, and I said it in front of everyone, which made it worse. I miss you. I miss sending you photos of terrible restaurant menus. You don't have to answer this. I just didn't want another year to go by without you knowing I'm sorry and I love you.",
        },
        {
          type: "p",
          text: "It's worth the discomfort. [NPR reported in 2024](https://www.npr.org/sections/health-shots/2024/04/27/1246380504/siblings-happiness-relationship-family-age) on research by Megan Gilligan and colleagues, who have followed large groups of siblings for decades: people who described more warmth with a sibling at 23 had fewer symptoms of anxiety and depression at 41. It's a correlation, not proof that warmth causes it, but it's a good reason not to let the silence run another year.",
        },
        {
          type: "tip",
          title: "Sleep on it",
          text: "Write the apology letter, then read it the next morning as if you were her. Cut any sentence that explains why you did it. What's left is the letter.",
        },
        { type: "h2", text: "When to give your sister the letter" },
        {
          type: "p",
          text: "Any day works, and an ordinary one can hit hardest because she isn't expecting it. If you want an occasion, pick one where she'll have a quiet minute to read it: the morning of her birthday, her wedding morning, a week after a baby, the night before she moves, or the day you'd normally call.",
        },
        {
          type: "table",
          head: ["Moment", "What the letter does", "How to give it"],
          rows: [
            ["Her birthday", "Looks back and says what she means to you", "First thing in the morning, before the messages pile up"],
            ["Her wedding morning", "Says the private things the toast can't", "Handed over while she's getting ready"],
            ["A new baby", "Tells her she'll be good at this, and offers real help", "A week or two in, with food"],
            ["She's moving away", "Says what you'll miss, and how you'll stay close", "In her bag, to find when she unpacks"],
            ["After a fight", "Apologises without asking for anything back", "Sent, then left alone"],
            ["No reason at all", "Thanks her for something she's forgotten", "Any Tuesday"],
          ],
        },
        { type: "h2", text: "What to leave out" },
        {
          type: "p",
          text: "Leave out anything you wouldn't want your parents to read, because letters between sisters get kept and found. That means no score-settling, no comparisons between you, no gossip about the rest of the family, and no jokes that only work when she can hear your tone of voice.",
        },
        {
          type: "list",
          items: [
            "**Who was the favourite.** Even as a joke, it reopens old arguments on paper.",
            "**Advice she didn't ask for.** About her partner, her job or her kids. Save it for a conversation.",
            "**\"Best sister in the world.\"** One true detail says more than any superlative.",
            "**A long list of memories.** One scene told well beats ten named in passing.",
          ],
        },
        { type: "h2", text: "Send it to her phone" },
        {
          type: "p",
          text: "If she lives far away, or you want it to arrive at a set moment, send the letter as a link to her phone. With the paid extras it can include a few photos of the two of you as kids and stay locked until the moment you choose in her time zone, such as the morning of her wedding.",
        },
        {
          type: "p",
          text: "A [digital gift](/gifts) like this works for a sister the same way it does for a best friend; our [letter to your best friend](/blog/letter-to-my-best-friend) has more samples in that spirit, and there are other ideas on the [just because page](/occasions/just-because).",
        },
        {
          type: "template",
          slug: "the-letter",
          note: "For the letter itself. She taps to break a wax seal, the letter unfolds on a candle-lit desk, your words appear in handwriting and your photos drop in as polaroids. {note:Free as a short note of up to 500 characters, enough for the apology letter above. The full letter, photos and scheduling come with \"Make it special\", paid once ([prices](/pricing)).|The whole letter and your photos go out free; scheduling comes with \"Make it special\", paid once ([prices](/pricing)).}",
        },
        {
          type: "template",
          slug: "keepsake",
          note: "For a letter that goes with childhood photos. She breaks a wax seal and scrolls through a box of kept things: your first photo under pressed flowers, a ticket that admits her to whatever you write on it, one word torn out of a book, and a gold locket that opens on a tap to a photo. Your letter comes last, typed on aged paper. It's {free:keepsake}.",
        },
      ],
      faq: [
        {
          q: "How do I write a letter to my sister?",
          a: "Start the way you talk to her, tell one memory only the two of you share, say two specific things you admire about her now, then say the thing you came to say: thank you, sorry, congratulations or I love you. Close with something that sounds like you. One page is enough.",
        },
        {
          q: "How do I start a letter to my sister?",
          a: "Use her name or the nickname you actually call her, then go straight to a scene, such as \"I was thinking about the summer we painted the shed purple\". Skip openings you'd never say out loud, like \"Dearest sister\", because they make the rest of the letter feel stiff.",
        },
        {
          q: "What should I say to my sister to make her cry?",
          a: "Tell her something she did for you that she has forgotten, and what it meant. Tears usually come from a specific, small memory and a plain sentence after it, like \"I never said thank you\", not from big words about sisterhood.",
        },
        {
          q: "How long should a letter to my sister be?",
          a: "About one page, 250 to 400 words, which takes two minutes to read. After a falling-out, shorter is better: a paragraph or two that apologises and says you miss her. A long letter can read like an argument.",
        },
        {
          q: "How do I write a letter to my sister after a fight?",
          a: "Apologise for your own part without adding \"but\", mention one small thing you miss about her, and say she doesn't have to reply. Leave out who started it and what she did. Read it again the next morning and cut anything that explains or defends.",
        },
      ],
    },
    es: {
      title: "Carta para mi hermana: qué escribir, con ejemplos",
      description: "Qué poner en una carta para tu hermana, mayor o pequeña, para su boda, un bebé o después de una pelea, con una estructura y seis cartas de ejemplo.",
      keyword: "carta para mi hermana",
      lead: "Una carta para tu hermana funciona cuando hace lo que casi nunca hacéis en voz alta: cuenta un recuerdo que solo compartís vosotras, le dice qué te enseñó o qué admiras de ella ahora, y dice gracias, perdón o te quiero con palabras sencillas. Con una página basta. Abajo tienes una estructura, seis cartas de ejemplo y cuándo dar cada una.",
      takeaways: [
        "Un recuerdo compartido, algo que admiras de ella ahora y lo que normalmente no le dices.",
        "Una página, de 250 a 400 palabras. Escríbela como le escribes por WhatsApp, no como una tarjeta.",
        "A una hermana mayor le gusta oír qué le enseñó. A una pequeña, que sientes orgullo de ella.",
        "Después de una pelea, pide perdón por tu parte y no le pidas que conteste.",
      ],
      body: [
        { type: "h2", text: "Qué escribir en una carta para tu hermana" },
        {
          type: "p",
          text: "Escribe sobre algo que solo recordáis vosotras dos, sobre algo de ella ahora que admiras y sobre la frase que nunca le has dicho del todo: gracias, lo siento, estoy orgullosa de ti o te quiero. Muchos hermanos pasan años sin decirse ninguna de estas cosas en voz alta, así que por escrito pesan más de lo que esperas.",
        },
        {
          type: "p",
          text: "Antes de empezar, apunta respuestas rápidas a estas preguntas. Usarás dos o tres, y una suele acabar siendo el corazón de la carta:",
        },
        {
          type: "list",
          items: [
            "**¿Qué recordáis solo vosotras?** El asiento de atrás en los viajes largos, la canción que os inventasteis sobre el perro del vecino, la noche que os escondisteis en el baño durante una fiesta.",
            "**¿Qué hizo por ti que seguramente ha olvidado?** Te cubrió, te prestó su chaqueta para una entrevista, se quedó al teléfono contigo hasta las dos de la mañana.",
            "**¿En qué es buena ahora?** Cómo lleva su trabajo, a sus hijos, un diagnóstico difícil, una ciudad nueva. Concreta: «siempre sabes qué decirle a papá» dice más que «eres increíble».",
            "**¿Qué no le has dicho nunca?** Que la copiabas. Que le tenías envidia. Que te equivocaste con aquel novio, o que acertaste y sientes habérselo dicho.",
            "**¿Qué se acerca?** Una boda, un bebé, una mudanza, un cumpleaños redondo. Le da a la carta un motivo y una fecha.",
          ],
        },
        {
          type: "p",
          text: "Si es para su cumpleaños y prefieres un mensaje más corto, en nuestras [felicitaciones para tu hermana](/blog/happy-birthday-sister) tienes frases para cada tipo de hermana, de las graciosas a las que hacen llorar.",
        },
        { type: "h2", text: "Una estructura sencilla para la carta a tu hermana" },
        {
          type: "p",
          text: "Bastan cinco párrafos cortos: empieza como le hablas, cuenta un recuerdo con un lugar y un detalle, dile lo que ves en ella ahora, di lo que has venido a decir y cierra con algo que suene a ti. Son entre 250 y 400 palabras, una página, dos minutos de lectura. Los ejemplos de más abajo son más cortos a propósito: usa uno como primer borrador y añade tu propia escena y lo que solo tú sabes de ella.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Empieza como le hablas.** Su mote, «Oye, tú» o su nombre sin más. Si nunca la has llamado «Querida hermana», no empieces ahora.",
            "**Un recuerdo.** Una escena, no un resumen. «El verano que pintamos la caseta de morado» dice más que «todas nuestras aventuras de pequeñas».",
            "**Quién es ahora.** Dos cosas concretas que has notado ya de adultas. Es la parte que los hermanos casi nunca oyen.",
            "**El motivo de la carta.** Gracias, perdón, enhorabuena, te echo de menos. Dilo en una frase sencilla antes de añadir nada.",
            "**Cierra como tú.** Una broma vuestra, una promesa («te llamo los domingos»), «Te quiero» y tu nombre, o el mote que solo usa ella.",
          ],
        },
        {
          type: "p",
          text: "No te preocupes por encontrar las palabras perfectas. En un [estudio de 2018 publicado en Psychological Science](https://pubmed.ncbi.nlm.nih.gov/29949445/), Amit Kumar y Nicholas Epley pidieron a varias personas que escribieran una carta de agradecimiento a alguien importante en su vida. Quienes escribían subestimaron lo contentos que se pondrían quienes la recibían y sobrestimaron lo incómodos que se sentirían. A quien escribía le preocupaba expresarse bien. A quien la recibía le llegaba el cariño.",
        },
        { type: "h2", text: "Carta para tu hermana mayor" },
        {
          type: "p",
          text: "Una hermana mayor suele haber hecho primero las cosas difíciles: la primera pelea por la hora de llegar, el primer trabajo, el primer desengaño, contigo mirando desde la escalera. Por eso la mejor carta para ella le cuenta lo que aprendiste mirándola y le agradece algo concreto que hizo por ti y que casi seguro ha olvidado.",
        },
        {
          type: "quote",
          text: "Tenías nueve años cuando nací y, según la leyenda familiar, preguntaste si podían devolverme. Luego me enseñaste a ir en bici en la cuesta de detrás del colegio, cargaste con la culpa de la lámpara rota y condujiste tres horas cuando te llamé llorando desde mi primer trabajo. Creo que nunca te he dado las gracias por nada de eso. Así que: gracias. Casi todo lo que sé de ser valiente lo aprendí viéndote hacer las cosas primero. Te quiero. Te dejo el asiento de delante.",
        },
        { type: "h2", text: "Carta para tu hermana pequeña" },
        {
          type: "p",
          text: "Una hermana pequeña se ha pasado la vida siendo la pequeña, así que la frase que quiere leer es que ya la ves como una adulta y que estás orgullosa de la persona en que se ha convertido. Añade una disculpa de la infancia si la tienes. Los hermanos mayores casi siempre tienen una, y ella la recuerda.",
        },
        {
          type: "quote",
          text: "Me acuerdo del día que llegaste a casa del hospital, diminuta y enfadadísima, y decidí que cuidarte era cosa mía. Ya no necesitas que nadie te cuide. Te fuiste a una ciudad donde no conocías a nadie y en un año la hiciste tuya, y se lo cuento a todo el mundo, seguramente demasiado. Perdona por todas las veces que te dije que te fueras cuando venían mis amigas. Eras más divertida que todas ellas.",
        },
        { type: "h2", text: "Carta de cumpleaños para tu hermana" },
        {
          type: "p",
          text: "La carta de cumpleaños es la más fácil de dar, porque ya espera un mensaje y una carta de verdad destaca entre todos los demás. Que hable del tiempo que pasa: un momento pequeño de los últimos doce meses o de hace mucho, lo que te gusta de quién es a esta edad, y el deseo.",
        },
        {
          type: "quote",
          text: "Feliz cumpleaños. Todos los años quiero decirte algo más que eso, así que allá va. Todavía me acuerdo de la noche antes de aquel examen, cuando hiciste tostadas a las doce y me estuviste preguntando hasta que se me pasaron los nervios. Seguramente no te acuerdas. Yo sí. Sigues siendo la primera persona a la que quiero contárselo cuando algo me sale bien, y me gusta en quién te has convertido, incluso la parte que me reorganiza la cocina. Te quiero. La tarta la pongo yo.",
        },
        { type: "h2", text: "Carta para su boda o para cuando tiene un bebé" },
        {
          type: "p",
          text: "Los grandes días son la mejor excusa, porque una carta es lo esperado y a nadie le parece raro. Para una boda, dásela por la mañana mientras se arregla, no en el banquete. Para un bebé, espera una o dos semanas, cuando ya no vienen tantas visitas y el cansancio se nota.",
        },
        { type: "h3", text: "La mañana de su boda" },
        {
          type: "quote",
          text: "Compartimos habitación once años y baño dieciséis, así que te he visto en tus peores momentos, y hoy te voy a ver en el más feliz. Él tiene suerte, y se lo he dicho, con una mirada que entendió. Pase lo que pase, sigues teniendo llave de mi casa y una hermana que coge el teléfono a las tres de la mañana. Ahora ve y cásate. Intenta no tropezar.",
        },
        {
          type: "p",
          text: "Si además vas a dar un discurso, guarda las anécdotas de la infancia para el discurso y lo íntimo para la carta. Nuestra guía del [discurso de dama de honor](/blog/maid-of-honor-speech) tiene un ejemplo escrito por una hermana.",
        },
        { type: "h3", text: "Cuando se convierte en madre" },
        {
          type: "quote",
          text: "Ayer te vi con él en brazos y hiciste lo que hacía papá, ese balanceo de un pie a otro, y tuve que salir un minuto al pasillo. Lo vas a hacer genial. Llevas años practicando conmigo. Estoy a veinte minutos, tengo el congelador lleno de lasaña y puedo quedarme los viernes por la noche.",
        },
        { type: "h2", text: "Carta para tu hermana después de una pelea" },
        {
          type: "p",
          text: "Después de una pelea o de un largo silencio, que la carta sea corta. Pide perdón por tu parte sin ningún «pero», dile que la echas de menos con un detalle pequeño y concreto, y dile que no tiene que contestar. Una carta que vuelve a discutir la pelea, o que pide una disculpa a cambio, suele provocar la siguiente.",
        },
        {
          type: "quote",
          text: "He empezado esta carta cuatro veces, así que lo voy a decir sin más. Siento lo que dije en Navidad. Me equivoqué, y encima lo dije delante de todos. Te echo de menos. Echo de menos mandarte fotos de cartas de restaurante horribles. No tienes que contestar. Solo quería que no pasara otro año sin que supieras que lo siento y que te quiero.",
        },
        {
          type: "p",
          text: "Merece la pena el mal rato. La radio pública estadounidense [NPR contó en 2024](https://www.npr.org/sections/health-shots/2024/04/27/1246380504/siblings-happiness-relationship-family-age) la investigación de Megan Gilligan y su equipo, que llevan décadas siguiendo a grandes grupos de hermanos: quienes describían más cariño con un hermano a los 23 años tenían menos síntomas de ansiedad y depresión a los 41. Es una correlación, no una prueba de que el cariño sea la causa, pero es un buen motivo para no dejar que el silencio dure otro año.",
        },
        {
          type: "tip",
          title: "Consúltalo con la almohada",
          text: "Escribe la carta de disculpa y léela a la mañana siguiente como si fueras ella. Quita cualquier frase que explique por qué lo hiciste. Lo que queda es la carta.",
        },
        { type: "h2", text: "Cuándo darle la carta a tu hermana" },
        {
          type: "p",
          text: "Cualquier día sirve, y uno normal puede llegar más hondo porque no se lo espera. Si quieres una ocasión, elige una en la que tenga un minuto tranquilo para leerla: la mañana de su cumpleaños, la mañana de su boda, una semana después de tener un bebé, la noche antes de mudarse o el día que normalmente la llamarías.",
        },
        {
          type: "table",
          head: ["Momento", "Qué hace la carta", "Cómo dársela"],
          rows: [
            ["Su cumpleaños", "Mira atrás y le dice lo que significa para ti", "A primera hora, antes de que se acumulen los mensajes"],
            ["La mañana de su boda", "Dice lo íntimo que no cabe en el discurso", "En mano mientras se arregla"],
            ["Un bebé", "Le dice que lo hará bien y le ofrece ayuda de verdad", "A la semana o a las dos, con comida"],
            ["Se muda lejos", "Dice lo que echarás de menos y cómo seguiréis cerca", "En su maleta, para que la encuentre al deshacerla"],
            ["Después de una pelea", "Pide perdón sin pedir nada a cambio", "Se manda y se deja estar"],
            ["Sin ningún motivo", "Le agradece algo que ha olvidado", "Un martes cualquiera"],
          ],
        },
        { type: "h2", text: "Qué no poner" },
        {
          type: "p",
          text: "Deja fuera lo que no querrías que leyeran tus padres, porque las cartas entre hermanas se guardan y acaban apareciendo. Eso significa nada de ajustar cuentas, nada de compararos, nada de cotilleos sobre el resto de la familia y ninguna broma que solo funcione si oye tu tono de voz.",
        },
        {
          type: "list",
          items: [
            "**Quién era la favorita.** Aunque sea en broma, reabre discusiones antiguas por escrito.",
            "**Consejos que no ha pedido.** Sobre su pareja, su trabajo o sus hijos. Guárdalos para una conversación.",
            "**«La mejor hermana del mundo».** Un detalle verdadero dice más que cualquier superlativo.",
            "**Una lista larga de recuerdos.** Una escena bien contada vale más que diez nombradas de pasada.",
          ],
        },
        { type: "h2", text: "Mándasela al móvil" },
        {
          type: "p",
          text: "Si vive lejos, o quieres que llegue en un momento concreto, mándale la carta como un enlace al móvil. Con los extras de pago, puede llevar unas cuantas fotos vuestras de pequeñas y quedarse cerrado hasta el momento que elijas en su zona horaria, por ejemplo la mañana de su boda.",
        },
        {
          type: "p",
          text: "Un [regalo digital](/gifts) así funciona con una hermana igual que con una mejor amiga; en nuestra [carta para tu mejor amiga](/blog/letter-to-my-best-friend) tienes más ejemplos en esa línea, y hay otras ideas en la [página de porque sí](/occasions/just-because).",
        },
        {
          type: "template",
          slug: "the-letter",
          note: "Para la carta en sí. Ella toca para romper un sello de lacre, la carta se despliega sobre un escritorio a la luz de una vela, tus palabras aparecen escritas a mano y tus fotos caen como polaroids. {note:Gratis como nota corta de hasta 500 caracteres, suficiente para la carta de disculpa de arriba. La carta completa, las fotos y la programación vienen con «Hazlo especial», de pago único ([precios](/pricing)).|La carta entera y tus fotos salen gratis; programarla viene con «Hazlo especial», de pago único ([precios](/pricing)).}",
        },
        {
          type: "template",
          slug: "keepsake",
          note: "Para una carta que va con fotos de la infancia. Ella rompe un sello de lacre y baja por una caja de cosas guardadas: tu primera foto bajo flores prensadas, un billete que le deja entrar a lo que tú escribas en él, una palabra arrancada de un libro y un relicario de oro que se abre con un toque a una foto. Tu carta llega al final, escrita a máquina en papel envejecido. Es {free:keepsake}.",
        },
      ],
      faq: [
        {
          q: "¿Cómo escribir una carta para mi hermana?",
          a: "Empieza como le hablas, cuenta un recuerdo que solo compartís vosotras, dile dos cosas concretas que admiras de ella ahora y luego di lo que has venido a decir: gracias, perdón, enhorabuena o te quiero. Cierra con algo que suene a ti. Con una página basta.",
        },
        {
          q: "¿Cómo empezar una carta para mi hermana?",
          a: "Usa su nombre o el mote con el que la llamas de verdad, y pasa directamente a una escena, por ejemplo «Estaba pensando en el verano que pintamos la caseta de morado». Evita los comienzos que nunca dirías en voz alta, como «Querida hermana», porque hacen que el resto suene rígido.",
        },
        {
          q: "¿Qué decirle a mi hermana para que llore?",
          a: "Cuéntale algo que hizo por ti y que ha olvidado, y lo que significó. Las lágrimas suelen venir de un recuerdo pequeño y concreto seguido de una frase sencilla, como «nunca te di las gracias», no de grandes palabras sobre la hermandad.",
        },
        {
          q: "¿Qué extensión debe tener una carta para mi hermana?",
          a: "Más o menos una página, de 250 a 400 palabras, que se leen en dos minutos. Después de una pelea, mejor más corta: uno o dos párrafos que pidan perdón y digan que la echas de menos. Una carta larga puede parecer una discusión.",
        },
        {
          q: "¿Cómo escribir una carta a mi hermana después de una pelea?",
          a: "Pide perdón por tu parte sin añadir «pero», menciona algo pequeño que echas de menos de ella y dile que no tiene que contestar. Deja fuera quién empezó y lo que hizo ella. Vuelve a leerla a la mañana siguiente y quita todo lo que explique o defienda.",
        },
      ],
    },
  },
};
