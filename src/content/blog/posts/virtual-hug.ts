import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "virtual-hug",
  published: "2026-12-23",
  occasion: "just-because",
  templates: ["paper-crane", "text-thread", "xoxo"],
  content: {
    en: {
      title: "Send a virtual hug: five ways, and messages to copy",
      description: "How to send a virtual hug that feels like one: what to write for a bad day, grief or distance, what the hug emojis mean, and what to send instead of a gif.",
      keyword: "virtual hug",
      lead: "A virtual hug is a message that says “I'm with you” when you can't be there to hold someone. The ones that land name what's going on, ask for nothing back and arrive at the right moment. Below are lines for a bad day, grief, illness, distance and good news, what the two hug emojis mean, and when to send something bigger than a text.",
      takeaways: [
        "Say why you're sending it: “heard about today” beats a hug gif with no context.",
        "End with “no need to reply”. A hug shouldn't come with homework.",
        "Match the size to the moment: a text for a bad day, a call for bad news.",
        "Researchers found almost every part of a hug can travel online. Only the touch can't.",
      ],
      body: [
        { type: "h2", text: "What a virtual hug means" },
        {
          type: "p",
          text: "Sending a virtual hug means you'd hold them if you could, and you're saying so in words instead. It can be a text, a voice note, a call or a small gift on their phone. What makes it a hug rather than a message is that it's about them, it's warm, and it asks nothing of them.",
        },
        {
          type: "p",
          text: "People send them in three situations, and each needs a slightly different hug. When something has gone wrong: a bad day, an illness, a loss. When distance is the problem: a partner in another time zone, a friend who moved to Lisbon. And when something has gone right and you can't be there to grab them. The words change. The rules don't.",
        },
        {
          type: "p",
          text: "If someone sent you one, it means they thought of you and wanted you to feel it. You don't owe them a long reply. “Got it, needed that” is a whole answer.",
        },
        { type: "h2", text: "Is a virtual hug as good as a real hug?" },
        {
          type: "p",
          text: "Not quite, but it gets closer than you'd think. A 2023 study from the [Okinawa Institute of Science and Technology](https://www.oist.jp/news-center/news/2023/8/22/do-digital-hugs-work) broke a hug into its parts and found that every one except physical contact can carry over to a screen. The touch is missing. Almost everything else isn't.",
        },
        {
          type: "p",
          text: "The paper, [“Do digital hugs work?”](https://www.frontiersin.org/articles/10.3389/fpsyg.2023.910174/full) by Mark James and John Francis Leader, published in *Frontiers in Psychology*, drew on surveys of adults in the UK, Japan and Mexico during the pandemic. James, the first author, said only the “interpersonal-physical” part failed to translate, and that people who turned up the other parts seemed able to make up for some of what was missing. His summary: “Digital hugs are largely a matter of skill.”",
        },
        {
          type: "p",
          text: "His example of the opposite is worth keeping: being on the phone with someone who is washing the dishes the whole time. So most of the skill is attention. Send the hug when you can stay for the reply, not between two meetings with one eye on another chat.",
        },
        { type: "h2", text: "How to send a virtual hug: five ways, from a text to a gift" },
        {
          type: "p",
          text: "The simplest way to send a virtual hug is a text that names the moment and says you're there: “Heard about today. Sending you the biggest hug. No need to reply.” From there it scales up: a voice note, a call, something delivered to their door, or a gift that opens on their phone.",
        },
        {
          type: "table",
          head: ["Way", "Best for", "What makes it work"],
          rows: [
            ["A text", "A bad day, a quick check-in", "Saying what happened, and “no need to reply”"],
            ["A voice note", "Long distance, someone who's ill", "Your voice, which they can play again at two in the morning"],
            ["A video call", "Bad news, a big day they're spending alone", "Staying on even when nobody is talking"],
            ["Something at their door", "Grief, illness, a hard week", "Food they like, a blanket, a hoodie that smells of you"],
            ["A gift on their phone", "A partner far away, a birthday you'll miss", "It takes a few minutes to open, so it lasts longer than a text"],
          ],
        },
        {
          type: "p",
          text: "Gifs are fine between friends who already talk in gifs. On their own they can read as a shrug, because anyone could have sent the same one to anyone. If you send one, put a line of your own above it.",
        },
        {
          type: "tip",
          title: "The two rules",
          text: "Say why you're sending it, and take the pressure off replying. “Thinking of you before your scan at ten. No need to answer, just know I'm here” does both.",
        },
        { type: "h2", text: "Virtual hug messages for every moment" },
        {
          type: "p",
          text: "A good virtual hug message has three parts: what you know is going on, that you'd be there if you could, and permission not to answer. Keep it under four lines, because a long message asks for a long reply. The examples below cover a bad day, grief, illness, distance and good news.",
        },
        { type: "h3", text: "For a bad day" },
        {
          type: "quote",
          text: "Heard the meeting went sideways. Sending you a hug that lasts the whole drive home. No need to reply, I just wanted you to know I'm on your side.",
        },
        {
          type: "list",
          items: [
            "“If I were there I'd make tea and say nothing. Pretend I did.”",
            "“Today was awful and you still got through it. You've been hugged, officially.”",
          ],
        },
        { type: "h3", text: "For grief or loss" },
        {
          type: "p",
          text: "Don't try to make it better. Say their person's name if you knew them, say you're thinking of them, and leave it there.",
        },
        {
          type: "quote",
          text: "I keep thinking about you and your dad. I wish I could hug you right now. I'm around tonight if you want to talk, and that's fine if you don't.",
        },
        {
          type: "list",
          items: ["“No words, just a very long hug from here.”", "“Thinking of you today, and on all the hard days after it.”"],
        },
        { type: "h3", text: "When someone is ill" },
        {
          type: "list",
          items: [
            "“A very gentle hug, so I don't squash anything that already hurts.”",
            "“Sending a hug and a very bad joke. The joke arrives tomorrow, when you're up to it.”",
            "“What time are you free tomorrow? I'll call for ten minutes and you can do none of the talking.”",
          ],
        },
        { type: "h3", text: "For a partner far away" },
        {
          type: "quote",
          text: "It's eleven here and the bed is too big. Consider this me stealing the covers and hugging you anyway.",
        },
        {
          type: "list",
          items: ["“I'd give a lot for a hug right now. Twenty-three days to go.”", "“Close your eyes for five seconds. That was me.”"],
        },
        { type: "h3", text: "For good news you're missing" },
        {
          type: "list",
          items: [
            "“You got it. I'm hugging my phone like an idiot. Proper hug the second I see you.”",
            "“So proud of you I could squeeze the air out of you. That one's from here.”",
          ],
        },
        { type: "h2", text: "What to say instead of “sending hugs”" },
        {
          type: "p",
          text: "If “sending hugs” feels too small or too common, say what the hug would have been: “I wish I could sit with you,” “I'd be on your sofa if I could,” or “I'd be squeezing your hand right now.” A specific picture of you being there usually does more than the word hug.",
        },
        {
          type: "list",
          items: [
            "**Close friend:** “If I could, I'd be on your doorstep with snacks.”",
            "**Partner:** “I want to put my arms around you and not let go for a while.”",
            "**Colleague:** “Thinking of you this week. Tell me if I can take anything off your plate.”",
            "**Family:** “Wish I was there to hug you. Calling on Sunday.”",
            "**Someone you don't know well:** “I'm so sorry. Thinking of you.” Short is kinder than clever.",
          ],
        },
        {
          type: "p",
          text: "Typed hugs still work too. Old chat habits, like the word hugs between two asterisks or in double parentheses, ((hugs)), read as a hug to anyone who grew up online, and XOXO is hugs and kisses, with the O as the hug. The X is the kiss, and our guide to the [virtual kiss](/blog/virtual-kiss) has lines for that half.",
        },
        { type: "h2", text: "What the hug emojis mean" },
        {
          type: "p",
          text: "Two emojis do the hugging, and they don't mean the same thing. The people-hugging emoji, two faceless silhouettes holding each other, is the one for comfort and sympathy. The smiling face with open hands, the yellow one many people call the hugging face, is lighter and warmer, and can also read as jazz hands.",
        },
        {
          type: "p",
          text: "[Emojipedia](https://emojipedia.org/people-hugging) describes the people-hugging emoji as the one used for sympathy or solidarity when someone is in a hard spot, and notes that at small sizes it can be mistaken for the movie camera. The [smiling face with open hands](https://emojipedia.org/hugging-face) is also used for excitement, so on bad news it can land like a cheer. For a loss, send the silhouettes, or better, the words.",
        },
        { type: "h2", text: "When a text isn't enough: a hug that opens on their phone" },
        {
          type: "p",
          text: "When the moment is bigger than a text (a long stretch apart, a birthday you'll miss, a week that's been too much), send something that takes them a few minutes to open. A [digital gift](/gifts) that plays on their phone, with your words and photos, is a hug they can open again later.",
        },
        {
          type: "p",
          text: "Three of ours do what a hug does. Each is a one-time {price:single} unlock with a free live demo, and you can schedule it to open at a set time in their time zone, say when they wake up after a hard night. {note:To spend nothing, [The Letter](/templates/the-letter) goes out free as a note of up to 500 characters, with music and a small “Made with Ethos” footer.|To spend nothing, [The Letter](/templates/the-letter) goes out free, with your words, your photos and a small “Made with Ethos” footer.}",
        },
        {
          type: "template",
          slug: "paper-crane",
          note: "The closest thing here to a long hug. They press and hold each crease to fold the paper, and every fold that lands shows one more line of your message. Once it's a crane, they blow into the phone and it flies off, leaving your letter behind.",
        },
        {
          type: "template",
          slug: "text-thread",
          note: "Write the conversation you'd have if you were there, and they watch it arrive bubble by bubble, with typing dots and your photos dropped in. It ends on the message you'd never send by text, which is where the hug goes.",
        },
        {
          type: "template",
          slug: "xoxo",
          note: "For a partner, since the O in XOXO is the hug. An envelope sealed with a lipstick kiss opens onto your photos as polaroids, a kiss lands wherever they tap, and your letter waits at the bottom.",
        },
        {
          type: "p",
          text: "For more lines to send someone far away, see our [long distance messages for him](/blog/long-distance-messages-for-him) and [miss you messages for her](/blog/miss-you-messages-for-her). If hugs are how your partner feels loved, our guide to the [physical touch love language](/blog/physical-touch-love-language) has ideas for the weeks apart, and the [long distance gifts page](/occasions/long-distance) has more to send.",
        },
      ],
      faq: [
        {
          q: "What does sending a virtual hug mean?",
          a: "It means the person would hug you if they could and wants you to feel it anyway. People send one for comfort after bad news, when they miss someone far away, and to share good news from a distance. A short thank-you is all the reply it needs.",
        },
        {
          q: "Is a virtual hug as good as a real hug?",
          a: "Not entirely, because the touch can't travel. But researchers at the Okinawa Institute of Science and Technology found that every other part of a hug can carry over to messages and calls, and that people who do the rest well can make up for some of the missing contact.",
        },
        {
          q: "What does the people hugging emoji mean?",
          a: "The emoji of two silhouettes hugging is mostly used for comfort, sympathy and solidarity when someone is going through something hard. The yellow smiling face with open hands is lighter and can also mean excitement or jazz hands, so it suits good news better than bad.",
        },
        {
          q: "How do you text a virtual hug?",
          a: "Name what's going on, say you'd hug them if you could, and tell them they don't need to reply: “Heard about your day. Huge hug from here. No need to answer.” Add “hugs”, XOXO or a hug emoji if that's already how you two talk.",
        },
        {
          q: "What can I say instead of “sending hugs”?",
          a: "Describe being there: “I wish I could sit with you,” “I'd be on your doorstep if I could,” or “thinking of you all day.” For someone you know less well, “I'm so sorry, thinking of you” is enough on its own.",
        },
      ],
    },
    es: {
      title: "Abrazo virtual: cinco formas y mensajes para copiar",
      description: "Cómo mandar un abrazo virtual que se note: qué escribir en un mal día, un duelo o a distancia, qué dicen los emojis de abrazo y qué mandar en vez de un gif.",
      keyword: "abrazo virtual",
      lead: "Un abrazo virtual es un mensaje que dice «estoy contigo» cuando no puedes estar ahí para abrazar a alguien. Los que funcionan dicen qué está pasando, no piden nada a cambio y llegan en el momento justo. Aquí tienes frases para un mal día, un duelo, una enfermedad, la distancia y las buenas noticias, qué significan los dos emojis de abrazo y cuándo enviar algo más que un mensaje.",
      takeaways: [
        "Di por qué lo mandas: «me he enterado de lo de hoy» gana a un gif de abrazo sin contexto.",
        "Termina con «no hace falta que contestes». Un abrazo no debería traer deberes.",
        "Ajusta el tamaño al momento: un mensaje para un mal día, una llamada para una mala noticia.",
        "Un estudio vio que casi todo lo que tiene un abrazo puede viajar por internet. Solo el contacto no.",
      ],
      body: [
        { type: "h2", text: "Qué significa un abrazo virtual" },
        {
          type: "p",
          text: "Mandar un abrazo virtual significa que le abrazarías si pudieras, y que se lo dices con palabras. Puede ser un mensaje, una nota de voz, una llamada o un pequeño regalo en su móvil. Lo que lo convierte en abrazo y no en un simple mensaje es que va de esa persona, es cálido y no le pide nada.",
        },
        {
          type: "p",
          text: "Se mandan en tres situaciones, y cada una pide un abrazo un poco distinto. Cuando algo ha ido mal: un mal día, una enfermedad, una pérdida. Cuando el problema es la distancia: una pareja en otra zona horaria, una amiga que se fue a vivir a Lisboa. Y cuando algo ha salido bien y no estás ahí para achucharle. Las palabras cambian. Las reglas no.",
        },
        {
          type: "p",
          text: "Si alguien te ha mandado uno, significa que ha pensado en ti y quería que lo notaras. No le debes una respuesta larga. «Recibido, me hacía falta» es una respuesta completa.",
        },
        { type: "h2", text: "¿Un abrazo virtual vale lo mismo que uno de verdad?" },
        {
          type: "p",
          text: "No del todo, pero se acerca más de lo que crees. Un estudio de 2023 del [Instituto de Ciencia y Tecnología de Okinawa](https://www.oist.jp/news-center/news/2023/8/22/do-digital-hugs-work) desmontó un abrazo en sus partes y vio que todas, menos el contacto físico, pueden pasar a una pantalla. Falta el tacto. Casi todo lo demás sigue ahí.",
        },
        {
          type: "p",
          text: "El artículo, [«Do digital hugs work?»](https://www.frontiersin.org/articles/10.3389/fpsyg.2023.910174/full) («¿Funcionan los abrazos digitales?»), de Mark James y John Francis Leader, publicado en *Frontiers in Psychology*, se basó en encuestas a adultos del Reino Unido, Japón y México durante la pandemia. James, el primer autor, explicó que solo la parte «interpersonal-física» no se podía trasladar, y que quienes subían el volumen de las demás parecían compensar en parte lo que faltaba. Su resumen: los abrazos digitales son, sobre todo, cuestión de habilidad.",
        },
        {
          type: "p",
          text: "Su ejemplo de lo contrario es fácil de recordar: hablar por teléfono con alguien que está fregando los platos todo el rato. Así que casi toda la habilidad es atención. Manda el abrazo cuando puedas quedarte a leer la respuesta, no entre dos reuniones con un ojo puesto en otro chat.",
        },
        { type: "h2", text: "Cómo dar un abrazo virtual: cinco formas, de un mensaje a un regalo" },
        {
          type: "p",
          text: "La forma más sencilla de dar un abrazo virtual es un mensaje que nombra el momento y dice que estás ahí: «Me he enterado de lo de hoy. Te mando un abrazo enorme. No hace falta que contestes». A partir de ahí puedes ir a más: una nota de voz, una llamada, algo que le llegue a casa o un regalo que se abre en su móvil.",
        },
        {
          type: "table",
          head: ["Forma", "Mejor para", "Qué hace que funcione"],
          rows: [
            ["Un mensaje", "Un mal día, saber cómo está", "Decir qué ha pasado y «no hace falta que contestes»"],
            ["Una nota de voz", "La distancia, alguien que está enfermo", "Tu voz, que puede volver a escuchar a las dos de la mañana"],
            ["Una videollamada", "Una mala noticia, un día importante que pasa solo", "Seguir en la llamada aunque nadie hable"],
            ["Algo en su puerta", "Un duelo, una enfermedad, una semana dura", "Comida que le guste, una manta, una sudadera que huela a ti"],
            ["Un regalo en su móvil", "Tu pareja lejos, un cumpleaños al que no vas a llegar", "Tarda unos minutos en abrirse, así que dura más que un mensaje"],
          ],
        },
        {
          type: "p",
          text: "Los gifs están bien entre amigos que ya hablan en gifs. Solos pueden parecer un encogimiento de hombros, porque cualquiera podría haber mandado el mismo a cualquiera. Si mandas uno, escribe encima una frase tuya.",
        },
        {
          type: "tip",
          title: "Las dos reglas",
          text: "Di por qué lo mandas y quítale la presión de contestar. «Pensando en ti antes de la prueba de las diez. No hace falta que respondas, solo que sepas que estoy aquí» hace las dos cosas.",
        },
        { type: "h2", text: "Mensajes de abrazo virtual para cada momento" },
        {
          type: "p",
          text: "Un buen mensaje de abrazo virtual tiene tres partes: lo que sabes que está pasando, que estarías ahí si pudieras y permiso para no contestar. Que no pase de cuatro líneas, porque un mensaje largo pide una respuesta larga. Los ejemplos de abajo son para un mal día, un duelo, una enfermedad, la distancia y las buenas noticias.",
        },
        { type: "h3", text: "Para un mal día" },
        {
          type: "quote",
          text: "Me han dicho que la reunión se ha torcido. Te mando un abrazo que dure todo el camino a casa. No hace falta que contestes, solo quería que supieras que estoy de tu lado.",
        },
        {
          type: "list",
          items: [
            "«Si estuviera ahí, te haría un té y no diría nada. Haz como que lo he hecho».",
            "«Hoy ha sido horrible y aun así lo has sacado adelante. Considérate abrazado oficialmente».",
          ],
        },
        { type: "h3", text: "Para un duelo o una pérdida" },
        {
          type: "p",
          text: "No intentes arreglarlo. Si conocías a quien ha muerto, di su nombre, dile que piensas en ella o en él, y déjalo ahí.",
        },
        {
          type: "quote",
          text: "No dejo de pensar en ti y en tu padre. Ojalá pudiera abrazarte ahora mismo. Esta noche estoy por aquí si quieres hablar, y si no, también está bien.",
        },
        {
          type: "list",
          items: ["«Sin palabras, solo un abrazo muy largo desde aquí».", "«Pienso en ti hoy, y en todos los días difíciles que vengan después»."],
        },
        { type: "h3", text: "Cuando alguien está enfermo" },
        {
          type: "list",
          items: [
            "«Un abrazo muy suave, para no apretar nada de lo que ya te duele».",
            "«Te mando un abrazo y un chiste malísimo. El chiste llega mañana, cuando estés con fuerzas».",
            "«¿A qué hora puedes mañana? Te llamo diez minutos y no tienes que hablar tú».",
          ],
        },
        { type: "h3", text: "Para tu pareja lejos" },
        {
          type: "quote",
          text: "Aquí son las once y la cama es demasiado grande. Haz como que te estoy robando la manta y abrazándote igual.",
        },
        {
          type: "list",
          items: ["«Daría mucho por un abrazo ahora mismo. Quedan veintitrés días».", "«Cierra los ojos cinco segundos. Era yo»."],
        },
        { type: "h3", text: "Para una buena noticia que te pierdes" },
        {
          type: "list",
          items: [
            "«Lo has conseguido. Estoy abrazando el móvil como una tonta. Abrazo de verdad en cuanto te vea».",
            "«Estoy tan orgulloso de ti que te dejaría sin aire de un abrazo. Ese va desde aquí».",
          ],
        },
        { type: "h2", text: "Qué decir en vez de «te mando un abrazo»" },
        {
          type: "p",
          text: "Si «te mando un abrazo» se te queda corto o suena a fórmula, di cómo habría sido ese abrazo: «ojalá pudiera sentarme contigo», «si pudiera, estaría en tu sofá» o «ahora mismo te estaría apretando la mano». Una imagen concreta de ti ahí suele decir más que la palabra abrazo.",
        },
        {
          type: "list",
          items: [
            "**Amigo o amiga íntima:** «Si pudiera, me plantaba en tu puerta con algo de picar».",
            "**Pareja:** «Tengo ganas de rodearte con los brazos y no soltarte en un buen rato».",
            "**Compañero de trabajo:** «Pienso en ti esta semana. Dime si puedo quitarte algo de encima».",
            "**Familia:** «Ojalá estuviera ahí para abrazarte. Te llamo el domingo».",
            "**Alguien con quien no tienes tanta confianza:** «Lo siento mucho. Pienso en ti». Lo corto es más amable que lo ingenioso.",
          ],
        },
        {
          type: "p",
          text: "Los abrazos escritos también funcionan. Costumbres de chat de siempre, como la palabra abrazo entre dos asteriscos o entre dobles paréntesis, ((abrazo)), se leen como un abrazo para cualquiera que se haya criado en internet, y en inglés XOXO son besos y abrazos: la O es el abrazo. La X es el beso, y nuestra guía del [beso virtual](/blog/virtual-kiss) tiene frases para esa mitad.",
        },
        { type: "h2", text: "Qué significan los emojis de abrazo" },
        {
          type: "p",
          text: "Hay dos emojis que abrazan, y no significan lo mismo. El de dos personas abrazándose, dos siluetas sin cara, es el del consuelo y el apoyo. La cara sonriente con las manos abiertas, la amarilla que mucha gente llama la cara del abrazo, es más ligera y alegre, y también puede leerse como manos de jazz.",
        },
        {
          type: "p",
          text: "[Emojipedia](https://emojipedia.org/people-hugging) explica que el emoji de personas abrazándose se usa para mostrar compasión o apoyo a alguien que lo está pasando mal, y avisa de que, en tamaño pequeño, puede confundirse con la cámara de cine. La [cara sonriente con las manos abiertas](https://emojipedia.org/hugging-face) también se usa para la emoción o el entusiasmo, así que ante una mala noticia puede sonar a celebración. Para una pérdida, manda las siluetas o, mejor aún, las palabras.",
        },
        { type: "h2", text: "Cuando un mensaje no basta: un abrazo que se abre en su móvil" },
        {
          type: "p",
          text: "Cuando el momento es más grande que un mensaje (una temporada larga separados, un cumpleaños al que no vas a llegar, una semana que ha sido demasiado), manda algo que tarde unos minutos en abrirse. Un [regalo digital](/gifts) que se reproduce en su móvil, con tus palabras y tus fotos, es un abrazo que puede volver a abrir más tarde.",
        },
        {
          type: "p",
          text: "Tres de nuestras plantillas hacen lo que hace un abrazo. Cada una se desbloquea con un pago único de {price:single}, tiene una demo gratis y puedes programarla para que se abra a una hora concreta en su zona horaria, por ejemplo cuando se despierte después de una mala noche. {note:Si no quieres gastar nada, [La carta](/templates/the-letter) sale gratis como una nota de hasta 500 caracteres, con música y una pequeña marca «Hecho con Ethos».|Si no quieres gastar nada, [La carta](/templates/the-letter) sale gratis, con tus palabras, tus fotos y una pequeña marca «Hecho con Ethos».}",
        },
        {
          type: "template",
          slug: "paper-crane",
          note: "Lo más parecido a un abrazo largo. Mantiene pulsado cada pliegue para doblar el papel, y cada pliegue que sale muestra una frase más de tu mensaje. Cuando ya es una grulla, sopla al móvil y sale volando, dejando tu carta detrás.",
        },
        {
          type: "template",
          slug: "text-thread",
          note: "Escribe la conversación que tendríais si estuvieras ahí, y la ve llegar burbuja a burbuja, con los puntitos de «escribiendo» y tus fotos adjuntas. Termina con el mensaje que nunca mandarías por texto, que es donde va el abrazo.",
        },
        {
          type: "template",
          slug: "xoxo",
          note: "Para tu pareja, porque la O de XOXO es el abrazo. Un sobre sellado con un beso de pintalabios se abre a tus fotos como polaroids, cae un beso donde toque, y tu carta espera al final.",
        },
        {
          type: "p",
          text: "Para más frases que mandar a alguien lejos, mira nuestros [mensajes a distancia para él](/blog/long-distance-messages-for-him) y [mensajes de te echo de menos para ella](/blog/miss-you-messages-for-her). Si los abrazos son la forma en que tu pareja se siente querida, nuestra guía del [contacto físico como lenguaje del amor](/blog/physical-touch-love-language) tiene ideas para las semanas separados, y en la [página de regalos a distancia](/occasions/long-distance) tienes más cosas que mandar.",
        },
      ],
      faq: [
        {
          q: "¿Qué quiere decir un abrazo virtual?",
          a: "Quiere decir que esa persona te abrazaría si pudiera y quiere que lo notes igualmente. Se manda para consolar después de una mala noticia, cuando echas de menos a alguien que está lejos y para celebrar una buena noticia a distancia. Un simple gracias es toda la respuesta que necesita.",
        },
        {
          q: "¿Un abrazo virtual vale lo mismo que uno de verdad?",
          a: "No del todo, porque el contacto no viaja. Pero investigadores del Instituto de Ciencia y Tecnología de Okinawa vieron que todas las demás partes de un abrazo pueden pasar a los mensajes y las llamadas, y que quien las cuida bien compensa en parte el contacto que falta.",
        },
        {
          q: "¿Qué significa el emoji de dos personas abrazándose?",
          a: "El emoji de dos siluetas abrazándose se usa sobre todo para el consuelo, la compasión y el apoyo cuando alguien lo está pasando mal. La cara amarilla sonriente con las manos abiertas es más ligera y también puede expresar entusiasmo o manos de jazz, así que va mejor con buenas noticias que con malas.",
        },
        {
          q: "¿Cómo se da un abrazo virtual por mensaje?",
          a: "Di qué está pasando, dile que le abrazarías si pudieras y que no hace falta que conteste: «Me he enterado de lo de hoy. Un abrazo enorme desde aquí. No hace falta que respondas». Añade «abrazo», XOXO o un emoji de abrazo si ya habláis así.",
        },
        {
          q: "¿Qué puedo decir en vez de «te mando un abrazo»?",
          a: "Describe cómo estarías ahí: «ojalá pudiera sentarme contigo», «si pudiera, estaría en tu puerta» o «llevo todo el día pensando en ti». Para alguien con quien tienes menos confianza, «lo siento mucho, pienso en ti» basta por sí solo.",
        },
      ],
    },
  },
};
