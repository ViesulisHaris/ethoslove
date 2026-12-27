import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "secret-admirer-notes",
  published: "2026-12-27",
  occasion: "valentines",
  templates: ["fortune-cookie", "doodle-note"],
  content: {
    en: {
      title: "Secret admirer notes: what to write and when to reveal",
      description: "Secret admirer notes that charm rather than alarm: what to write, lines to borrow, where to leave one, and how to reveal yourself without it getting awkward.",
      keyword: "secret admirer notes",
      lead: "A good secret admirer note is short and specific: their name, one thing you've genuinely noticed about them, and a line that asks for nothing back, signed “your secret admirer”. Keep it to a few sentences, compliment what they do rather than how they look, and plan to reveal yourself within a week or two. Below are lines to borrow, places to leave one, and how to own up without making it awkward.",
      takeaways: [
        "Four parts: their name, what you noticed, a line that asks for nothing, the signature. Five sentences at most.",
        "Compliment something they chose or did, never their body or their routine.",
        "A note that shows you know their schedule or address stops being sweet.",
        "Reveal yourself within two weeks or after the third note, whichever comes first.",
        "For a partner, it's a game: they know it's you, and that's the fun.",
      ],
      body: [
        { type: "h2", text: "What to write in a secret admirer note" },
        {
          type: "p",
          text: "Write four things: their name, so it reaches the right person; one specific thing you've noticed about them; a line that asks for nothing in return; and the signature. Keep the whole note to five sentences at most. A secret admirer note works when it makes their day better, not when it makes them wonder who's watching.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Their name, spelled right.** “To Maya” beats “To the girl in the green coat”, which could be anyone and reads like surveillance.",
            "**One thing you noticed.** Something they chose or did: the book they recommended, how calmly they handled an angry customer, their terrible puns in the group chat. It shows you know them a little without describing their body.",
            "**A line that asks for nothing.** “I just wanted you to know” is the whole point. No “meet me at”, and no “do you feel the same?” in a first note.",
            "**The signature.** “Your secret admirer” is the classic. Add one small clue if you want them to guess.",
          ],
        },
        {
          type: "p",
          text: "What to leave out: how often you think about them, what they wore on Tuesday, where they live, anything sexual, and a poem you found online. Each one turns a compliment into a question about who you are and how much you know. If you'd sign your name to the note without blushing at any line, it's ready.",
        },
        { type: "h2", text: "Secret admirer notes to borrow" },
        {
          type: "p",
          text: "The best lines name one real thing about the person and stop there. Swap the detail in each example below for one only they would recognise, and keep the tone light: a first note should feel like a small, warm surprise. Here are lines for a crush, for a partner who knows it's you, and for a friend.",
        },
        { type: "h3", text: "For a crush" },
        {
          type: "quote",
          text: "Maya, the book you recommended got me through a long week. I wanted to say thank you without making it a thing. Your secret admirer",
        },
        {
          type: "list",
          items: [
            "“To Sam: you're the only person who laughs at the printer jokes. Someone noticed, and thinks it's great.”",
            "“You make Thursdays better. That's all.”",
            "“I hope someone tells you how funny you are more often. Consider this one.”",
            "“Happy Valentine's Day, Jo. Someone thinks you deserve flowers, and this is the paper version.”",
            "“The way you explain things makes people feel clever. I thought you should know.”",
          ],
        },
        { type: "h3", text: "For your partner, who knows it's you" },
        {
          type: "quote",
          text: "To the man who always leaves me the last slice of pizza: I've had my eye on you for six years. Your secret admirer (you know where I live)",
        },
        {
          type: "quote",
          text: "Someone in this house loves watching you concentrate on a crossword. Your secret admirer",
        },
        { type: "h3", text: "For a friend" },
        {
          type: "quote",
          text: "You're the friend everyone calls first. Someone thought you should hear it. Your secret admirer (platonic, before you panic)",
        },
        { type: "h3", text: "A short secret admirer letter" },
        {
          type: "p",
          text: "A letter has the same four parts, with room for one small story. Keep it to a single paragraph, write it by hand if they won't know your writing, and stop before it turns into a declaration.",
        },
        {
          type: "quote",
          text: "Dear Maya, last month the new person was eating lunch alone and you went over and sat with them without making a thing of it. I don't think you knew anyone saw. I did, and I like you a bit more every time I remember it. I don't need anything back; I only thought someone should say it out loud. Your secret admirer",
        },
        {
          type: "p",
          text: "For more short lines in the same spirit, see our [love notes for her](/blog/love-notes-for-her) and [love notes for him](/blog/love-notes-for-him). If the note is going inside a real card, [what to write in a Valentine's card](/blog/what-to-write-in-a-valentines-card) has lines by relationship.",
        },
        { type: "h2", text: "How to keep a secret admirer note sweet, not creepy" },
        {
          type: "p",
          text: "The line between sweet and creepy is what the note reveals about you. A compliment on their taste is sweet. A note that shows you know their schedule, their address or what they wore last week is unsettling, because the reader can't tell who has been paying that much attention.",
        },
        {
          type: "p",
          text: "Anonymity has always cut both ways. [Smithsonian magazine](https://www.smithsonianmag.com/history/nothing-says-i-hate-you-vinegar-valentine-180962109/) tells the story of Victorian “vinegar valentines”, cheap anonymous cards that insulted the person who got them. The scholar Annebella Pollen told the magazine that anonymous messages don't create bad behaviour, they create opportunities for it. A good note leaves the reader feeling safe enough to enjoy not knowing.",
        },
        {
          type: "table",
          head: ["Sweet", "Unsettling"],
          rows: [
            ["“I loved your talk on Tuesday.”", "“I saw you leave at 6:10 every night this week.”"],
            ["“Your laugh is the best thing in the group chat.”", "“You looked good in the blue shirt yesterday.”"],
            ["One note, or three at most", "A note every day for a month"],
            ["Left somewhere they'd look anyway, with their name on it", "Slipped under their door at night"],
            ["Revealed within a couple of weeks", "Still secret after they've asked who it is"],
          ],
        },
        {
          type: "p",
          text: "And some people shouldn't get one at all:",
        },
        {
          type: "list",
          items: [
            "**Someone who works for you, or someone you teach or grade.** With a power gap, an anonymous note is never just sweet.",
            "**Someone who has already said no.** A secret note asks them to say it again without knowing to whom.",
            "**A stranger.** A note from someone they've never spoken to, who knows their name, frightens more than it flatters.",
            "**Someone who seemed worried by the first one.** Stop, or own up straight away.",
          ],
        },
        { type: "h2", text: "How to deliver a secret admirer note" },
        {
          type: "p",
          text: "Leave it somewhere they'll look anyway, with their name on the outside: tucked into a book they're reading, beside a coffee on their desk or handed over by a friend who can keep a straight face. Morning is best, so it colours their whole day, and Valentine's Day makes the anonymity feel expected.",
        },
        {
          type: "list",
          items: [
            "**Inside a book or notebook they carry.** They find it later, on their own, which is kinder than reading it in front of people.",
            "**With a coffee or a single flower.** Something small beside it makes the note feel like a gift. If you order flowers, ask the florist to leave the card unsigned.",
            "**By mail.** Only if they gave you their address themselves: an unsigned letter from someone who shouldn't know where they live is frightening. Leave off the return address, and if they'd know your handwriting, write in capitals or type it.",
            "**Through one friend.** Only one: a secret shared with three people stops being a secret.",
            "**As a QR code on a card.** Texting a link from your own phone gives you away. A gift on Ethos comes as a link or a printable QR code, so print the code, write their name on the card and leave it where they'll find it.",
          ],
        },
        { type: "h2", text: "When and how to reveal yourself" },
        {
          type: "p",
          text: "Reveal yourself within one to two weeks, or after the third note, whichever comes first. Any longer and the guessing stops being fun and starts being stressful. Valentine's Day is the natural moment: a note in the morning, then the reveal in person or in a last message that evening.",
        },
        {
          type: "p",
          text: "A clue makes the reveal land. Put one small detail in every note that only makes sense once they know it's you: a nickname you share, a nod to a conversation you had, the same doodle in the corner. When you own up, they get to replay every note with your face in it.",
        },
        {
          type: "list",
          items: [
            "**In person, lightly:** “So, the notes. That was me. No pressure to say anything, I just didn't want you guessing forever.”",
            "**If you'd like a date:** “It was me. If you'd like to get a coffee and laugh about it, I'd like that. If not, I'm glad you know someone thinks you're great.”",
            "**In writing:** “Your secret admirer is me. I meant every word, and you don't owe me anything for it.”",
          ],
        },
        {
          type: "p",
          text: "If they aren't interested, say “Fair enough, I'm glad you liked the notes” and mean it. You set out to make their day better, and you did. If they are, our guide to [asking someone to be your Valentine](/blog/how-to-ask-someone-to-be-your-valentine) takes it from there, and these [questions to ask your crush](/blog/questions-to-ask-your-crush) help with the first coffee.",
        },
        { type: "h2", text: "A secret admirer note for your partner" },
        {
          type: "p",
          text: "With a partner, a secret admirer note is a game rather than a secret: they know it's you, and the fun is in pretending they don't. Hide one in their coat pocket a week before Valentine's Day, leave a second midweek, and sign the last one with your name on the day itself.",
        },
        {
          type: "p",
          text: "If you'd rather the note arrived on their phone, a [digital gift](/gifts) can carry the same game. Two of ours suit it, each with a free live demo and a one-time {price:single} unlock. A paid gift can be scheduled to open at a set time in their time zone, so it can land at 8 a.m. on 14 February. The sender name is whatever you type, so “Your secret admirer” fits. More ideas for the day are on our [Valentine's Day page](/occasions/valentines).",
        },
        {
          type: "template",
          slug: "fortune-cookie",
          note: "A week of clues in one go. They get a plate of fortune cookies, and each one cracks open on a slip you wrote. Make every slip a hint (“You once lent someone an umbrella and never got it back”), set the sender name to “Your secret admirer”, and put your real name in the message in the last cookie.",
        },
        {
          type: "template",
          slug: "doodle-note",
          note: "The last note in the game, for someone who already knows it's you. A folded note with their name on it opens, a pen writes your lines and draws the two of you as stick figures holding hands, and your question waits above two boxes. Both boxes say yes, so keep it for a partner or a crush who has said yes once already.",
        },
        { type: "h2", text: "Where secret admirer notes come from" },
        {
          type: "p",
          text: "Anonymous Valentine's notes go back at least to the 1700s. [Birmingham City Council's short history of valentines](https://www.birmingham.gov.uk/info/50139/explore_and_discover/1632/short_history_of_valentines) says the tradition of sending anonymous messages to loved ones on 14 February thrived in the 18th century and is as popular today.",
        },
        {
          type: "p",
          text: "According to the Smithsonian piece, people made their own valentines by hand before printers mass-produced them, and the earliest sweet valentines that survive are older than the earliest cruel ones. By the mid-19th century, printed cards had turned it into a craze, and Britain and the United States were sending millions of them, sweet and sour.",
        },
        {
          type: "p",
          text: "Very few of the insulting cards survive. Pollen's explanation is simple: people probably didn't keep the nasty ones, and they did keep the sentimental ones. Nearly two hundred years on, it's still the test of a secret admirer note. Write the kind someone keeps in a drawer.",
        },
      ],
      faq: [
        {
          q: "What do you write in a secret admirer note?",
          a: "Their name, one specific thing you've noticed and like about them, a line that asks for nothing back, and the signature “your secret admirer”. For example: “Maya, the book you recommended got me through a long week. I wanted to say thank you. Your secret admirer.” Keep it to five sentences at most.",
        },
        {
          q: "Is a secret admirer the same as a crush?",
          a: "Not quite. A crush is the feeling; a secret admirer is someone who acts on it without giving their name, usually with notes or small gifts. Most secret admirers have a crush on the person, but a secret admirer note can also be platonic, from a friend who wants to cheer someone up.",
        },
        {
          q: "What should I write back to a secret admirer?",
          a: "If there's a way to reply, keep it warm and open: “Thank you, this made my week. I'd love to know who you are.” If the notes make you uneasy rather than happy, don't reply. Keep them, and tell someone you trust, so you aren't left guessing alone.",
        },
        {
          q: "What can I sign instead of “secret admirer”?",
          a: "Anything that keeps the mystery but sounds like you: “Someone who thinks you're great”, “A fan of your playlists”, “Guess who”, a single initial, or a small doodle you repeat on every note. A repeated sign-off doubles as the clue that makes your reveal land.",
        },
        {
          q: "Is it creepy to leave a secret admirer note?",
          a: "Not if it's kind, short and about something they chose or did, and you reveal yourself within a week or two. It turns creepy when it shows you know their schedule or address, comments on their body, keeps coming after they look worried, or comes from a stranger or someone with power over them.",
        },
      ],
    },
    es: {
      title: "Cartas de admirador secreto: qué escribir y cómo desvelarte",
      description: "Cartas de admirador secreto que enamoran sin asustar: qué escribir, frases para copiar, dónde dejarlas y cómo desvelar quién eres sin que resulte incómodo.",
      keyword: "cartas de admirador secreto",
      lead: "Una buena carta de admirador secreto es corta y concreta: su nombre, algo que de verdad te ha llamado la atención de esa persona y una frase que no pida nada a cambio, firmada «tu admirador secreto». Que no pase de unas pocas frases, elogia lo que hace y no su físico, y piensa en desvelarte en una o dos semanas. Abajo tienes frases para copiar, sitios donde dejarla y cómo confesar sin que resulte incómodo.",
      takeaways: [
        "Cuatro partes: su nombre, lo que te ha llamado la atención, una frase que no pida nada y la firma. Cinco frases como mucho.",
        "Elogia algo que haya elegido o hecho, nunca su cuerpo ni sus rutinas.",
        "Una nota que demuestra que conoces sus horarios o su dirección deja de ser bonita.",
        "Desvélate en dos semanas como mucho o tras la tercera nota, lo que llegue antes.",
        "Con tu pareja es un juego: sabe que eres tú, y ahí está la gracia.",
      ],
      body: [
        { type: "h2", text: "Qué escribir en una carta de admirador secreto" },
        {
          type: "p",
          text: "Escribe cuatro cosas: su nombre, para que llegue a quien tiene que llegar; algo concreto que te haya llamado la atención; una frase que no pida nada a cambio; y la firma. Que la nota entera no pase de cinco frases. Una carta de admirador secreto funciona cuando le alegra el día, no cuando le hace preguntarse quién le está vigilando.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Su nombre, bien escrito.** «Para Lucía» es mejor que «Para la chica del abrigo verde», que podría ser cualquiera y suena a que la estás espiando.",
            "**Algo que te haya llamado la atención.** Algo que haya elegido o hecho: el libro que te recomendó, la calma con la que atendió a un cliente enfadado, sus chistes malísimos en el grupo. Demuestra que conoces un poco a esa persona sin hablar de su cuerpo.",
            "**Una frase que no pida nada.** «Solo quería que lo supieras» es justo la idea. Nada de «nos vemos en…» ni de «¿sientes lo mismo?» en la primera nota.",
            "**La firma.** «Tu admirador secreto» es la clásica. Añade una pequeña pista si quieres que intente adivinarlo.",
          ],
        },
        {
          type: "p",
          text: "Lo que no debe aparecer: cuánto piensas en esa persona, qué llevaba puesto el martes, dónde vive, nada sexual y ningún poema sacado de internet. Cualquiera de esas cosas convierte un cumplido en una pregunta sobre quién eres y cuánto sabes. Si puedes firmarla con tu nombre sin ponerte rojo en ninguna frase, está lista.",
        },
        { type: "h2", text: "Frases de admirador secreto para copiar" },
        {
          type: "p",
          text: "Las mejores frases nombran una cosa real de esa persona y ahí se quedan. Cambia el detalle de cada ejemplo por uno que solo reconozca esa persona, y mantén un tono ligero: una primera nota tiene que sentirse como una sorpresa pequeña y cálida. Aquí tienes frases para alguien que te gusta, para tu pareja, que sabe que eres tú, y para un amigo.",
        },
        { type: "h3", text: "Para alguien que te gusta" },
        {
          type: "quote",
          text: "Lucía, el libro que me recomendaste me salvó una semana larguísima. Quería darte las gracias sin hacer un drama. Tu admirador secreto",
        },
        {
          type: "list",
          items: [
            "«Para Dani: eres el único que se ríe con los chistes de la impresora. Alguien se ha dado cuenta, y le encanta.»",
            "«Contigo los jueves son mejores. Nada más.»",
            "«Ojalá alguien te dijera más a menudo lo gracioso que eres. Considéralo dicho.»",
            "«Feliz San Valentín, Paula. Alguien cree que te mereces flores, y esta es la versión en papel.»",
            "«Cuando explicas algo, la gente se siente lista. Me parecía que debías saberlo.»",
          ],
        },
        { type: "h3", text: "Para tu pareja, que sabe que eres tú" },
        {
          type: "quote",
          text: "Para el hombre que siempre me deja el último trozo de pizza: llevo seis años echándote el ojo. Tu admiradora secreta (ya sabes dónde vivo)",
        },
        {
          type: "quote",
          text: "A alguien en esta casa le encanta verte concentrado en un crucigrama. Tu admiradora secreta",
        },
        { type: "h3", text: "Para una amiga o un amigo" },
        {
          type: "quote",
          text: "Eres la amiga a la que todo el mundo llama primero. Alguien pensó que tenías que oírlo. Tu admirador secreto (de los de amistad, que no cunda el pánico)",
        },
        { type: "h3", text: "Una carta de admirador secreto corta" },
        {
          type: "p",
          text: "Una carta tiene las mismas cuatro partes y deja sitio para una pequeña anécdota. Que sea un solo párrafo, a mano si no conoce tu letra, y déjalo antes de que se convierta en una declaración.",
        },
        {
          type: "quote",
          text: "Querida Lucía: el mes pasado la persona nueva estaba comiendo sola y te sentaste con ella sin darle ninguna importancia. Creo que no sabías que te veía nadie. Yo sí, y cada vez que me acuerdo me caes todavía mejor. No necesito nada a cambio; solo pensé que alguien debía decírtelo. Tu admirador secreto",
        },
        {
          type: "p",
          text: "Si quieres más frases cortas en la misma línea, mira nuestras [notas de amor para ella](/blog/love-notes-for-her) y [notas de amor para él](/blog/love-notes-for-him). Si la nota va dentro de una tarjeta de verdad, en [qué escribir en una tarjeta de San Valentín](/blog/what-to-write-in-a-valentines-card) tienes frases según la relación.",
        },
        { type: "h2", text: "Cómo hacer que una nota de admirador secreto sea bonita y no inquietante" },
        {
          type: "p",
          text: "La diferencia entre bonita e inquietante está en lo que la nota revela de ti. Elogiar su gusto es bonito. Una nota que demuestra que conoces sus horarios, su dirección o lo que llevaba la semana pasada inquieta, porque quien la lee no sabe quién ha estado prestando tanta atención.",
        },
        {
          type: "p",
          text: "El anonimato siempre ha tenido dos caras. La revista [Smithsonian](https://www.smithsonianmag.com/history/nothing-says-i-hate-you-vinegar-valentine-180962109/) cuenta la historia de las «vinegar valentines» de la época victoriana, tarjetas anónimas y baratas que insultaban a quien las recibía. La investigadora Annebella Pollen explicó a la revista que los mensajes anónimos no crean el mal comportamiento, pero le dan ocasión. Una buena nota deja a quien la lee lo bastante tranquilo como para disfrutar del misterio.",
        },
        {
          type: "table",
          head: ["Bonito", "Inquietante"],
          rows: [
            ["«Me encantó tu presentación del martes.»", "«Te vi salir a las 18:10 todos los días de esta semana.»"],
            ["«Tu risa es lo mejor del grupo.»", "«Ayer estabas guapa con la camisa azul.»"],
            ["Una nota, o tres como mucho", "Una nota cada día durante un mes"],
            ["En un sitio donde iba a mirar de todos modos, con su nombre", "Metida por debajo de la puerta de su casa de noche"],
            ["Desvelada en un par de semanas", "Todavía en secreto después de que haya preguntado quién es"],
          ],
        },
        {
          type: "p",
          text: "Y hay personas a las que mejor no mandar ninguna:",
        },
        {
          type: "list",
          items: [
            "**Alguien que trabaja para ti, o a quien evalúas.** Cuando hay una relación de poder, una nota anónima nunca es solo bonita.",
            "**Alguien que ya te ha dicho que no.** Una nota secreta le obliga a decirlo otra vez sin saber a quién.",
            "**Un desconocido.** Una nota de alguien con quien nunca ha hablado y que sabe su nombre asusta más de lo que halaga.",
            "**Alguien a quien la primera le preocupó.** Para, o confiesa enseguida.",
          ],
        },
        { type: "h2", text: "Cómo entregar una carta de admirador secreto" },
        {
          type: "p",
          text: "Déjala en un sitio donde vaya a mirar de todos modos, con su nombre por fuera: dentro de un libro que esté leyendo, junto a un café en su mesa o en manos de un amigo capaz de no reírse. Mejor por la mañana, para que le cambie el día entero, y en San Valentín el anonimato parece lo normal.",
        },
        {
          type: "list",
          items: [
            "**Dentro de un libro o una libreta que lleve encima.** La encontrará después, a solas, que es más amable que leerla delante de todos.",
            "**Con un café o una flor.** Algo pequeño al lado convierte la nota en un regalo. Si encargas flores, pide en la floristería que dejen la tarjeta sin firmar.",
            "**Por correo.** Solo si te ha dado su dirección: una carta sin firmar de alguien que no debería saber dónde vive da miedo. No pongas remite, y si conoce tu letra, escribe en mayúsculas o pásala a ordenador.",
            "**A través de un amigo.** Solo uno: un secreto que saben tres personas deja de ser secreto.",
            "**Como código QR en una tarjeta.** Si mandas un enlace desde tu móvil, te delatas. Un regalo de Ethos se envía como enlace o como código QR para imprimir, así que imprime el código, escribe su nombre en la tarjeta y déjala donde la vaya a encontrar.",
          ],
        },
        { type: "h2", text: "Cuándo y cómo desvelar quién eres" },
        {
          type: "p",
          text: "Desvélate en una o dos semanas, o después de la tercera nota, lo que llegue antes. Si lo alargas más, adivinar deja de ser divertido y empieza a agobiar. San Valentín es el momento natural: una nota por la mañana y, por la noche, la confesión en persona o en un último mensaje.",
        },
        {
          type: "p",
          text: "Una pista hace que la confesión funcione. Pon en cada nota un detalle pequeño que solo tenga sentido cuando sepa que eres tú: un mote que compartís, un guiño a una conversación que tuvisteis, el mismo dibujito en la esquina. Cuando confieses, podrá repasar cada nota poniéndote cara.",
        },
        {
          type: "list",
          items: [
            "**En persona, sin dramas:** «Oye, lo de las notas. Era yo. No tienes que decir nada, es que no quería que estuvieras adivinando para siempre.»",
            "**Si te apetece quedar:** «Era yo. Si te apetece tomar un café y reírnos del tema, me encantaría. Si no, me alegro de que sepas que alguien piensa que eres genial.»",
            "**Por escrito:** «Tu admirador secreto soy yo. Lo decía todo en serio, y no me debes nada por ello.»",
          ],
        },
        {
          type: "p",
          text: "Si no le interesa, di «Vale, me alegro de que te gustaran las notas» y dilo en serio. Querías alegrarle el día, y lo has conseguido. Si le interesa, nuestra guía para [pedirle a alguien que sea tu San Valentín](/blog/how-to-ask-someone-to-be-your-valentine) sigue desde ahí, y estas [preguntas para hacerle a alguien que te gusta](/blog/questions-to-ask-your-crush) ayudan en el primer café.",
        },
        { type: "h2", text: "Una carta de admirador secreto para tu pareja" },
        {
          type: "p",
          text: "Con tu pareja, una carta de admirador secreto es un juego más que un secreto: sabe que eres tú, y la gracia está en hacer como que no. Esconde una en el bolsillo de su abrigo una semana antes de San Valentín, deja otra a mitad de semana y firma la última con tu nombre el mismo día.",
        },
        {
          type: "p",
          text: "Si prefieres que la nota le llegue al móvil, un [regalo digital](/gifts) sirve para el mismo juego. Dos de nuestras plantillas encajan, cada una con demo gratis y un pago único de {price:single}. Un regalo de pago se puede programar para que se abra a una hora concreta en su zona horaria, así que puede llegar a las 8 de la mañana del 14 de febrero. El remitente es lo que tú escribas, y «Tu admirador secreto» vale. Tienes más ideas para ese día en nuestra [página de San Valentín](/occasions/valentines).",
        },
        {
          type: "template",
          slug: "fortune-cookie",
          note: "Una semana de pistas de una vez. Le llega un plato de galletas de la fortuna, y cada una se abre con una tira que has escrito tú. Haz que cada tira sea una pista («Una vez le prestaste un paraguas a alguien y nunca te lo devolvió»), pon «Tu admirador secreto» como remitente y escribe tu nombre de verdad en el mensaje de la última galleta.",
        },
        {
          type: "template",
          slug: "doodle-note",
          note: "La última nota del juego, para alguien que ya sabe que eres tú. Se abre una notita doblada con su nombre, un boli escribe tus frases y os dibuja a los dos como monigotes de la mano, y tu pregunta espera encima de dos casillas. Las dos dicen que sí, así que resérvala para tu pareja o para alguien que ya te ha dicho que sí una vez.",
        },
        { type: "h2", text: "De dónde vienen las cartas de admirador secreto" },
        {
          type: "p",
          text: "Las notas anónimas de San Valentín vienen al menos del siglo XVIII. La [breve historia de San Valentín del Ayuntamiento de Birmingham](https://www.birmingham.gov.uk/info/50139/explore_and_discover/1632/short_history_of_valentines) dice que la tradición de mandar mensajes anónimos a los seres queridos el 14 de febrero floreció en el siglo XVIII y sigue igual de viva hoy.",
        },
        {
          type: "p",
          text: "Según el artículo de Smithsonian, la gente hacía sus tarjetas a mano antes de que las imprentas las fabricaran en serie, y las tarjetas cariñosas más antiguas que se conservan son anteriores a las crueles más antiguas. A mediados del siglo XIX, las tarjetas impresas lo habían convertido en una fiebre, y en Gran Bretaña y Estados Unidos se mandaban millones, dulces y agrias.",
        },
        {
          type: "p",
          text: "Quedan muy pocas de las tarjetas insultantes. La explicación de Pollen es sencilla: la gente probablemente no guardaba las desagradables y sí las sentimentales. Casi doscientos años después, esa sigue siendo la prueba de una carta de admirador secreto. Escribe de las que alguien guarda en un cajón.",
        },
      ],
      faq: [
        {
          q: "¿Qué se escribe en una carta de admirador secreto?",
          a: "Su nombre, algo concreto que te haya llamado la atención y te guste de esa persona, una frase que no pida nada a cambio y la firma «tu admirador secreto». Por ejemplo: «Lucía, el libro que me recomendaste me salvó una semana larguísima. Quería darte las gracias. Tu admirador secreto». Que no pase de cinco frases.",
        },
        {
          q: "¿Tener un admirador secreto es lo mismo que gustarle a alguien?",
          a: "No exactamente. Gustarle a alguien es un sentimiento; un admirador secreto es quien actúa en consecuencia sin dar su nombre, normalmente con notas o pequeños regalos. A la mayoría de los admiradores secretos les gusta esa persona, pero una nota de admirador secreto también puede ser de amistad, de alguien que quiere animar a otra persona.",
        },
        {
          q: "¿Qué le contesto a un admirador secreto?",
          a: "Si hay forma de responder, que sea cálida y abierta: «Gracias, me has alegrado la semana. Me encantaría saber quién eres». Si las notas te inquietan en lugar de alegrarte, no respondas. Guárdalas y cuéntaselo a alguien de confianza, para no quedarte adivinando a solas.",
        },
        {
          q: "¿Qué puedo poner en lugar de «admirador secreto»?",
          a: "Cualquier cosa que mantenga el misterio y suene a ti: «Alguien que piensa que eres genial», «Fan de tus listas de canciones», «Adivina quién», una sola inicial o un dibujito que repitas en cada nota. Una despedida que se repite sirve además como la pista que hace que tu confesión funcione.",
        },
        {
          q: "¿Da mal rollo dejar una nota de admirador secreto?",
          a: "No, si es amable, corta y habla de algo que haya elegido o hecho, y te desvelas en una o dos semanas. Se vuelve inquietante cuando demuestra que conoces sus horarios o su dirección, comenta su cuerpo, sigue llegando cuando ya se ha preocupado o viene de un desconocido o de alguien con poder sobre esa persona.",
        },
      ],
    },
  },
};
