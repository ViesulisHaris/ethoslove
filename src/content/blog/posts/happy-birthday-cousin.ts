import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "happy-birthday-cousin",
  published: "2026-12-16",
  updated: "2026-12-24",
  occasion: "birthday",
  templates: ["party-animals", "front-page", "popup-card"],
  content: {
    en: {
      title: "Happy birthday, cousin: wishes for every kind of cousin",
      description: "Happy birthday cousin wishes sorted by the cousin you have: the one you grew up with, the one who's a sibling, the one you see at weddings. Funny and short too.",
      keyword: "happy birthday cousin",
      lead: "The best happy birthday wish for a cousin names one memory only the two of you share: the summer at your grandparents', the kids' table, the secret you both kept. \"Happy birthday to the only person who knows who really broke the garden gnome\" beats any list. Below: wishes for the cousin you grew up with, the one who's a sibling, the one you barely see, plus funny, short and blessing lines.",
      takeaways: [
        "Start from one shared memory. With cousins it's usually a place: a house, a kitchen, a long car ride.",
        "Match the wish to how close you are. A cousin you see twice a year gets warm and short, not a speech.",
        "Family history is your best material. Ask an aunt or uncle for one story if you're short.",
        "A cousin far away should get it at breakfast where they live, not where you are.",
      ],
      body: [
        { type: "h2", text: "What to write in a birthday card for your cousin" },
        {
          type: "p",
          text: "Write one shared memory, one thing you like about who they are now, and one plan. Cousins share a childhood in pieces: holidays, weddings, one house you all ended up at. Name the piece you shared and the card stops being generic. Three lines are enough; a cousin rarely expects more.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**The place.** Your grandmother's kitchen, the campsite, the back seat on the long drive, the cousins' bedroom where nobody slept. A place brings back the whole summer in one word.",
            "**Who they are now.** The job they're good at, the kid they're raising, the way they still make everyone laugh at funerals. Pick something you've seen, not heard about.",
            "**A plan.** Lunch next time you're in their city, the photo you promised to send, the game you'll finally finish at the next family party.",
          ],
        },
        {
          type: "p",
          text: "Cousins are an odd kind of family: closer than friends by blood, often further away by habit. The word has always been loose. [Etymonline](https://www.etymonline.com/word/cousin) notes that Latin had separate words for different cousins, such as *consobrinus* for your mother's sister's son and *patruelis* for your father's brother's son, while in Middle English \"cousin\" could also mean a grandchild or a godchild. [Merriam-Webster](https://www.merriam-webster.com/dictionary/cousin) traces the word back to Latin *soror*, sister.",
        },
        { type: "h2", text: "Birthday wishes for the cousin you grew up with" },
        {
          type: "p",
          text: "For the cousin you spent childhood summers with, go straight to the memory. You have years of shared material: the games, the trouble, the songs in the car. Pick one scene, say it in a line, and add how glad you are that the same person is still around. The detail does the work.",
        },
        { type: "quote", text: "Happy birthday to the only person who knows who really broke the garden gnome. Your secret is safe. For now." },
        { type: "quote", text: "Thirty summers ago we were sharing a mattress on Grandma's floor. Now you're the one hosting. Happy birthday, cousin. Save me the floor." },
        { type: "quote", text: "Happy birthday to my first best friend, before I knew what a best friend was. Every good childhood memory I have, you're in it somewhere." },
        { type: "h2", text: "Birthday wishes for a cousin who's like a sibling" },
        {
          type: "p",
          text: "If your cousin is basically a brother or sister, say it outright, once. That's the line they'll keep. Then write the way you'd write to a sibling: tease, thank, be plain. You don't need to explain the bond to them; naming it is the gift, because most people never do.",
        },
        { type: "quote", text: "Technically you're my cousin. Practically you're the sister I'd have picked. Happy birthday." },
        { type: "quote", text: "Happy birthday to the brother my parents didn't give me, so your parents did. I owe them a thank-you card too." },
        {
          type: "p",
          text: "For more lines in that register, our [happy birthday brother](/blog/happy-birthday-brother) and [happy birthday sister](/blog/happy-birthday-sister) guides work for a cousin who fills that role.",
        },
        { type: "h2", text: "Birthday messages for a cousin you're not close to" },
        {
          type: "p",
          text: "For a cousin you see at weddings and funerals, keep it warm, short and true. Don't fake a closeness you don't have; say one real thing instead. Mention the last time you saw them, or something you heard they did, and leave a small door open. Two sentences are plenty.",
        },
        { type: "quote", text: "Happy birthday, Sam. It was good to catch up at the wedding. Next time I'm in town, coffee's on me." },
        { type: "quote", text: "Happy birthday. I heard about the new job. Congratulations, and I hope this year is a good one." },
        {
          type: "p",
          text: "Don't worry that it's too little. When the psychologists Amit Kumar and Nicholas Epley asked people to write letters of thanks, the writers underestimated how happy and surprised the readers would be, and worried more about the wording than the readers did, as the [University of Chicago reported](https://news.uchicago.edu/story/people-underestimate-value-sending-letters-appreciation). A birthday text is smaller than a letter, but the lesson holds: a short, plain note from a cousin you rarely hear from lands better than you think.",
        },
        { type: "h2", text: "Heart-touching birthday wishes for a cousin" },
        {
          type: "p",
          text: "A heart-touching wish for a cousin says out loud something the family takes for granted: that they were there. At the hard funeral, at the wedding, on the phone the night things went wrong. Name the moment, say thank you, and stop. The shorter it is, the harder it lands.",
        },
        { type: "quote", text: "You sat with me at Grandpa's funeral and didn't say anything, and it was exactly right. Happy birthday. I'm glad you're my cousin." },
        { type: "quote", text: "We don't talk enough, but every time we do it's like no time has passed. Happy birthday. You're one of my favourite people, not only one of my favourite relatives." },
        { type: "quote", text: "Happy birthday, cousin. It's morning for you and night for me, so this is the first thing you'll read today. I miss you at every family table. Come home soon, and I'll cook." },
        {
          type: "quote",
          text: "Happy birthday, Ana. When we were kids, you were the cousin I wanted to be: braver, louder, always first into the cold sea. I still think that. This year I hope you get some of the care you're always giving everyone else. Love you. See you at New Year.",
        },
        { type: "h2", text: "Funny birthday wishes for a cousin" },
        {
          type: "p",
          text: "Cousin jokes work best when they're about the family: the aunt who asks about your love life, the uncle who burns the barbecue, the rivalry nobody has forgotten. Tease the family, tease yourself, tease the shared past. Keep it to a joke your cousin would tell too.",
        },
        {
          type: "list",
          items: [
            "Happy birthday to my favourite cousin. Don't tell the others. Actually, do.",
            "Another year older and still not the most embarrassing person at family dinners. That's still Uncle Rob.",
            "Happy birthday. Our grandmother still thinks we were angels. Let's keep it that way.",
            "Cousins: the friends who already know your weird family, so you don't have to explain anything.",
            "Happy birthday to the person I compete with in a race nobody else knows exists. You're ahead this year.",
            "Remember when you told me the ice cream truck only played music when it had run out? I'm still upset. Happy birthday.",
          ],
        },
        { type: "h2", text: "Birthday wishes for a female or male cousin" },
        {
          type: "p",
          text: "The best wish for a female or a male cousin is the same: about them, not about their gender. Skip \"princess\" and \"king\" unless that's already your joke. Name what they do and what you share. These lines show the idea; swap the details for your own.",
        },
        { type: "h3", text: "For a female cousin" },
        { type: "quote", text: "Happy birthday to the cousin who taught me to do eyeliner and to ignore anyone who says it's too much." },
        { type: "quote", text: "Happy birthday, cousin. Still my first call when the family group chat gets strange." },
        { type: "h3", text: "For a male cousin" },
        { type: "quote", text: "Happy birthday to the cousin who taught me every card game I know and cheated at all of them." },
        { type: "quote", text: "Happy birthday, man. Still the best person to stand next to at a family wedding." },
        { type: "h2", text: "Short happy birthday cousin messages and captions" },
        {
          type: "p",
          text: "For a text, a comment or a photo caption, one line with one detail beats three lines of general warmth. These are short enough for a family group chat or a story caption. Swap in your own place or joke, and add an old photo of the two of you if you have one.",
        },
        {
          type: "list",
          items: [
            "Happy birthday, cousin. Partner in crime since the kids' table.",
            "Same family, same sense of humour, different birthdays. Today it's yours.",
            "Happy birthday to my favourite person at every family party.",
            "Happy birthday to the one who still owes me a turn on the swing.",
            "Happy birthday from the other half of every childhood photo.",
            "Another year, same cousin, same inside jokes. Happy birthday.",
          ],
        },
        { type: "h2", text: "A birthday prayer or blessing for your cousin" },
        {
          type: "p",
          text: "If faith is part of your family, a short blessing is a natural birthday wish for a cousin. Keep it personal: mention their family, their health or the year they've had, and pray for one specific thing. A general verse is fine, but one sentence about their real life means more.",
        },
        { type: "quote", text: "Happy birthday, cousin. May God keep you and your little ones safe and well this year, and give you rest after the year you've had." },
        { type: "quote", text: "I thank God for you every time our family is together. May this year bring you peace, good health and more Sunday lunches with all of us." },
        { type: "h2", text: "Which wish fits which cousin" },
        {
          type: "p",
          text: "The right wish depends on how close you are and how you usually talk. Use this table to pick the tone and the way to send it, then take a line from the section above that matches. When in doubt, go one step warmer than usual: birthdays are the day it's allowed.",
        },
        {
          type: "table",
          head: ["Your cousin", "What to write", "How long", "How to send it"],
          rows: [
            ["Grew up together", "One childhood scene and a plan", "Two to four lines", "A voice note or a card with an old photo"],
            ["Like a sibling", "Say it: you're more than a cousin", "As long as you like", "A letter, a call, a gift that opens on their phone"],
            ["Not close", "The last time you met, one good wish", "Two sentences", "A private text"],
            ["Far away", "What you miss, and when you'll visit", "A short paragraph", "Timed for their morning"],
            ["Younger cousin", "What they're good at, no baby talk", "Two or three lines", "A private message, not a public post"],
          ],
        },
        {
          type: "p",
          text: "Writing for the next generation too? Our [happy birthday niece](/blog/happy-birthday-niece) guide sorts wishes by age, and if the day has already passed, the [happy belated birthday](/blog/happy-belated-birthday) post has the lines for that.",
        },
        { type: "h2", text: "Unique ways to wish your cousin happy birthday" },
        {
          type: "p",
          text: "The most unique birthday wish for a cousin uses the family: an old photo nobody else has posted, a voice note from the cousins together, a story your aunt tells. Ask around a week before. One shared photo with a line about the day it was taken will beat anything bought.",
        },
        {
          type: "list",
          items: [
            "**The cousin collage.** Ask every cousin for one photo with the birthday cousin and send them together, oldest first.",
            "**A family voice note.** Each cousin records ten seconds. Put them in one message.",
            "**Time it right.** If they live far away, send it when they wake up. Our [midnight birthday surprise ideas](/blog/midnight-birthday-surprise-ideas) show how to work out the time.",
          ],
        },
        {
          type: "p",
          text: "A [digital gift](/gifts) can hold the photos, the jokes and your message in one link that opens on their phone. On Ethos, a premium gift can be scheduled to open at a time you choose, in their time zone. These three are built for birthdays and each has a free live demo. More ideas are on the [birthday page](/occasions/birthday).",
        },
        {
          type: "template",
          slug: "party-animals",
          note: "For the cousin who brings the noise. They tap an animal in a party hat and it yells a line you wrote, so each family joke gets its own animal. Then they tap the cake, or blow into the phone, to put out the candles.",
        },
        {
          type: "template",
          slug: "front-page",
          note: "A newspaper with their name on the masthead. Your headline, your photo, and classified ads you write: the right place for every family joke you've saved up.",
        },
        {
          type: "template",
          slug: "popup-card",
          note: "A paper card that opens with a cake rising out of the fold and their age on top. For the cousin you'd send a real card to if you ever remembered to send it on time.",
        },
      ],
      faq: [
        {
          q: "How do you say happy birthday to your cousin?",
          a: "Say it with one memory only the two of you share, then a wish for the year. For example: \"Happy birthday to the only person who knows who broke the garden gnome. Hope this year is a good one. Lunch soon?\" Send it in the morning where they live.",
        },
        {
          q: "What is the best message for a cousin?",
          a: "The best message names what your cousin is to you. For a close cousin: \"Technically you're my cousin. Practically you're the sister I'd have picked.\" For one you rarely see: \"It was good to catch up at the wedding. Coffee's on me next time.\" Real detail beats any quote.",
        },
        {
          q: "How do you write a heart-touching birthday wish for a cousin?",
          a: "Name a moment they were there for you and say thank you, in two or three sentences. \"You sat with me at Grandpa's funeral and didn't say anything, and it was exactly right. Happy birthday.\" Short and specific touches more than a long list of compliments.",
        },
        {
          q: "How do I wish my cousin a happy birthday with a prayer?",
          a: "Keep the blessing short and about their real life: their family, health or the year they've had. \"Happy birthday, cousin. May God keep you and your little ones well this year and give you rest.\" Add one line about the next time you'll see each other.",
        },
        {
          q: "How do you wish your cousin a funny happy birthday?",
          a: "Joke about the family, not about them: the uncle who burns the barbecue, the grandmother who thinks you were angels. \"Happy birthday to my favourite cousin. Don't tell the others. Actually, do.\" Keep it to jokes your cousin would tell too.",
        },
      ],
    },
    es: {
      title: "Feliz cumpleaños, prima o primo: 29 frases bonitas",
      description: "29 frases de feliz cumpleaños para tu prima o tu primo: bonitas, emotivas, graciosas, cortas para redes y con bendición, según lo cerca que estéis.",
      keyword: "feliz cumpleaños prima",
      lead: "La mejor felicitación de cumpleaños para una prima nombra un recuerdo que solo compartís tú y ella: el verano en casa de los abuelos, la mesa de los niños, el secreto que guardasteis. «Feliz cumpleaños a la única persona que sabe quién rompió de verdad el enanito del jardín» gana a cualquier lista. Abajo: frases para la prima con la que creciste, la que es casi tu hermana o la que apenas ves, y graciosas, cortas y bendiciones. Si es para un primo, cambia el género: casi todas valen igual.",
      takeaways: [
        "Empieza por un recuerdo compartido. Con los primos casi siempre es un sitio: una casa, una cocina, un viaje largo en coche.",
        "Ajusta la frase a lo cerca que estáis. A una prima que ves dos veces al año, algo cálido y corto, no un discurso.",
        "La historia de la familia es tu mejor material. Si te falta, pide una anécdota a una tía o un tío.",
        "Si tu prima vive lejos, que le llegue a la hora del desayuno donde está ella, no donde estás tú.",
      ],
      body: [
        { type: "h2", text: "Qué escribir en una tarjeta de cumpleaños para tu prima" },
        {
          type: "p",
          text: "Escribe un recuerdo compartido, algo que te guste de cómo es ahora y un plan. Los primos compartís la infancia a trozos: veranos, bodas, una casa donde acababais todos. Nombra el trozo que compartisteis y la tarjeta deja de ser genérica. Con tres líneas basta; una prima rara vez espera más.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**El sitio.** La cocina de la abuela, el camping, el asiento de atrás en el viaje largo, el cuarto de los primos donde no dormía nadie. Un sitio te devuelve el verano entero en una palabra.",
            "**Cómo es ahora.** El trabajo que se le da bien, el niño que está criando, cómo sigue haciendo reír a todos hasta en los entierros. Elige algo que hayas visto, no que te hayan contado.",
            "**Un plan.** Una comida la próxima vez que vayas a su ciudad, la foto que prometiste mandarle, la partida que por fin acabaréis en la próxima fiesta familiar.",
          ],
        },
        {
          type: "p",
          text: "Los primos sois una familia rara: más cerca que los amigos por la sangre y, a menudo, más lejos por la costumbre. La palabra inglesa siempre ha sido elástica. [Etymonline](https://www.etymonline.com/word/cousin) cuenta que el latín tenía palabras distintas para cada primo, como *consobrinus* para el hijo de la hermana de tu madre y *patruelis* para el hijo del hermano de tu padre, y que en el inglés medio *cousin* podía significar también nieto o ahijado. El diccionario [Merriam-Webster](https://www.merriam-webster.com/dictionary/cousin) remonta *cousin* al latín *soror*, hermana.",
        },
        { type: "h2", text: "Frases de cumpleaños para la prima con la que creciste" },
        {
          type: "p",
          text: "Para la prima con la que pasaste los veranos de la infancia, ve al grano: al recuerdo. Tenéis años de material: los juegos, los líos, las canciones en el coche. Elige una escena, dila en una frase y añade lo que te alegra que esa misma persona siga ahí. El detalle hace el trabajo.",
        },
        { type: "quote", text: "Feliz cumpleaños a la única persona que sabe quién rompió de verdad el enanito del jardín. Tu secreto está a salvo. De momento." },
        { type: "quote", text: "Hace treinta veranos compartíamos colchón en el suelo de casa de la abuela. Ahora la anfitriona eres tú. Feliz cumpleaños, prima. Guárdame el suelo." },
        { type: "quote", text: "Feliz cumpleaños a mi primera mejor amiga, antes de saber lo que era una mejor amiga. En cada buen recuerdo de mi infancia sales tú por algún lado." },
        { type: "h2", text: "Frases de cumpleaños para una prima que es como una hermana" },
        {
          type: "p",
          text: "Si tu prima es prácticamente tu hermana, o tu primo tu hermano, díselo claramente, una vez. Es la frase que va a guardar. Luego escribe como le escribirías a una hermana: chínchala, dale las gracias, habla claro. No hace falta explicarle el vínculo; nombrarlo ya es el regalo, porque casi nadie lo hace.",
        },
        { type: "quote", text: "Técnicamente eres mi prima. En la práctica, eres la hermana que yo habría elegido. Feliz cumpleaños." },
        { type: "quote", text: "Feliz cumpleaños al hermano que mis padres no me dieron, así que me lo dieron tus padres. A ellos también les debo una tarjeta de agradecimiento." },
        {
          type: "p",
          text: "Para más frases en ese tono, nuestras guías de [feliz cumpleaños, hermano](/blog/happy-birthday-brother) y [feliz cumpleaños, hermana](/blog/happy-birthday-sister) sirven para una prima o un primo que ocupa ese lugar.",
        },
        { type: "h2", text: "Felicitaciones para una prima con la que no tienes mucha relación" },
        {
          type: "p",
          text: "Para la prima que ves en bodas y entierros, algo cálido, corto y sincero. No finjas una cercanía que no tenéis; di una cosa verdadera. Menciona la última vez que os visteis, o algo que sabes que ha hecho, y deja una puerta abierta. Con dos frases basta.",
        },
        { type: "quote", text: "Feliz cumpleaños, Sara. Me gustó mucho ponernos al día en la boda. La próxima vez que vaya por allí, el café lo pago yo." },
        { type: "quote", text: "Feliz cumpleaños. Me han contado lo del trabajo nuevo. Enhorabuena, y que sea un buen año." },
        {
          type: "p",
          text: "Que no te preocupe que sea poco. Cuando los psicólogos Amit Kumar y Nicholas Epley pidieron a varias personas que escribieran cartas de agradecimiento, quienes escribían subestimaron lo contentos y sorprendidos que se iban a sentir los lectores, y les preocupaban las palabras más que a quienes las recibían, según contó la [Universidad de Chicago](https://news.uchicago.edu/story/people-underestimate-value-sending-letters-appreciation). Un mensaje de cumpleaños es más pequeño que una carta, pero la lección sirve: una nota corta y sencilla de una prima de la que casi nunca sabes llega mejor de lo que crees.",
        },
        { type: "h2", text: "Frases bonitas y emotivas de cumpleaños para una prima" },
        {
          type: "p",
          text: "Una felicitación bonita para una prima dice en voz alta algo que la familia da por hecho: que estuvo ahí. En el entierro difícil, en la boda, al teléfono la noche en que todo salió mal. Nombra el momento, dale las gracias y para. Cuanto más corta, más llega.",
        },
        { type: "quote", text: "Te sentaste a mi lado en el entierro del abuelo y no dijiste nada, y fue justo lo que necesitaba. Feliz cumpleaños. Me alegro mucho de que seas mi prima." },
        { type: "quote", text: "No hablamos lo suficiente, pero cada vez que lo hacemos es como si no hubiera pasado el tiempo. Feliz cumpleaños. Eres de mis personas favoritas, no solo de mis familiares favoritos." },
        { type: "quote", text: "Feliz cumpleaños, prima. Para ti ya es de día y para mí es de noche, así que esto es lo primero que vas a leer hoy. Te echo de menos en todas las mesas de la familia. Vuelve pronto y cocino yo." },
        {
          type: "quote",
          text: "Feliz cumpleaños, Ana. De pequeñas, eras la prima que yo quería ser: más valiente, más ruidosa, siempre la primera en meterse en el mar helado. Lo sigo pensando. Este año ojalá recibas un poco del cuidado que siempre les das a todos los demás. Te quiero. Nos vemos en Nochevieja.",
        },
        { type: "h2", text: "Frases graciosas de cumpleaños para una prima" },
        {
          type: "p",
          text: "Las bromas entre primos funcionan mejor cuando van de la familia: la tía que pregunta por tu vida amorosa, el tío que quema la barbacoa, la rivalidad que nadie ha olvidado. Ríete de la familia, de ti y del pasado compartido. Quédate en bromas que tu prima también contaría.",
        },
        {
          type: "list",
          items: [
            "Feliz cumpleaños a mi prima favorita. No se lo digas a las demás. Bueno, sí, díselo.",
            "Un año más y sigues sin ser quien más vergüenza nos hace pasar en las comidas familiares. Ese sigue siendo el tío Roberto.",
            "Feliz cumpleaños. La abuela todavía cree que éramos unos angelitos. Que siga así.",
            "Primos: los amigos que ya conocen a tu familia rara, así que no hay que explicar nada.",
            "Feliz cumpleaños a la persona con la que compito en una carrera que nadie más sabe que existe. Este año vas ganando.",
            "¿Te acuerdas de cuando me dijiste que la furgoneta de los helados solo ponía música cuando ya no le quedaban? Sigo dolida. Feliz cumpleaños.",
          ],
        },
        { type: "h2", text: "Feliz cumpleaños, primo: frases para él y para ella" },
        {
          type: "p",
          text: "La mejor frase para una prima o para un primo es la misma: sobre la persona, no sobre si es chico o chica. Olvídate de «princesa» y «campeón» salvo que ya sea vuestra broma. Nombra lo que hace y lo que compartís. Estas frases muestran la idea; cambia los detalles por los tuyos.",
        },
        { type: "h3", text: "Para una prima" },
        { type: "quote", text: "Feliz cumpleaños a la prima que me enseñó a pintarme la raya del ojo y a pasar de quien diga que es demasiado." },
        { type: "quote", text: "Feliz cumpleaños, prima. Sigues siendo mi primera llamada cuando el grupo de la familia se pone raro." },
        { type: "h3", text: "Para un primo" },
        { type: "quote", text: "Feliz cumpleaños al primo que me enseñó todos los juegos de cartas que sé y que hacía trampas en todos." },
        { type: "quote", text: "Feliz cumpleaños, primo. Sigues siendo el mejor para tener al lado en una boda familiar." },
        { type: "h2", text: "Felicitaciones cortas para tu prima y frases para redes" },
        {
          type: "p",
          text: "Para un mensaje, un comentario o el pie de una foto, una línea con un detalle gana a tres líneas de cariño general. Estas caben en el grupo de la familia o en una historia. Cambia el sitio o la broma por los vuestros, y añade una foto antigua de cuando erais pequeños si la tienes.",
        },
        {
          type: "list",
          items: [
            "Feliz cumpleaños, prima. Compañera de travesuras desde la mesa de los niños.",
            "Misma familia, mismo humor, distinto cumpleaños. Hoy te toca a ti.",
            "Feliz cumpleaños a mi persona favorita de todas las fiestas familiares.",
            "Feliz cumpleaños a la que todavía me debe un turno en el columpio.",
            "Feliz cumpleaños de parte de la otra mitad de todas las fotos de la infancia.",
            "Un año más, la misma prima, las mismas bromas. Feliz cumpleaños.",
          ],
        },
        { type: "h2", text: "Una bendición de cumpleaños para tu prima" },
        {
          type: "p",
          text: "Si la fe es parte de vuestra familia, una bendición corta es una felicitación natural para una prima. Que sea personal: menciona a su familia, su salud o el año que ha tenido, y pide una cosa concreta. Un versículo general está bien, pero una frase sobre su vida real significa más.",
        },
        { type: "quote", text: "Feliz cumpleaños, prima. Que Dios os cuide a ti y a tus peques este año, y que te dé descanso después del año que has tenido." },
        { type: "quote", text: "Doy gracias a Dios por ti cada vez que la familia se junta. Que este año te traiga paz, salud y muchas más comidas de domingo con todos nosotros." },
        { type: "h2", text: "Qué felicitación le va a cada prima" },
        {
          type: "p",
          text: "La felicitación adecuada depende de lo cerca que estéis y de cómo habláis normalmente. Usa esta tabla para elegir el tono y la forma de enviarla, y luego coge una frase de la sección que encaje. Si dudas, un punto más de cariño de lo habitual: el cumpleaños es el día en que se permite.",
        },
        {
          type: "table",
          head: ["Tu prima", "Qué escribir", "Cuánto", "Cómo enviarla"],
          rows: [
            ["Crecisteis juntos", "Una escena de la infancia y un plan", "De dos a cuatro líneas", "Un audio o una tarjeta con una foto antigua"],
            ["Como una hermana", "Dilo: eres más que una prima", "Lo que quieras", "Una carta, una llamada, un regalo que se abre en su móvil"],
            ["Poca relación", "La última vez que os visteis y un buen deseo", "Dos frases", "Un mensaje privado"],
            ["Vive lejos", "Lo que echas de menos y cuándo irás a verla", "Un párrafo corto", "Para que le llegue por la mañana"],
            ["Prima pequeña", "Lo que se le da bien, sin vocecitas", "Dos o tres líneas", "Un mensaje privado, no una publicación"],
          ],
        },
        {
          type: "p",
          text: "¿Escribes también para la siguiente generación? Nuestra guía de [feliz cumpleaños, sobrina](/blog/happy-birthday-niece) ordena las frases por edad, y si el día ya ha pasado, el artículo de [feliz cumpleaños atrasado](/blog/happy-belated-birthday) tiene las frases para eso.",
        },
        { type: "h2", text: "Formas originales de felicitar a tu prima" },
        {
          type: "p",
          text: "La felicitación más original para una prima tira de la familia: una foto antigua que nadie ha publicado, un audio de todos los primos juntos, una anécdota que cuenta tu tía. Pregunta una semana antes. Una foto compartida con una frase sobre el día en que se hizo gana a cualquier cosa comprada.",
        },
        {
          type: "list",
          items: [
            "**El collage de primos.** Pide a cada primo una foto con la cumpleañera y mándalas juntas, de la más antigua a la más reciente.",
            "**Un audio de familia.** Cada primo graba diez segundos. Júntalos en un solo mensaje.",
            "**Clava la hora.** Si vive lejos, mándalo cuando se despierte. Nuestras [ideas de sorpresa de cumpleaños a medianoche](/blog/midnight-birthday-surprise-ideas) explican cómo calcular la hora.",
          ],
        },
        {
          type: "p",
          text: "Un [regalo digital](/gifts) puede llevar las fotos, las bromas y tu mensaje en un enlace que se abre en su móvil. En Ethos, un regalo premium se puede programar para que se abra a la hora que elijas, en su zona horaria. Estas tres plantillas están pensadas para cumpleaños y todas tienen una demo gratis. Más ideas en la [página de cumpleaños](/occasions/birthday).",
        },
        {
          type: "template",
          slug: "party-animals",
          note: "Para la prima que trae el jaleo. Toca un animal con gorrito y el animal le grita una frase que escribiste tú, así que cada broma de familia tiene su animal. Luego toca la tarta, o sopla al móvil, para apagar las velas.",
        },
        {
          type: "template",
          slug: "front-page",
          note: "Un periódico con su nombre en la cabecera. Tu titular, tu foto y anuncios clasificados que escribes tú: el sitio ideal para todas las bromas de familia que tienes guardadas.",
        },
        {
          type: "template",
          slug: "popup-card",
          note: "Una tarjeta de papel que se abre y de cuyo pliegue se levanta una tarta con su edad encima. Para la prima a la que le mandarías una tarjeta de verdad si alguna vez te acordaras de enviarla a tiempo.",
        },
      ],
      faq: [
        {
          q: "¿Cómo desear feliz cumpleaños a mi prima?",
          a: "Con un recuerdo que solo compartís tú y ella y un deseo para el año. Por ejemplo: «Feliz cumpleaños a la única persona que sabe quién rompió el enanito del jardín. Que sea un buen año. ¿Comemos pronto?». Mándalo por la mañana donde vive ella.",
        },
        {
          q: "¿Qué frases bonitas puedo dedicar a mi prima?",
          a: "Las que dicen lo que es para ti. Para una prima cercana: «Técnicamente eres mi prima. En la práctica, eres la hermana que yo habría elegido». Para una que ves poco: «Me gustó ponernos al día en la boda. El próximo café lo pago yo». Un detalle real gana a cualquier cita.",
        },
        {
          q: "¿Cómo escribir una felicitación de cumpleaños emotiva para una prima?",
          a: "Nombra un momento en que estuvo ahí para ti y dale las gracias, en dos o tres frases. «Te sentaste a mi lado en el entierro del abuelo y no dijiste nada, y fue justo lo que necesitaba. Feliz cumpleaños». Lo corto y concreto llega más que una lista larga de piropos.",
        },
        {
          q: "¿Cómo felicitar a mi prima con una bendición?",
          a: "Que la bendición sea corta y hable de su vida real: su familia, su salud o el año que ha tenido. «Feliz cumpleaños, prima. Que Dios os cuide a ti y a tus peques este año y te dé descanso». Añade una línea sobre la próxima vez que os vais a ver.",
        },
        {
          q: "¿Cómo felicitar a mi prima de forma graciosa?",
          a: "Bromea sobre la familia, no sobre ella: el tío que quema la barbacoa, la abuela que cree que erais unos angelitos. «Feliz cumpleaños a mi prima favorita. No se lo digas a las demás. Bueno, sí, díselo». Quédate en bromas que ella también contaría.",
        },
      ],
    },
  },
};
