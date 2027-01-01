import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "letter-to-my-grandmother",
  published: "2027-01-01",
  occasion: "just-because",
  templates: ["the-letter", "recipe-box"],
  content: {
    en: {
      title: "Letter to my grandma: what to write, with samples",
      description: "What to write in a letter to your grandma: a five-part plan, a full sample, lines for her birthday, far away or after she's died, and tips for weak eyes.",
      keyword: "letter to my grandma",
      lead: "A letter to your grandma should give her back something she gave you: a memory with her in it, the thing she taught you that you still do, and news of your life told the way you'd tell her at her kitchen table. Say thank you for one specific thing, then \"I love you\". Below: a five-part plan, sample letters, and how to write so she can read it easily.",
      takeaways: [
        "Thank her for one specific thing, not for \"everything\": the Saturday pancakes, driving you to every rehearsal.",
        "Tell her what she taught you that you still do. Grandmothers rarely get to hear that.",
        "Give her real news: your job, your street, what you cooked last night. That's what she rereads.",
        "Write big and plain if her eyes aren't what they were: short paragraphs and a large, dark pen.",
        "Ask her one question she'll enjoy answering, so the letter gets a reply.",
      ],
      body: [
        { type: "h2", text: "What to write in a letter to your grandma" },
        {
          type: "p",
          text: "Write five things: one memory of the two of you, one thing she taught you that you still do, some ordinary news from your life, a thank you for something specific, and a question for her. End with \"I love you\" and sign with the name she calls you. Three hundred words is plenty, handwritten or typed.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**One memory with her in it.** Not \"the summers at your house\" but one afternoon: the day she let you crack the eggs and three went on the floor, the song she sang in the car, the way she peeled an apple in one long strip.",
            "**What she taught you that you still do.** Folding towels in thirds, salting the pasta water, writing thank-you notes, never leaving the house angry. Tell her you caught yourself doing it last week. It tells her she's still part of your days.",
            "**Real news.** Grandmothers want the details the rest of the family leaves out: the name of your manager, what your kitchen looks like, what you had for dinner. \"Work is fine\" tells her nothing.",
            "**A specific thank you.** \"Thank you for coming to every school concert, even the recorder one\" lands harder than \"thank you for everything\".",
            "**A question for her.** \"What was your first job?\" or \"How did you make the plum cake?\" A question invites a letter back and gives her something to do with the stories only she knows.",
          ],
        },
        {
          type: "p",
          text: "Use the name she goes by. If she's Nana, Gran, Granny, Mamaw or Abuela to you, start with that, not \"Dear Grandmother\". Sign with the name she calls you, even if nobody else has used it since you were five.",
        },
        { type: "h2", text: "A sample letter to my grandma" },
        {
          type: "p",
          text: "Here is the plan as one letter of about 230 words, from a grandchild in their twenties who lives in another city. Borrow the shape, not the details. She knows your voice and your history, so the memory, the habit and the news have to be yours, or she'll notice.",
        },
        {
          type: "quote",
          text: "Dear Nana, I made your potato soup on Sunday. It wasn't as good as yours, but the whole place smelled like your kitchen for an hour and I stood there with the wooden spoon like an idiot, grinning. I still cut the onions the way you showed me, with the root left on so they don't fall apart. A friend who came over asked who taught me and I said my grandmother, who could dice an onion while telling you off.",
        },
        {
          type: "quote",
          text: "Here's my news. The new job is going well. My manager is called Priya and she's the first boss I've had who says thank you. I've got a window box now, with basil and one tomato plant that produced exactly four tomatoes. I ate them all standing up.",
        },
        {
          type: "quote",
          text: "I've been thinking about the summer I was nine, when you let me stay up for the meteor shower and we lay on the garden chairs in coats. You pretended to see more shooting stars than you did so I wouldn't feel bad. I worked that out years later. Thank you for that night, and for every phone call where you let me talk for an hour about nothing.",
        },
        {
          type: "quote",
          text: "I want to ask you something: what was the first job you ever had? I realised I don't know. I'll call on Sunday, but write back if you feel like it. I love you. Your Lou",
        },
        {
          type: "tip",
          title: "Leave out the worries",
          text: "She'll read the letter more than once, so keep it to news you'd want her to sit with. Money trouble, a health scare or a break-up belong in a phone call, where she can ask questions and hear in your voice that you're all right.",
        },
        { type: "h2", text: "A letter to grandma from far away" },
        {
          type: "p",
          text: "A letter from far away should carry the ordinary details she can't see: what your street looks like, what the weather's doing, what you ate. Add when you'll next see her, with a date if you have one. Distance makes small news feel big, and a letter can be read again on the days nobody calls.",
        },
        {
          type: "p",
          text: "People who write one tend to think it will matter less than it does. In a study by [Amit Kumar and Nicholas Epley](https://news.uchicago.edu/story/people-underestimate-value-sending-letters-appreciation), people who wrote letters of thanks underestimated how surprised and happy the person reading them would be, and overestimated how awkward it would feel. A letter that thanks your grandmother for something is the kind they studied.",
        },
        {
          type: "quote",
          text: "It's 8 a.m. here and the bakery downstairs has just opened, so the whole building smells of cinnamon. I thought you'd like that. I've marked the 14th of March on my calendar with a big N. That's the day I land. Please make the soup.",
        },
        {
          type: "list",
          items: [
            "**Send a photo with a caption on the back.** Your desk, your window, your friends, with names written underneath. She'll show it to people.",
            "**Tell her what you miss.** \"I miss your Sunday lunches\" is simple and she'll read it five times.",
            "**Give her a date.** \"See you soon\" is a wish. \"I land on the 14th of March\" is something to look forward to.",
            "**Write on a regular day.** A letter for no reason in the middle of a week means more than one that arrives only at Christmas.",
          ],
        },
        { type: "h2", text: "A birthday letter to your grandma" },
        {
          type: "p",
          text: "A birthday letter to your grandma should tell her what her years have given you. Pick one thing she did when she was younger than you are now, one thing you love about her today, and a plan for the year ahead. Keep it to a page: she'll have cards to read too.",
        },
        {
          type: "quote",
          text: "Happy eightieth, Gran. You were twenty-two when you got on a boat with one suitcase and no English. I'm twenty-six and I still phone you to ask how long to boil an egg. Everything I know about being brave I learned from that suitcase. This year I want you to teach me the bread. I'll bring the flour.",
        },
        {
          type: "p",
          text: "For short wishes to write in the card itself, our [happy birthday grandma](/blog/happy-birthday-grandma) post has lines for every age and every kind of grandmother.",
        },
        { type: "h2", text: "Short notes to your grandma" },
        {
          type: "p",
          text: "A short note works when a full letter feels like too much: tucked into a parcel, left on her fridge, or sent to her phone. Keep it to one real detail and one feeling. These are starting points, so swap in your own memory and her name, and it will sound like you.",
        },
        {
          type: "quote",
          text: "Nana, I walked past a woman wearing your exact perfume today and nearly followed her down the street. I miss you. Call me when you're up.",
        },
        {
          type: "quote",
          text: "Thank you for teaching me to play cards without letting me win. I beat my whole team at work on Friday. It was all you.",
        },
        {
          type: "quote",
          text: "Grandma, I still have the scarf you knitted me when I was twelve. It's the only one I wear. I love you.",
        },
        {
          type: "quote",
          text: "I found your handwriting on an old recipe card in my mother's kitchen drawer and I sat on the floor and read it three times. Write me another one?",
        },
        { type: "h2", text: "Writing to a grandma in a care home or hospital" },
        {
          type: "p",
          text: "Write short and plain if she's in a care home or hospital. Use big handwriting, a dark pen, short paragraphs and one idea in each. Put names next to people (\"my friend Sam, the tall one\") and the date at the top. If her memory is fading, tell her who you are in the first line.",
        },
        {
          type: "p",
          text: "The sight-loss charity [RNIB](https://help.rnib.org.uk/help/daily-living/large-print-size) says ordinary print is around 10 to 12 point and \"clear print\" is usually 14 point. So if you type the letter, treat 14 point as the least, go up to 16 or 18 if her sight is poor, and choose a plain font. Print it on plain paper, not a patterned card.",
        },
        {
          type: "list",
          items: [
            "**Start with who you are.** \"It's Lou, your granddaughter, Anna's girl.\" It costs nothing and saves her the worry of guessing.",
            "**Write in the present.** Tell her what you're doing today, not what happened months ago. Keep the past for memories you know she'll recognise.",
            "**Leave out questions she can't answer.** \"Do you remember…?\" can feel like a test. \"I remember…\" gives her the story without asking her to find it.",
            "**Ask the staff.** A nurse or carer can read it to her if her eyes are tired, and tell you when she's brightest to hear it.",
          ],
        },
        { type: "h2", text: "A letter to a grandma who has passed away" },
        {
          type: "p",
          text: "A letter to a grandmother who has died is for you, and it can say anything. Tell her what happened since she went, what you wish you'd asked her, and what of hers you still carry. Many people keep it, read it at a graveside or share it with family. There's no wrong length.",
        },
        {
          type: "quote",
          text: "Grandma, the lilac you planted came out this week, the first spring without you. I didn't know you'd planted it for my mother's wedding until Aunt Jo told me at your funeral. There's so much I never asked you. I'm going to keep asking everyone else, and write it all down, so it doesn't go with you.",
        },
        {
          type: "p",
          text: "On her birthday, our [happy heavenly birthday](/blog/happy-heavenly-birthday) post has words for the first one without her, and for the years after.",
        },
        { type: "h2", text: "How to send a letter to your grandma" },
        {
          type: "p",
          text: "Send it on paper if she likes mail: a handwritten envelope is still an event for many grandmothers. If she'd sooner read on her phone, send it there, with an old photo of the two of you under the words. Either way, tell her it's coming, so she can enjoy the waiting.",
        },
        {
          type: "table",
          head: ["How", "Best when", "Tip"],
          rows: [
            ["Handwritten, posted", "She loves mail and reads at her own pace", "Tuck in a photo with names written on the back"],
            ["Read aloud on a call", "Her eyes are tired, or you're far away", "Mail her the paper copy afterwards so she can keep it"],
            ["Left for her to find", "You're visiting for the weekend", "Her handbag, her sewing box, her glasses case"],
            ["On her phone", "She already video calls or messages", "Tell her it's coming, and call once she's read it"],
          ],
        },
        {
          type: "p",
          text: "If your family is spread out, a [digital gift](/gifts) puts your letter, old photos and music behind one link she opens on her phone, with nothing to install, and you can print the QR code for a carer to scan with her. A [premium](/pricing) gift can be timed to open at a set hour in her time zone, such as 9 a.m. on her birthday. For more ideas for a letter with no occasion, see the [just because page](/occasions/just-because), and if you're writing to your mother too, our [letter to my mom](/blog/letter-to-mom-from-daughter) has its own samples.",
        },
        {
          type: "template",
          slug: "the-letter",
          note: "For the letter itself. She taps to break a wax seal, the letter unfolds on a candle-lit desk, your words appear in handwriting, and your photos drop in as polaroids. {note:Free as a short note of up to 500 characters, enough for one of the short notes above. The full letter and photos come with \"Make it special\", paid once ([prices](/pricing)).|Free with the whole letter and your photos.}",
        },
        {
          type: "template",
          slug: "recipe-box",
          note: "For a grandmother whose kitchen you grew up in. You name the recipe and write up to six ingredients: her real recipe, or what she's made of (\"two cups of patience\", \"every Sunday since 1971\"). She tilts her phone to pour each one into the bowl, shakes it to stir, and the card turns over into your letter with your photos clipped to it. There are buttons for phones that can't feel a tilt. Premium.",
        },
      ],
      faq: [
        {
          q: "What do I write in a letter to my grandma?",
          a: "Write one memory of the two of you, one thing she taught you that you still do, some ordinary news from your life, a thank you for something specific and a question she'll enjoy answering. End with \"I love you\" and the name she calls you. Around three hundred words is plenty.",
        },
        {
          q: "How do you start a letter to your grandma?",
          a: "Start with the name you really call her, such as \"Dear Nana\" or \"Hi Gran\", then go straight to something real: \"I made your potato soup on Sunday.\" A first line with a detail in it reads warmer than \"I hope this letter finds you well\", and tells her right away it's from you.",
        },
        {
          q: "How do I write a letter to my grandma who passed away?",
          a: "Write to her as if she could read it. Tell her what has happened since she died, what you miss, what you wish you'd asked and what of hers you still carry. There's no right length. You can keep it, read it at her grave or share it with family on her birthday.",
        },
        {
          q: "What should I write to my grandma on her birthday?",
          a: "Tell her what her years have given you: one thing she did when she was younger than you are now, one thing you love about her today, and a plan for the year ahead, such as \"This year, teach me the bread.\" Keep the letter to one page so it sits easily next to her cards.",
        },
        {
          q: "How can I make a letter easy for my grandma to read?",
          a: "Use big handwriting in a dark pen, or type it in a plain font at 14 point at least, 16 to 18 if her sight is poor. Keep paragraphs short, put names beside people, date it at the top and, if her memory is fading, say who you are in the first line. Plain paper reads more easily than a patterned card.",
        },
      ],
    },
    es: {
      title: "Carta para mi abuela: qué escribirle, con ejemplos",
      description: "Qué escribir en una carta para tu abuela: cinco pasos, una carta de ejemplo, ideas para su cumpleaños, desde lejos o si ya no está, y letra fácil de leer.",
      keyword: "carta para mi abuela",
      lead: "Una carta para tu abuela tiene que devolverle algo que ella te dio: un recuerdo en el que salga ella, algo que te enseñó y que sigues haciendo, y noticias de tu vida contadas como se las contarías en la mesa de su cocina. Dale las gracias por algo concreto y termina con «te quiero». Abajo tienes un plan en cinco pasos, cartas de ejemplo y cómo escribir para que la lea sin esfuerzo.",
      takeaways: [
        "Dale las gracias por una cosa concreta, no «por todo»: las tortitas del sábado, llevarte a cada ensayo.",
        "Cuéntale algo que te enseñó y que sigues haciendo. Las abuelas casi nunca lo oyen.",
        "Dale noticias de verdad: tu trabajo, tu calle, lo que cenaste anoche. Eso es lo que relee.",
        "Si ya no ve como antes, escribe grande y claro: párrafos cortos y un bolígrafo oscuro.",
        "Hazle una pregunta que le guste contestar, para que la carta tenga respuesta.",
      ],
      body: [
        { type: "h2", text: "Qué escribir en una carta para tu abuela" },
        {
          type: "p",
          text: "Escribe cinco cosas: un recuerdo de las dos o de los dos, algo que te enseñó y que sigues haciendo, noticias normales de tu vida, un gracias por algo concreto y una pregunta para ella. Termina con «te quiero» y firma con el nombre con el que ella te llama. Con trescientas palabras basta, a mano o a ordenador.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Un recuerdo en el que salga ella.** No «los veranos en tu casa», sino una tarde: el día que te dejó cascar los huevos y tres acabaron en el suelo, la canción que cantaba en el coche, cómo pelaba una manzana en una sola tira.",
            "**Algo que te enseñó y que sigues haciendo.** Doblar las toallas en tres, echar sal al agua de la pasta, escribir notas de agradecimiento, no salir nunca de casa con un enfado. Dile que te pillaste haciéndolo la semana pasada. Así sabe que sigue formando parte de tus días.",
            "**Noticias de verdad.** Las abuelas quieren los detalles que el resto de la familia se salta: cómo se llama tu jefa, cómo es tu cocina, qué cenaste. «El trabajo bien» no le cuenta nada.",
            "**Un gracias concreto.** «Gracias por venir a todas las funciones del colegio, hasta la de flauta» llega mucho más que «gracias por todo».",
            "**Una pregunta para ella.** «¿Cuál fue tu primer trabajo?» o «¿Cómo hacías el bizcocho de ciruelas?». Una pregunta invita a que te conteste y le da algo que hacer con las historias que solo ella conoce.",
          ],
        },
        {
          type: "p",
          text: "Usa el nombre con el que la llamas. Si para ti es yaya, abu, abuelita o güela, empieza así, no con «Querida abuela». Y firma con el nombre que ella usa para ti, aunque nadie más lo diga desde que tenías cinco años.",
        },
        { type: "h2", text: "Una carta de ejemplo para tu abuela" },
        {
          type: "p",
          text: "Aquí tienes el plan convertido en una carta de unas 230 palabras, de una nieta de veintitantos años que vive en otra ciudad. Copia la forma, no los detalles. Ella conoce tu voz y tu historia, así que el recuerdo, la costumbre y las noticias tienen que ser tuyos, o lo notará.",
        },
        {
          type: "quote",
          text: "Querida yaya: el domingo hice tu crema de patata. No me salió como a ti, pero el piso olió a tu cocina durante una hora y yo estaba ahí plantada con la cuchara de palo, sonriendo como una tonta. Sigo cortando la cebolla como me enseñaste, dejando la raíz para que no se deshaga. Una amiga que vino a casa me preguntó quién me había enseñado y le dije que mi abuela, que era capaz de picar una cebolla mientras te echaba la bronca.",
        },
        {
          type: "quote",
          text: "Te cuento novedades. El trabajo nuevo va bien. Mi jefa se llama Priya y, de todos los jefes que he tenido, es la primera que da las gracias. Ahora tengo una jardinera en la ventana, con albahaca y una tomatera que ha dado exactamente cuatro tomates. Me los comí de pie.",
        },
        {
          type: "quote",
          text: "Me he acordado mucho del verano en que tenía nueve años, cuando me dejaste quedarme despierta para ver las estrellas fugaces y nos tumbamos en las tumbonas del jardín con abrigo. Tú fingías ver más estrellas de las que veías para que yo no me sintiera mal. Lo entendí años después. Gracias por esa noche, y por cada llamada en la que me dejas hablar una hora de nada.",
        },
        {
          type: "quote",
          text: "Quiero preguntarte una cosa: ¿cuál fue tu primer trabajo? Me he dado cuenta de que no lo sé. Te llamo el domingo, pero escríbeme si te apetece. Te quiero. Tu Lucía",
        },
        {
          type: "tip",
          title: "Deja fuera las preocupaciones",
          text: "La va a leer más de una vez, así que cuéntale lo que te gustaría que se quedara con ella. Los problemas de dinero, un susto de salud o una ruptura van mejor en una llamada, donde puede preguntar y oír en tu voz que estás bien.",
        },
        { type: "h2", text: "Una carta para tu abuela desde lejos" },
        {
          type: "p",
          text: "Una carta desde lejos tiene que llevarle los detalles normales que ella no puede ver: cómo es tu calle, qué tiempo hace, qué has comido. Añade cuándo vas a verla, con fecha si la tienes. La distancia hace grandes las noticias pequeñas, y una carta se puede releer los días en que nadie llama.",
        },
        {
          type: "p",
          text: "Quien la escribe suele pensar que importará menos de lo que importa. En un estudio de [Amit Kumar y Nicholas Epley](https://news.uchicago.edu/story/people-underestimate-value-sending-letters-appreciation), las personas que escribieron cartas de agradecimiento subestimaron lo sorprendido y feliz que se sentiría quien las leía, y sobrestimaron lo incómodo que le resultaría. Una carta en la que das las gracias a tu abuela por algo es justo el tipo de carta que estudiaron.",
        },
        {
          type: "quote",
          text: "Aquí son las 8 de la mañana y acaban de abrir la panadería de abajo, así que todo el edificio huele a canela. He pensado que te gustaría saberlo. He marcado el 14 de marzo en el calendario con una Y bien grande. Es el día que llego. Haz la crema, por favor.",
        },
        {
          type: "list",
          items: [
            "**Mándale una foto con algo escrito detrás.** Tu mesa, tu ventana, tus amigos, con los nombres debajo. Se la enseñará a todo el mundo.",
            "**Dile lo que echas de menos.** «Echo de menos tus comidas de los domingos» es sencillo y lo leerá cinco veces.",
            "**Dale una fecha.** «Nos vemos pronto» es un deseo. «Llego el 14 de marzo» es algo que esperar.",
            "**Escríbele un día cualquiera.** Una carta sin motivo a mitad de semana vale más que una que solo llega en Navidad.",
          ],
        },
        { type: "h2", text: "Una carta de cumpleaños para tu abuela" },
        {
          type: "p",
          text: "Una carta de cumpleaños para tu abuela tiene que decirle lo que sus años te han dado. Elige algo que hizo cuando era más joven de lo que eres tú ahora, algo que te encanta de ella hoy y un plan para el año que empieza. Que no pase de una página: también tendrá tarjetas que leer.",
        },
        {
          type: "quote",
          text: "Feliz ochenta cumpleaños, abuela. Tenías veintidós años cuando te subiste a un barco con una maleta y sin saber el idioma. Yo tengo veintiséis y todavía te llamo para preguntarte cuánto tiempo se cuece un huevo. Todo lo que sé sobre ser valiente lo aprendí de esa maleta. Este año quiero que me enseñes a hacer el pan. Yo llevo la harina.",
        },
        {
          type: "p",
          text: "Para frases cortas que escribir en la tarjeta, nuestras [felicitaciones de cumpleaños para la abuela](/blog/happy-birthday-grandma) tienen ideas para cada edad y cada tipo de abuela.",
        },
        { type: "h2", text: "Notas cortas para tu abuela" },
        {
          type: "p",
          text: "Una nota corta funciona cuando una carta entera parece demasiado: metida en un paquete, pegada en su nevera o mandada al móvil. Limítala a un detalle real y un sentimiento. Son puntos de partida, así que cambia el recuerdo por uno tuyo y pon su nombre, y sonará a ti.",
        },
        {
          type: "quote",
          text: "Yaya, hoy me he cruzado con una señora que llevaba tu mismo perfume y casi la sigo por la calle. Te echo de menos. Llámame cuando te levantes.",
        },
        {
          type: "quote",
          text: "Gracias por enseñarme a jugar a las cartas sin dejarme ganar. El viernes les gané a todos los del trabajo. Fue todo mérito tuyo.",
        },
        {
          type: "quote",
          text: "Abuela, sigo teniendo la bufanda que me tejiste cuando tenía doce años. Es la única que me pongo. Te quiero.",
        },
        {
          type: "quote",
          text: "He encontrado tu letra en una receta vieja en un cajón de mamá y me he sentado en el suelo a leerla tres veces. ¿Me escribes otra?",
        },
        { type: "h2", text: "Una carta para una abuela en una residencia o en el hospital" },
        {
          type: "p",
          text: "Si está en una residencia o en el hospital, escribe corto y claro. Letra grande, bolígrafo oscuro, párrafos cortos y una idea en cada uno. Pon quién es cada persona («mi amiga Sara, la alta») y la fecha arriba. Si le falla la memoria, dile quién eres en la primera línea.",
        },
        {
          type: "p",
          text: "La organización británica de personas con pérdida de visión [RNIB](https://help.rnib.org.uk/help/daily-living/large-print-size) explica que la letra normal ronda los 10 a 12 puntos y que la «letra clara» suele ser de 14. Así que, si la escribes a ordenador, toma 14 puntos como mínimo, sube a 16 o 18 si ve poco y usa una fuente sencilla. Imprímela en papel liso, no en una tarjeta con dibujos.",
        },
        {
          type: "list",
          items: [
            "**Empieza diciendo quién eres.** «Soy Lucía, tu nieta, la hija de Ana». No cuesta nada y le ahorra el apuro de adivinarlo.",
            "**Escribe en presente.** Cuéntale qué haces hoy, no lo que pasó hace meses. Guarda el pasado para recuerdos que sepas que reconocerá.",
            "**Evita preguntas que no pueda contestar.** «¿Te acuerdas de…?» puede sonar a examen. «Me acuerdo de…» le da la historia sin pedirle que la busque.",
            "**Pregunta al personal.** Una enfermera o una cuidadora puede leérsela si tiene la vista cansada, y decirte a qué hora está más despierta para oírla.",
          ],
        },
        { type: "h2", text: "Una carta para una abuela que ya no está" },
        {
          type: "p",
          text: "Una carta a una abuela que ha muerto es para ti, y puede decir lo que quieras. Cuéntale lo que ha pasado desde que se fue, lo que te habría gustado preguntarle y lo que sigues llevando de ella. Mucha gente la guarda, la lee junto a su tumba o la comparte con la familia. No hay extensión equivocada.",
        },
        {
          type: "quote",
          text: "Abuela, esta semana ha florecido la lila que plantaste, la primera primavera sin ti. No sabía que la plantaste para la boda de mamá hasta que me lo contó la tía Juana en tu entierro. Hay tantas cosas que nunca te pregunté. Voy a seguir preguntándoselas a todos y a apuntarlo todo, para que no se vaya contigo.",
        },
        {
          type: "p",
          text: "Para su cumpleaños, nuestro post de [feliz cumpleaños en el cielo](/blog/happy-heavenly-birthday) tiene palabras para el primero sin ella y para los años siguientes.",
        },
        { type: "h2", text: "Cómo hacerle llegar la carta a tu abuela" },
        {
          type: "p",
          text: "Mándala por correo si le gustan las cartas: para muchas abuelas, un sobre escrito a mano sigue siendo un acontecimiento. Si prefiere leer en el móvil, mándasela allí, con una foto antigua de las dos o de los dos debajo del texto. Sea como sea, avísale de que llega, para que disfrute esperándola.",
        },
        {
          type: "table",
          head: ["Cómo", "Mejor cuando", "Consejo"],
          rows: [
            ["Escrita a mano, por correo", "Le encanta recibir cartas y lee a su ritmo", "Mete una foto con los nombres escritos detrás"],
            ["Leída en voz alta por teléfono", "Tiene la vista cansada o vives lejos", "Mándale después la copia en papel para que la guarde"],
            ["Escondida para que la encuentre", "Vas a pasar el fin de semana con ella", "En su bolso, en su costurero, en la funda de las gafas"],
            ["En su móvil", "Ya hace videollamadas o manda mensajes", "Avísale de que llega y llámala cuando la haya leído"],
          ],
        },
        {
          type: "p",
          text: "Si tu familia vive repartida, un [regalo digital](/gifts) reúne tu carta, fotos antiguas y música en un enlace que abre en su móvil, sin instalar nada, y puedes imprimir el código QR para que una cuidadora lo escanee con ella. Un regalo [premium](/pricing) puede abrirse a una hora concreta en su zona horaria, por ejemplo a las 9 de la mañana de su cumpleaños. Para más ideas de cartas sin ocasión, mira la [página de «porque sí»](/occasions/just-because), y si también le escribes a tu madre, nuestra [carta para mi madre](/blog/letter-to-mom-from-daughter) tiene sus propios ejemplos.",
        },
        {
          type: "template",
          slug: "the-letter",
          note: "Para la carta en sí. Ella toca para romper un sello de lacre, la carta se despliega sobre un escritorio a la luz de una vela, tus palabras aparecen escritas a mano y tus fotos caen como polaroids. {note:Gratis como nota corta de hasta 500 caracteres, suficiente para una de las notas de arriba. La carta completa y las fotos vienen con «Hazlo especial», de pago único ([precios](/pricing)).|Gratis con la carta completa y tus fotos.}",
        },
        {
          type: "template",
          slug: "recipe-box",
          note: "Para una abuela en cuya cocina creciste. Pones nombre a la receta y escribes hasta seis ingredientes: su receta de verdad, o de qué está hecha ella («dos tazas de paciencia», «todos los domingos desde 1971»). Ella inclina el móvil para echar cada uno en el bol, lo agita para mezclar y la ficha se convierte en tu carta, con tus fotos sujetas con clip. Hay botones para los móviles que no notan la inclinación. Premium.",
        },
      ],
      faq: [
        {
          q: "¿Qué le escribo a mi abuela en una carta?",
          a: "Un recuerdo de las dos o de los dos, algo que te enseñó y que sigues haciendo, noticias normales de tu vida, un gracias por algo concreto y una pregunta que le guste contestar. Termina con «te quiero» y el nombre con el que ella te llama. Unas trescientas palabras son suficientes.",
        },
        {
          q: "¿Cómo empiezo una carta para mi abuela?",
          a: "Empieza con el nombre con el que la llamas de verdad, como «Querida yaya» u «Hola, abu», y pasa directamente a algo real: «El domingo hice tu crema de patata». Una primera frase con un detalle suena más cercana que «Espero que al recibir esta carta estés bien» y le dice enseguida que es tuya.",
        },
        {
          q: "¿Cómo escribo una carta a mi abuela que falleció?",
          a: "Escríbele como si pudiera leerla. Cuéntale lo que ha pasado desde que murió, lo que echas de menos, lo que te habría gustado preguntarle y lo que sigues llevando de ella. No hay una extensión correcta. Puedes guardarla, leerla junto a su tumba o compartirla con la familia en su cumpleaños.",
        },
        {
          q: "¿Qué le escribo a mi abuela por su cumpleaños?",
          a: "Dile lo que sus años te han dado: algo que hizo cuando era más joven que tú ahora, algo que te encanta de ella hoy y un plan para el año que empieza, como «Este año, enséñame a hacer el pan». Que no pase de una página, para que quepa bien junto a sus tarjetas.",
        },
        {
          q: "¿Cómo hago que mi abuela pueda leer bien la carta?",
          a: "Escribe con letra grande y bolígrafo oscuro, o a ordenador con una fuente sencilla de 14 puntos como mínimo, o de 16 a 18 si ve poco. Haz párrafos cortos, pon quién es cada persona, escribe la fecha arriba y, si le falla la memoria, dile quién eres en la primera línea. El papel liso se lee mejor que una tarjeta con dibujos.",
        },
      ],
    },
  },
};
