import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "what-to-write-in-a-christmas-card",
  published: "2026-12-04",
  occasion: "christmas",
  templates: ["frosted-window", "fireside", "snow-globe"],
  content: {
    en: {
      title: "What to write in a Christmas card, for everyone on your list",
      description: "What to write in a Christmas card: the four-part shape, lines for family, friends, coworkers and a hard year, how to sign it, and when to post it.",
      keyword: "what to write in a christmas card",
      lead: "In a Christmas card, write their name, a Christmas wish, one line about something from their year, and your sign-off. That's it: three or four lines fill a card, and the personal line is the one they'll remember. \"Dear Ana, merry Christmas. Thank you for the plums from your tree in August. Love, Tom.\" Below are lines for each person on your list, how to sign as a couple or a family, and the last days to post.",
      takeaways: [
        "The shape: their name, a wish, one personal line, your sign-off. Three or four lines is a full card.",
        "Write the personal line first. If you can't think of one, a warm short card is still right.",
        "A couple signs in either order. A family is \"the Garcias\", with no apostrophe.",
        "Post by 17 December inside the US (First-Class Mail), 18 December in the UK (2nd Class).",
      ],
      body: [
        { type: "h2", text: "How to write a Christmas card: the four parts" },
        {
          type: "p",
          text: "A card has less room than a letter and more weight than a text. Almost every good one has the same four parts, in this order:",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Their name.** \"Dear Ana\" for a card to an older relative or someone you don't see often, \"Ana\" or \"Hi Ana\" for a friend. A card that starts with a name already sounds written for them.",
            "**The wish.** \"Merry Christmas\", \"Happy Christmas\" or \"Happy holidays\". Pick one and don't stack three.",
            "**One personal line.** Something from their year, or yours with them: the new job, the visit in June, the dog. This is the part nobody else could have written.",
            "**The sign-off and your name.** \"Love\", \"With love\", \"Warmly\" or \"All the best\", depending on how close you are (more below).",
          ],
        },
        {
          type: "p",
          text: "A trick for a long list: write the personal line first, on a sticky note or in your phone, for every name before you open a single card. It's the slow part. Once you have it, each card takes a minute, and you don't end up writing \"hope you're well\" to forty people because you ran out of steam at card twelve.",
        },
        { type: "h2", text: "How much to write in a Christmas card" },
        {
          type: "table",
          head: ["Who it's for", "How much", "The personal line could be"],
          rows: [
            ["Your partner", "The whole inside of the card", "This year together, and one plan for next"],
            ["Your parents or grandparents", "Four to six lines", "Something they did that you noticed"],
            ["Brothers, sisters, cousins", "Two or three lines", "A family joke, or the next time you'll all be together"],
            ["Close friends", "Two to four lines", "What you did together this year"],
            ["Coworkers and your boss", "One or two lines", "Thanks for one piece of work, named"],
            ["Neighbours, teachers, the mail carrier", "One or two lines", "Something they do that you're grateful for"],
            ["Someone you only send a card to", "Two lines and your news", "One update from your year"],
          ],
        },
        {
          type: "p",
          text: "If you can't think of a personal line for someone, don't force one. \"Merry Christmas, and all the best for the new year\" with your name is a warm, complete card. A generic line is fine. A fake-specific one (\"Hope the kids are well\" to someone without kids) isn't.",
        },
        { type: "h2", text: "What to write in a Christmas card to family" },
        {
          type: "p",
          text: "Family cards are read at the kitchen table and kept on the mantelpiece, so they're the ones worth one more line. To your parents, name the thing you noticed, not \"thanks for everything\":",
        },
        {
          type: "quote",
          text: "Dear Dad, merry Christmas. Thank you for coming over the weekend I moved and painting the whole hallway. Every time I walk in, it's the first thing I see. All my love, Kate.",
        },
        {
          type: "list",
          items: [
            "**To your grandparents:** \"Merry Christmas, Grandma. I made your stuffing recipe for friends this year and told them whose it was. Love, Sam.\"",
            "**To your in-laws:** \"Merry Christmas to you both. Thank you for making me so welcome in July. Can't wait for the 26th. Love, Priya and Dan.\"",
            "**To a sister or brother:** \"Merry Christmas. Monopoly rematch on the 26th. I've been training. Love, Jo.\"",
            "**To a niece or nephew:** \"Merry Christmas, Leo. Your present is the one that rattles. Don't shake it before the 25th. Love, Auntie Mel.\"",
          ],
        },
        {
          type: "p",
          text: "For your mother, our [Christmas letter to your mother](/blog/christmas-letter-to-mom) goes further than a card can, with three examples.",
        },
        { type: "h2", text: "What to write in a Christmas card to friends" },
        {
          type: "p",
          text: "With friends, name what you did together this year. The more it went wrong, the better it reads:",
        },
        {
          type: "quote",
          text: "Merry Christmas, Ruth. This year we queued two hours in the rain for a band that came on late and played nine songs. Best night of my year. Same again next summer? Love, Hannah.",
        },
        {
          type: "list",
          items: [
            "\"Merry Christmas. Thank you for picking up every time I called you straight out of an interview. I got the job. Drinks are on me. Love, Mia.\"",
            "\"Happy Christmas to my favourite plus-one. Same table at the New Year party? Love, Ben.\"",
            "\"Merry Christmas from all of us. We still talk about your lasagne from the summer. Come and make it again. Love, the Okafors.\"",
          ],
        },
        { type: "h2", text: "What to write in a Christmas card to your partner" },
        {
          type: "p",
          text: "Your partner's card is the one place a card should be full. Say what this Christmas is in your story, the first one, the first in the new place, the first with the baby, and finish with something you're looking forward to.",
        },
        {
          type: "quote",
          text: "My love, our first Christmas in the new place with the wonky oven. I'd rather burn potatoes with you than eat perfect ones anywhere else. Thank you for this year. Next year: the trip we keep talking about. Merry Christmas. I love you.",
        },
        {
          type: "p",
          text: "If you want more than a card holds, our [Christmas messages for your boyfriend](/blog/christmas-message-for-boyfriend) and [Christmas messages for your girlfriend](/blog/christmas-message-for-girlfriend) have longer ones.",
        },
        { type: "h2", text: "Christmas card messages for coworkers, neighbours and teachers" },
        {
          type: "p",
          text: "For the people you see often but don't know well, keep it to one warm line and one specific thanks. Leave out jokes that need context and anything you wouldn't want read aloud in the office:",
        },
        {
          type: "list",
          items: [
            "**To a coworker:** \"Merry Christmas, Chris. Thank you for staying late to fix my slides before the March review. I still use your template.\"",
            "**To your boss:** \"Thank you for a year of good advice, and for the afternoon off when my car broke down. Merry Christmas to you and your family.\"",
            "**To a neighbour:** \"Merry Christmas from number 12. Thank you for taking in all our parcels this year.\"",
            "**To your child's teacher:** \"Thank you for this year so far. Maya talks about the class plant every single evening. Happy Christmas from Maya and her family.\"",
            "**To your mail carrier or delivery driver:** \"Thank you for every delivery this year, whatever the weather. Merry Christmas.\"",
            "**To a client:** \"Thank you for your work with us this year. Wishing you a restful break and a good start to the new year.\"",
          ],
        },
        {
          type: "p",
          text: "If you don't know whether someone celebrates Christmas, \"Happy holidays\" or \"Season's greetings\" is kind and true for everyone, and nobody minds getting it.",
        },
        { type: "h2", text: "What to write in a Christmas card when the year was hard" },
        {
          type: "p",
          text: "For someone grieving, ill, divorced or alone this year, don't ask them to be merry, and don't fill the card with silver linings. Name that you know, and offer one real thing:",
        },
        {
          type: "list",
          items: [
            "\"This will be a different Christmas without your mother. I'm thinking of you, and I'll be over on the 28th with cake. With love, Claire.\"",
            "\"We know this year has been hard on all of you. You're in our thoughts this Christmas, and there's no need to write back. Love, Rob and Sue.\"",
            "\"I know this year has been a lot. When the new year comes, the first walk and coffee are on me. Love, Nadia.\"",
          ],
        },
        {
          type: "tip",
          title: "If you're the one who had the hard year",
          text: "You don't have to send cheerful news. \"It's been a strange year here, but we're getting there. Thinking of you all\" is honest and enough. Nobody expects a review of the year.",
        },
        { type: "h2", text: "Short Christmas card messages for a long list" },
        {
          type: "p",
          text: "For the cards where a personal line won't come, these are short enough to write forty times and still mean it. Add the person's name above and yours below:",
        },
        {
          type: "list",
          items: [
            "\"Merry Christmas, and all the best for the new year.\"",
            "\"Wishing you a peaceful Christmas and a happy new year.\"",
            "\"Thinking of you at Christmas. Hope to see you in the new year.\"",
            "\"Warm wishes for Christmas and for the year ahead.\"",
            "\"Merry Christmas. It was good to see you this year.\"",
            "**Religious:** \"Wishing you the peace and joy of Christ this Christmas.\"",
          ],
        },
        {
          type: "p",
          text: "For texts rather than cards, and wishes sorted by person, see our [merry Christmas wishes](/blog/merry-christmas-wishes).",
        },
        { type: "h2", text: "How to sign a Christmas card" },
        {
          type: "p",
          text: "Pick the sign-off by how close you are, not by how festive it sounds:",
        },
        {
          type: "list",
          items: [
            "**Family, partner, close friends:** \"Love\", \"Lots of love\", \"All my love\", \"With love from\".",
            "**Friends and people you like:** \"Warmly\", \"Warm wishes\", \"Best wishes\".",
            "**Work and people you don't know well:** \"All the best\", \"Kind regards\", \"Best wishes\".",
          ],
        },
        {
          type: "p",
          text: "**As a couple**, either name can go first. Some old etiquette guides put the woman's first, but few people notice the order now. The usual habit is that whoever is closer to the person goes first, or whoever writes the card puts their own name second. **As a family**, list the adults, then the children (\"Love, Priya, Dan, Ava and Theo\"), or sign as \"the Garcias\". The surname plural takes no apostrophe: the Garcias, the Joneses, the Smiths. Let children sign their own names if they can, however wobbly. Adding the dog is optional and always welcome.",
        },
        { type: "h2", text: "When to post your Christmas cards" },
        {
          type: "p",
          text: "Write the card early. Post it by your country's last recommended date, and a few days before is safer. For 2026, the US Postal Service recommends sending [First-Class Mail by 17 December](https://www.usps.com/holiday/holiday-shipping-dates.htm) for delivery inside the lower 48 states by the 25th, and international mail much earlier. In the UK, the [Post Office lists](https://www.postoffice.co.uk/last-posting-dates) Royal Mail 2nd Class by Friday 18 December and 1st Class by Monday 21 December. Anywhere else, check your postal service's page.",
        },
        {
          type: "p",
          text: "Missed the date? A card that arrives on the 27th with \"Sorry this is late, I wanted to write it properly\" is still a card people keep.",
        },
        { type: "h2", text: "A Christmas card that opens on their phone" },
        {
          type: "p",
          text: "For the one person far away, or the one card that has more to say than the inside of a card holds, you can send it as a [digital gift](/gifts) instead: your words, your photos and a song, opening on their phone from a link, with nothing to post. With a [premium](/pricing) template you can set it to unlock at a time you choose in their time zone, such as 8:00 on the 25th. More ideas for the season are on the [Christmas](/occasions/christmas) page.",
        },
        {
          type: "template",
          slug: "frosted-window",
          note: "A window on Christmas Eve, frosted over. They wipe the frost away with a finger, and outside a snowman holds a little blackboard with your line on it, up to 36 characters: \"Merry Christmas, Ana\" fits. Then your letter, your photos and your song. Premium.",
        },
        {
          type: "template",
          slug: "fireside",
          note: "A cabin at dusk. They light the candle, the room turns gold and your letter unfolds from the blanket, with your photos hanging on wooden pegs and your song playing low. You can choose snow outside the window. For the long card. Premium.",
        },
        {
          type: "template",
          slug: "snow-globe",
          note: "The two of you inside a snow globe. They shake the phone to make it snow, and each time it settles one of your lines or a photo appears, then your letter opens. There's a button if their phone can't feel the shake. It needs at least one photo. Premium.",
        },
      ],
      faq: [
        {
          q: "What is a good thing to put on a Christmas card?",
          a: "Their name, a Christmas wish, one line about something from their year, and your name. \"Dear Ana, merry Christmas. Thank you for the plums from your tree in August. Love, Tom.\" The personal line is what makes a card feel written for them, and one is enough.",
        },
        {
          q: "What to write in a thoughtful card?",
          a: "Name one specific thing: something they did that you noticed, a day you spent together, or something you're looking forward to with them. Specific beats long. \"Thank you for walking the dog every day I was away in June\" says more than a paragraph of good wishes.",
        },
        {
          q: "How do you write merry Christmas in a unique or beautiful way?",
          a: "Keep the wish plain and put the beauty in one detail only you could write: a moment from this year, the name you call them, or the date you'll next see them. \"Merry Christmas, Ana. Save me the seat by the fire on the 25th\" is unique because it's yours, not because the wording is clever.",
        },
        {
          q: "What is a good Christmas line?",
          a: "A short one with a real detail in it. \"Merry Christmas. It was good to see you this year\" works for almost anyone, and \"Thank you for the lifts to the station every Monday this spring. Merry Christmas\" works for one person, which is better.",
        },
        {
          q: "How do you sign a Christmas card from a couple or a family?",
          a: "A couple can sign in either order, often with the person closer to the recipient first. A family can list the adults then the children, or sign as \"the Garcias\", with no apostrophe in the plural surname. Let children sign their own names if they can.",
        },
      ],
    },
    es: {
      title: "Dedicatorias de Navidad: qué escribir en cada tarjeta",
      description: "Dedicatorias de Navidad para familia, amigos, pareja y trabajo: cómo escribir una tarjeta en cuatro partes, cómo firmarla y cuándo enviarla por correo.",
      keyword: "dedicatorias de navidad",
      lead: "Una buena dedicatoria de Navidad tiene cuatro partes: su nombre, la felicitación, una frase sobre algo de su año y tu firma. Con tres o cuatro líneas se llena una tarjeta, y la frase personal es la que van a recordar. «Querida Ana, feliz Navidad. Gracias por las ciruelas de tu árbol en agosto. Un beso, Tomás.» Aquí tienes dedicatorias para cada persona de tu lista, cómo firmar en pareja o en familia y los últimos días para enviarla.",
      takeaways: [
        "La estructura: su nombre, la felicitación, una frase personal y tu firma. Tres o cuatro líneas llenan una tarjeta.",
        "Escribe primero la frase personal. Si no se te ocurre ninguna, una tarjeta corta y cariñosa también vale.",
        "En pareja, da igual quién firme primero. En familia, «la familia García» o todos los nombres.",
        "Por correo: hasta el 17 de diciembre dentro de Estados Unidos (primera clase) y el 18 en el Reino Unido (segunda clase).",
      ],
      body: [
        { type: "h2", text: "Cómo escribir una dedicatoria de Navidad: las cuatro partes" },
        {
          type: "p",
          text: "Una tarjeta tiene menos espacio que una carta y más peso que un mensaje. Casi todas las buenas tienen las mismas cuatro partes, en este orden:",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Su nombre.** «Querida Ana» para un familiar mayor o alguien a quien ves poco, «Ana» o «Hola, Ana» para una amiga. Una tarjeta que empieza con un nombre ya suena escrita para esa persona.",
            "**La felicitación.** «Feliz Navidad», «Felices fiestas» o «Feliz Navidad y próspero año nuevo». Elige una y no amontones tres.",
            "**Una frase personal.** Algo de su año, o de tu año con esa persona: el trabajo nuevo, la visita de junio, el perro. Es la parte que nadie más podría haber escrito.",
            "**La despedida y tu nombre.** «Un beso», «Con cariño», «Un abrazo» o «Un saludo», según la confianza (más abajo).",
          ],
        },
        {
          type: "p",
          text: "Un truco para una lista larga: escribe primero la frase personal de cada nombre, en un pósit o en el móvil, antes de abrir una sola tarjeta. Es la parte lenta. Cuando la tienes, cada tarjeta te lleva un minuto, y no acabas escribiendo «espero que estés bien» a cuarenta personas porque te quedaste sin ideas en la tarjeta doce.",
        },
        { type: "h2", text: "Cuánto escribir en una tarjeta de Navidad" },
        {
          type: "table",
          head: ["Para quién", "Cuánto", "La frase personal puede ser"],
          rows: [
            ["Tu pareja", "Toda la tarjeta por dentro", "Este año juntos y un plan para el próximo"],
            ["Tus padres o tus abuelos", "De cuatro a seis líneas", "Algo que hicieron y en lo que te fijaste"],
            ["Hermanos y primos", "Dos o tres líneas", "Una broma de familia, o cuándo os volveréis a ver"],
            ["Amigos cercanos", "De dos a cuatro líneas", "Lo que hicisteis juntos este año"],
            ["Compañeros y tu jefe", "Una o dos líneas", "Las gracias por un trabajo concreto"],
            ["Vecinos, profesores, el cartero", "Una o dos líneas", "Algo que hacen y que agradeces"],
            ["Alguien a quien solo felicitas por Navidad", "Dos líneas y tus novedades", "Una noticia de tu año"],
          ],
        },
        {
          type: "p",
          text: "Si no se te ocurre una frase personal para alguien, no la fuerces. «Feliz Navidad y lo mejor para el año nuevo» con tu nombre es una tarjeta cariñosa y completa. Una frase genérica está bien. Una falsamente concreta («Espero que los niños estén bien» a alguien sin hijos) no.",
        },
        { type: "h2", text: "Dedicatorias de Navidad para la familia" },
        {
          type: "p",
          text: "Las tarjetas de la familia se leen en la mesa de la cocina y se quedan en la estantería semanas, así que merecen una línea más. A tus padres, diles qué has notado en concreto, no un «gracias por todo»:",
        },
        {
          type: "quote",
          text: "Querido papá, feliz Navidad. Gracias por venir el fin de semana de la mudanza y pintarme el pasillo entero. Cada vez que entro en casa, es lo primero que veo. Te quiero, Laura.",
        },
        {
          type: "list",
          items: [
            "**A tus abuelos:** «Feliz Navidad, abuela. Este año hice tu relleno para unos amigos y les dije de quién era la receta. Un beso enorme, Samuel.»",
            "**A tus suegros:** «Feliz Navidad a los dos. Gracias por hacerme sentir en casa en julio. Nos vemos el 26. Un beso, Priya y Dani.»",
            "**A tu hermana o tu hermano:** «Feliz Navidad. Revancha al Monopoly el 26. Llevo semanas entrenando. Un abrazo, Jorge.»",
            "**A tu sobrino:** «Feliz Navidad, Leo. Tu regalo es el que suena. No lo agites antes del 25. Un beso, la tía Mel.»",
          ],
        },
        {
          type: "p",
          text: "Para tu madre, nuestra [carta de Navidad para tu mamá](/blog/christmas-letter-to-mom) va más allá de lo que cabe en una tarjeta, con tres ejemplos.",
        },
        { type: "h2", text: "Dedicatorias de Navidad para amigos" },
        {
          type: "p",
          text: "Con los amigos, nombra lo que hicisteis juntos este año. Cuanto peor salió, mejor queda:",
        },
        {
          type: "quote",
          text: "Feliz Navidad, Rut. Este año hicimos dos horas de cola bajo la lluvia para un grupo que salió tarde y tocó nueve canciones. La mejor noche de mi año. ¿Repetimos el verano que viene? Un beso, Marta.",
        },
        {
          type: "list",
          items: [
            "«Feliz Navidad. Gracias por cogerme el teléfono cada vez que te llamé a la salida de las entrevistas. Me dieron el trabajo. Las cañas las pago yo. Un beso, Mía.»",
            "«Feliz Navidad a mi acompañante favorito. ¿La misma mesa en la fiesta de Nochevieja? Un abrazo, Bruno.»",
            "«Feliz Navidad de parte de todos. Seguimos hablando de tu lasaña de este verano. Ven a hacerla otra vez. Un abrazo, la familia Okafor.»",
          ],
        },
        { type: "h2", text: "Dedicatorias de Navidad para tu pareja" },
        {
          type: "p",
          text: "La tarjeta de tu pareja es la única que debería ir llena. Di qué es esta Navidad en vuestra historia, la primera, la primera en la casa nueva, la primera con el bebé, y termina con algo que estés deseando hacer con esa persona.",
        },
        {
          type: "quote",
          text: "Mi amor, nuestra primera Navidad en el piso del horno que va a su aire. Prefiero quemar las patatas contigo que comerlas perfectas en cualquier otro sitio. Gracias por este año. El que viene: el viaje del que siempre hablamos. Feliz Navidad. Te quiero.",
        },
        {
          type: "p",
          text: "Si quieres decir más de lo que cabe en una tarjeta, nuestros [mensajes de Navidad para tu novio](/blog/christmas-message-for-boyfriend) y [mensajes de Navidad para tu novia](/blog/christmas-message-for-girlfriend) tienen otros más largos.",
        },
        { type: "h2", text: "Dedicatorias de Navidad para compañeros, vecinos y profesores" },
        {
          type: "p",
          text: "Para la gente a la que ves a menudo pero no conoces mucho, basta con una línea cálida y unas gracias concretas. Deja fuera las bromas que necesitan contexto y cualquier cosa que no querrías que se leyera en voz alta en la oficina:",
        },
        {
          type: "list",
          items: [
            "**A un compañero:** «Feliz Navidad, Carlos. Gracias por quedarte hasta tarde arreglando mis diapositivas antes de la reunión de marzo. Sigo usando tu plantilla.»",
            "**A tu jefa:** «Gracias por un año de buenos consejos, y por la tarde libre cuando se me estropeó el coche. Feliz Navidad a ti y a tu familia.»",
            "**A un vecino:** «Feliz Navidad de parte del tercero B. Gracias por recogernos todos los paquetes este año.»",
            "**A la profesora de tu hijo:** «Gracias por lo que va de curso. Maya nos habla de la planta de la clase todas las tardes. Feliz Navidad de parte de Maya y su familia.»",
            "**Al cartero o al repartidor:** «Gracias por cada entrega de este año, hiciera el tiempo que hiciera. Feliz Navidad.»",
            "**A un cliente:** «Gracias por trabajar con nosotros este año. Os deseamos un buen descanso y un feliz comienzo de año.»",
          ],
        },
        {
          type: "p",
          text: "Si no sabes si alguien celebra la Navidad, «Felices fiestas» es amable y sirve para todo el mundo, y a nadie le molesta recibirlo.",
        },
        { type: "h2", text: "Qué escribir en una tarjeta de Navidad cuando el año ha sido duro" },
        {
          type: "p",
          text: "A alguien que está de duelo, enfermo, recién separado o solo este año, no le pidas que esté alegre, y no llenes la tarjeta de «todo pasa por algo». Dile que lo sabes y ofrécele algo real:",
        },
        {
          type: "list",
          items: [
            "«Estas Navidades van a ser distintas sin tu madre. Pienso mucho en ti, y el 28 me paso por tu casa con un bizcocho. Con cariño, Clara.»",
            "«Sabemos que este año ha sido duro para todos vosotros. Os tenemos muy presentes esta Navidad, y no hace falta que contestéis. Un abrazo, Roberto y Susana.»",
            "«Sé que este año ha sido muy duro. Cuando empiece el año, el primer paseo y el primer café los pago yo. Un beso, Nadia.»",
          ],
        },
        {
          type: "tip",
          title: "Si quien ha tenido el año difícil eres tú",
          text: "No tienes que contar noticias alegres. «Ha sido un año raro por aquí, pero vamos saliendo. Pensamos mucho en vosotros» es sincero y basta. Nadie espera un resumen del año.",
        },
        { type: "h2", text: "Dedicatorias de Navidad cortas para una lista larga" },
        {
          type: "p",
          text: "Para las tarjetas en las que no sale una frase personal, estas son lo bastante cortas para escribirlas cuarenta veces sin que dejen de ser sinceras. Añade su nombre arriba y el tuyo abajo:",
        },
        {
          type: "list",
          items: [
            "«Feliz Navidad y lo mejor para el año nuevo.»",
            "«Te deseo unas Navidades tranquilas y un feliz año nuevo.»",
            "«Me acuerdo mucho de ti en estas fechas. A ver si nos vemos el año que viene.»",
            "«Un abrazo muy fuerte en Navidad y para el año que empieza.»",
            "«Feliz Navidad. Me alegró mucho verte este año.»",
            "**Religiosa:** «Que la paz del Niño Jesús llene tu casa esta Navidad.»",
          ],
        },
        {
          type: "p",
          text: "Para mensajes al móvil en lugar de tarjetas, y felicitaciones ordenadas por persona, mira nuestras [frases de Navidad](/blog/merry-christmas-wishes).",
        },
        { type: "h2", text: "Cómo firmar una tarjeta de Navidad" },
        {
          type: "p",
          text: "Elige la despedida según la confianza, no según lo navideña que suene:",
        },
        {
          type: "list",
          items: [
            "**Familia, pareja, amigos íntimos:** «Un beso», «Muchos besos», «Te quiero», «Con todo mi cariño».",
            "**Amigos y gente a la que aprecias:** «Un abrazo», «Con cariño», «Un abrazo fuerte».",
            "**Trabajo y gente a la que conoces poco:** «Un saludo», «Un cordial saludo», «Mis mejores deseos».",
          ],
        },
        {
          type: "p",
          text: "**En pareja**, da igual quién vaya primero. Algunos manuales de protocolo antiguos ponían primero a la mujer, pero hoy casi nadie se fija en el orden. Lo habitual es que vaya primero quien tiene más relación con la persona, o que quien escribe la tarjeta ponga su nombre en segundo lugar. **En familia**, pon los adultos y después los niños («Un beso, Priya, Dani, Ava y Teo») o firma como «la familia García» o «los García»: en español el apellido no cambia en plural. Deja que los niños firmen con su propia letra si saben, aunque salga torcida. Añadir al perro es opcional y siempre se agradece.",
        },
        { type: "h2", text: "Cuándo enviar las tarjetas de Navidad por correo" },
        {
          type: "p",
          text: "Escribe la tarjeta pronto. Envíala antes del último día que recomiende tu servicio postal, y mejor unos días antes. Para 2026, el servicio postal de Estados Unidos recomienda enviar el [correo de primera clase antes del 17 de diciembre](https://www.usps.com/holiday/holiday-shipping-dates.htm) para que llegue dentro de los 48 estados contiguos antes del 25, y el internacional mucho antes. En el Reino Unido, [Post Office indica](https://www.postoffice.co.uk/last-posting-dates) el viernes 18 de diciembre para la segunda clase de Royal Mail y el lunes 21 para la primera. En cualquier otro país, consulta la página de tu servicio postal.",
        },
        {
          type: "p",
          text: "¿Se te pasó la fecha? Una tarjeta que llega el 27 con un «Perdona el retraso, quería escribirla bien» sigue siendo una tarjeta que se guarda.",
        },
        { type: "h2", text: "Una tarjeta de Navidad que se abre en su móvil" },
        {
          type: "p",
          text: "Para la persona que está lejos, o para la tarjeta que tiene más que decir de lo que cabe dentro, puedes mandarla como [regalo digital](/gifts): tus palabras, tus fotos y una canción, que se abren en su móvil desde un enlace, sin nada que enviar por correo. Con una plantilla [premium](/pricing) puedes programarla para que se abra a la hora que elijas en su zona horaria, por ejemplo a las 8:00 del 25. Tienes más ideas para estas fechas en la página de [Navidad](/occasions/christmas).",
        },
        {
          type: "template",
          slug: "frosted-window",
          note: "Una ventana en Nochebuena, cubierta de escarcha. La limpian con el dedo y, fuera, un muñeco de nieve sujeta una pizarrita con tu frase, de hasta 36 caracteres: «Feliz Navidad, Ana» cabe. Después, tu carta, tus fotos y tu canción. Premium.",
        },
        {
          type: "template",
          slug: "fireside",
          note: "Una cabaña al anochecer. Encienden la vela, la habitación se vuelve dorada y tu carta se despliega de la manta, con tus fotos colgadas con pinzas de madera y tu canción sonando bajito. Puedes elegir que nieve tras la ventana. Para la tarjeta larga. Premium.",
        },
        {
          type: "template",
          slug: "snow-globe",
          note: "Vosotros dos dentro de una bola de nieve. Agitan el móvil para que nieve y, cada vez que la nieve se posa, aparece una de tus frases o una foto, y al final se abre tu carta. Si su móvil no detecta el movimiento, hay un botón. Necesita al menos una foto. Premium.",
        },
      ],
      faq: [
        {
          q: "¿Qué se pone en una tarjeta de Navidad?",
          a: "Su nombre, la felicitación, una frase sobre algo de su año y tu firma. «Querida Ana, feliz Navidad. Gracias por las ciruelas de tu árbol en agosto. Un beso, Tomás.» La frase personal es la que hace que la tarjeta parezca escrita para esa persona, y con una basta.",
        },
        {
          q: "¿Qué escribir en una tarjeta para que se note que la has pensado?",
          a: "Nombra una cosa concreta: algo que hizo y en lo que te fijaste, un día que pasasteis juntos o algo que estás deseando hacer con esa persona. Lo concreto gana a lo largo. «Gracias por sacar al perro todos los días que estuve fuera en junio» dice más que un párrafo de buenos deseos.",
        },
        {
          q: "¿Cómo felicitar la Navidad de forma bonita y original?",
          a: "Deja la felicitación sencilla y pon lo bonito en un detalle que solo tú podrías escribir: un momento de este año, el nombre con el que le llamas o la fecha en la que os volveréis a ver. «Feliz Navidad, Ana. Guárdame el sitio junto a la chimenea el 25» es original porque es vuestro, no porque la frase sea ingeniosa.",
        },
        {
          q: "¿Qué es una buena frase de Navidad para una tarjeta?",
          a: "Una corta y con un detalle real. «Feliz Navidad. Me alegró mucho verte este año» sirve para casi cualquiera, y «Gracias por llevarme a la estación todos los lunes de esta primavera. Feliz Navidad» sirve para una sola persona, que es mejor.",
        },
        {
          q: "¿Cómo se firma una tarjeta de Navidad en pareja o en familia?",
          a: "En pareja, en cualquier orden, a menudo primero quien tiene más relación con quien la recibe. En familia, los adultos y después los niños, o «la familia García» o «los García», sin cambiar el apellido. Si los niños saben escribir, que firmen ellos.",
        },
      ],
    },
  },
};
