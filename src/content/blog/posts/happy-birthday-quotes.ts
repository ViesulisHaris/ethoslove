import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "happy-birthday-quotes",
  published: "2026-12-11",
  occasion: "birthday",
  templates: ["birthday-cinema", "popup-card", "balloons"],
  content: {
    en: {
      title: "Happy birthday quotes, and who really said them",
      description: "Happy birthday quotes by mood: funny, wise, short enough for a caption, for a partner or a friend. Who really said each one, and a line of yours to add.",
      keyword: "happy birthday quotes",
      lead: "The best happy birthday quotes are short, fit the person and carry the right name. Three that work for almost anyone: \"Wrinkles should merely indicate where smiles have been\" (Mark Twain), \"There is no one alive who is you-er than you\" (Dr. Seuss) and \"Grow old along with me! The best is yet to be\" (Robert Browning). Below: funny, short and loving quotes, the famous ones with the wrong name on them, and how to add a line of your own.",
      takeaways: [
        "Pick the quote for the person, not the occasion: a joke for the friend who hates fuss, Browning for a partner.",
        "Three birthday quotes you'll see everywhere aren't by Lincoln, Twain or Disney, whatever the posters say.",
        "A quote opens the card. The line you add under it is the part they remember.",
        "Not sure who said it? Write \"as the saying goes\" instead of guessing a name.",
      ],
      body: [
        { type: "h2", text: "The best happy birthday quotes, with who said them" },
        {
          type: "p",
          text: "These are the birthday lines that hold up: each one is checked against the book or poem it came from, so the name under it is right. Between them they cover most people you'd write to, from a child to a grandparent, and each is short enough to copy into a card in under a minute.",
        },
        { type: "quote", text: "Today you are you! That is truer than true! There is no one alive who is you-er than you!", cite: "Dr. Seuss, Happy Birthday to You! (1959)" },
        { type: "quote", text: "Wrinkles should merely indicate where smiles have been.", cite: "Mark Twain, Following the Equator (1897)" },
        { type: "quote", text: "Grow old along with me! The best is yet to be.", cite: "Robert Browning, Rabbi Ben Ezra (1864)" },
        { type: "quote", text: "With mirth and laughter let old wrinkles come.", cite: "William Shakespeare, The Merchant of Venice" },
        { type: "quote", text: "There are three hundred and sixty-four days when you might get un-birthday presents ... And only one for birthday presents, you know. There's glory for you!", cite: "Humpty Dumpty, in Lewis Carroll's Through the Looking-Glass (1871)" },
        { type: "quote", text: "I don't know half of you half as well as I should like; and I like less than half of you half as well as you deserve.", cite: "Bilbo Baggins at his eleventy-first birthday party, in J.R.R. Tolkien's The Fellowship of the Ring (1954)" },
        {
          type: "p",
          text: "Twain's line is one of the mock maxims he put at the head of each chapter of *Following the Equator*, his travel book; the [University of Virginia's Mark Twain archive](https://twain.lib.virginia.edu/wilson/pwequat.html) lists it with the rest. Bilbo's is the one to read aloud at a party. It sounds like a compliment for a full second before anyone works it out.",
        },
        { type: "h2", text: "Famous birthday quotes with the wrong name on them" },
        {
          type: "p",
          text: "Three birthday quotes you'll see everywhere were never said by the people they're credited to. Lincoln didn't write \"it's not the years in your life that count\", Mark Twain didn't say age is mind over matter, and Walt Disney didn't call growing up optional. The lines are still good. Only the names are wrong.",
        },
        {
          type: "list",
          items: [
            "**\"It's not the years in your life that count. It's the life in your years.\"** Not Abraham Lincoln. [Quote Investigator](https://quoteinvestigator.com/2012/07/14/life-years-count/) found the earliest strong match in a 1947 newspaper advertisement for *The Second Forty Years*, a book on ageing by the physician Edward J. Stieglitz. Adlai Stevenson used it in speeches from 1952. Lincoln's name came decades later.",
            "**\"Age is mind over matter. If you don't mind, it doesn't matter.\"** Not Mark Twain, and probably not Satchel Paige either. The [earliest version Quote Investigator found](https://quoteinvestigator.com/2012/12/18/age-mind/) ran in newspapers in 1968, credited to an unnamed government researcher. Jack Benny used it as his only comment on his 80th birthday, in 1974.",
            "**\"Growing old is mandatory. Growing up is optional.\"** Not Walt Disney, who died in 1966. Quote Investigator's earliest find is a Texas newspaper column from January 1986, whose writer said they wished they'd been wise enough to come up with it.",
          ],
        },
        {
          type: "p",
          text: "If you love one of these, use it with an honest credit: \"as Jack Benny joked on his 80th birthday\", or simply \"as the saying goes\". Nobody minds an anonymous quote. The one guest who reads history books will mind Lincoln.",
        },
        { type: "h2", text: "Funny birthday quotes" },
        {
          type: "p",
          text: "Funny birthday quotes work best when they tease the age, never the person. The safe targets are candles, cake, memory and the number itself. Keep the joke to one line, then turn it warm in the next, so the card doesn't read like a roast they never agreed to.",
        },
        { type: "quote", text: "Age is strictly a case of mind over matter. If you don't mind, it doesn't matter.", cite: "Jack Benny, on his 80th birthday (1974)" },
        {
          type: "p",
          text: "The lines below have no famous author. They were written for this post, so borrow them freely, no credit needed:",
        },
        {
          type: "list",
          items: [
            "Another year older and still the least sensible person I know. Never change.",
            "I was going to put the right number of candles on your cake, but there are fire regulations.",
            "You're not old. You're vintage, and vintage costs more.",
            "Happy birthday to someone who remembers when phones had cords. Respectfully.",
            "Don't count the candles. Count the slices of cake.",
          ],
        },
        {
          type: "p",
          text: "For a friend you share years of jokes with, an inside reference beats any of these. Write the joke, then one plain sentence under it: \"Still the only person I'd help move a sofa up four floors.\"",
        },
        { type: "h2", text: "Short birthday quotes for a card or caption" },
        {
          type: "p",
          text: "A short birthday quote is under ten words, so it fits a caption, a text or the front of a card. The short ones that last are usually a fragment of something longer: half a line of a poem, the end of a children's book, the punchline of an old joke. Pair it with one photo and stop there.",
        },
        {
          type: "list",
          items: [
            "\"The best is yet to be.\" (Robert Browning)",
            "\"You-er than you.\" (Dr. Seuss)",
            "\"There's glory for you!\" (Lewis Carroll)",
            "\"Let old wrinkles come.\" (William Shakespeare)",
            "Another lap around the sun.",
            "Older, wiser, still trouble.",
            "HBD, legend.",
          ],
        },
        {
          type: "p",
          text: "And yes, \"HBD\" is the short form of happy birthday. It's fine in a group chat or under a story, and a little cold as the only thing in a card.",
        },
        { type: "h2", text: "Inspirational birthday quotes" },
        {
          type: "p",
          text: "An inspirational birthday quote looks forward: to the year ahead, not back at the number. It suits a friend starting something new, a parent after a hard year or anyone who'd roll their eyes at a joke today. The two below carry their real sources, including the 1947 wording of the line usually pinned on Lincoln.",
        },
        { type: "quote", text: "The important thing to you is not how many years in your life, but how much life in your years!", cite: "From a 1947 advertisement for Edward J. Stieglitz's book The Second Forty Years" },
        { type: "quote", text: "All we have to decide is what to do with the time that is given us.", cite: "Gandalf, in J.R.R. Tolkien's The Fellowship of the Ring (1954)" },
        {
          type: "p",
          text: "Browning's \"The best is yet to be\" belongs here too. Under any of them, name one thing you hope their year holds: \"May this be the year the book gets finished.\"",
        },
        { type: "h2", text: "Birthday quotes for someone you love" },
        {
          type: "p",
          text: "For a partner, the best birthday quote is about time together, because that's what a birthday counts. Browning's \"Grow old along with me\" isn't a love poem (an old rabbi says it, praising old age), but couples have borrowed it for generations, and it fits. Use it once, then say something only you know: the year you met, the first birthday you spent together, what has changed since.",
        },
        { type: "quote", text: "\"Grow old along with me! The best is yet to be.\" Twelve birthdays with you, and so far Browning has been right every year.", cite: "For a partner: Browning, then your line" },
        { type: "quote", text: "\"Wrinkles should merely indicate where smiles have been.\" Most of yours are from laughing at Dad's jokes. A few are from me. Sorry, and happy birthday.", cite: "For your mother: Twain, then your line" },
        { type: "quote", text: "\"I like less than half of you half as well as you deserve.\" Except you. You get exactly what you deserve, which is cake and my undivided attention all evening.", cite: "For a best friend: Bilbo, then your line" },
        { type: "quote", text: "\"There is no one alive who is you-er than you!\" Happy 7th birthday, Leo. Still the best dinosaur expert I know.", cite: "For a child: Dr. Seuss, then your line" },
        {
          type: "p",
          text: "For more lines written straight to a partner, see [how to make happy birthday, beautiful sound like you](/blog/happy-birthday-beautiful) and [what to write in your boyfriend's birthday card](/blog/what-to-write-in-boyfriends-birthday-card). If the birthday is for someone who has died, [happy heavenly birthday](/blog/happy-heavenly-birthday) has gentler words.",
        },
        { type: "h2", text: "Quotes for a 30th, 40th or 50th birthday" },
        {
          type: "p",
          text: "Milestone birthdays get the quotes about age itself, and the best known is \"life begins at forty\". It caught on through Walter B. Pitkin's 1932 self-help book *Life Begins at Forty*, the best-selling non-fiction book in the United States in 1933, as [Wikipedia's entry on the book](https://en.wikipedia.org/wiki/Life_Begins_at_Forty) notes from Publishers Weekly's lists.",
        },
        {
          type: "list",
          items: [
            "**18 or 21:** Dr. Seuss. Quoting a children's book to a new adult is the joke, and the line still holds.",
            "**30:** \"The best is yet to be.\" Cheerful about getting older without pretending it isn't happening.",
            "**40:** \"Life begins at forty.\" Then name what's starting: the new job, the move, the first marathon.",
            "**50:** \"With mirth and laughter let old wrinkles come.\" Shakespeare gave it to Gratiano, who'd rather laugh than worry, and it suits anyone who laughs a lot.",
            "**80 and up:** Jack Benny's mind-over-matter line, credited to him. It was his only comment on his own 80th.",
          ],
        },
        {
          type: "p",
          text: "If their age matches the date (30 on the 30th), it's their [golden birthday](/blog/golden-birthday), which has its own ideas built around the number.",
        },
        { type: "h2", text: "How to add your own line under a quote" },
        {
          type: "p",
          text: "A quote borrows someone else's words, so the card needs one line of yours to make it personal. The pattern is simple: the quote, then a sentence that ties it to this person and this year, then the wish. Ten words of yours under a famous line beat a whole page of famous lines.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Pick the quote for the person.** Twain for the one who laughs a lot, Browning for a partner, Bilbo for the friend who loves a party.",
            "**Point it at something real.** A trip you took, a habit of theirs, the year they've had.",
            "**End with the wish and their name.** \"Happy birthday, Sam\" is enough. No second quote.",
          ],
        },
        {
          type: "table",
          head: ["For", "Quote", "Then add"],
          rows: [
            ["A partner", "\"Grow old along with me! The best is yet to be.\" (Browning)", "How many birthdays you've had together, or where you spent the first"],
            ["Your mother or father", "\"Wrinkles should merely indicate where smiles have been.\" (Twain)", "What they laughed at most this year"],
            ["A best friend", "Bilbo's toast (Tolkien)", "The inside joke, then one sincere sentence"],
            ["A sister or brother", "A funny line from the list above", "A childhood memory only the two of you share"],
            ["A coworker or boss", "\"Wrinkles should merely indicate where smiles have been.\" (Twain)", "One thing they did for the team this year"],
            ["A child", "\"You-er than you.\" (Dr. Seuss)", "Their age and what they love right now"],
            ["Turning 40", "\"Life begins at forty.\" (Pitkin's book title)", "What's beginning for them this year"],
            ["Anyone, by text", "A short line from the list above", "A plan to see them"],
          ],
        },
        {
          type: "p",
          text: "Making the card itself? Our [birthday card ideas](/blog/birthday-card-ideas) cover the paper side, from ten-minute cards to a scratch-off one.",
        },
        {
          type: "tip",
          title: "The birthday song has a history too",
          text: "\"Happy Birthday to You\" takes its tune from \"Good Morning to All\", which the sisters Patty and Mildred Hill published in 1893 for kindergarten children. A US court ruled in 2015 that the company charging royalties on it held no valid copyright to the lyrics, and in 2016 the song was declared public domain, as [Wikipedia's history of the song](https://en.wikipedia.org/wiki/Happy_Birthday_to_You) sets out.",
        },
        { type: "h2", text: "Sending a birthday quote so it lands" },
        {
          type: "p",
          text: "A quote reads best where it can sit alone: the front of a card, the first line of a text at breakfast, the caption under one photo. Send it when their day starts where they are, not where you are. Our [midnight birthday surprise ideas](/blog/midnight-birthday-surprise-ideas) cover the timing if you want to be first.",
        },
        {
          type: "p",
          text: "A [digital gift](/gifts) can carry the quote too, with your photos and music, and open on their phone. On Ethos, each of these three puts a short line where it gets read, and a premium gift can be scheduled to open at a time you pick, in their time zone. Each has a free live demo, and more ideas for the day are on the [birthday page](/occasions/birthday).",
        },
        {
          type: "template",
          slug: "birthday-cinema",
          note: "Red curtains part on a marquee that takes up to 40 characters in lights, so \"You-er than you\" fits with room to spare. They blow into the phone to put out the candles, confetti fires, and your photos roll past on a film strip, each with a caption if you write one.",
        },
        {
          type: "template",
          slug: "popup-card",
          note: "A paper card that opens like a real one, with a cake rising out of the fold and their age on top. Start the handwritten letter inside the lid with your quote, and put a short line of up to 20 characters on the pennants.",
        },
        {
          type: "template",
          slug: "balloons",
          note: "They pop balloons one by one and each drops a photo of yours. A handwritten line of up to 30 characters sits on the wall under their age, and the biggest balloon holds your letter: the quote, then your line.",
        },
      ],
      faq: [
        {
          q: "How do you wish someone a happy birthday?",
          a: "Start with their name, say happy birthday, then add one specific thing: a memory, a habit of theirs, what you hope for their year. \"Happy birthday, Sam. Still the funniest person at every table I've sat at\" beats any quote on its own. Send it first thing on their day, and add a quote only if it sounds like you.",
        },
        {
          q: "What is a good quote to write in a birthday card?",
          a: "\"Wrinkles should merely indicate where smiles have been\" (Mark Twain) suits almost any adult, and \"Grow old along with me! The best is yet to be\" (Robert Browning) suits a partner. Write it at the top, then add one sentence of your own about this person and this year.",
        },
        {
          q: "What's short for happy birthday?",
          a: "\"HBD\" is the usual short form, fine in a text, a comment or a group chat, and \"happy bday\" sits halfway. In a card, write the words out: an abbreviation reads as rushed when it's the only thing on the page.",
        },
        {
          q: "How do you wish a Gen Z friend a happy birthday?",
          a: "Keep it short and personal: \"happy bday\" in lowercase, a photo of the two of you, an inside joke or a voice note. If you want a quote, pick one short line, like \"You-er than you\", and leave out anything that sounds like a greeting-card verse.",
        },
        {
          q: "What do you say for a 40th birthday?",
          a: "\"Life begins at forty\" is the classic, made famous by Walter B. Pitkin's 1932 book of that name. Follow it with what's beginning for them: \"Life begins at forty, and you've already started: new job, new city, same terrible jokes. Happy birthday.\"",
        },
        {
          q: "Did Abraham Lincoln say \"it's not the years in your life that count\"?",
          a: "No. There's no record of Lincoln saying it. Quote Investigator traced it to a 1947 advertisement for a book on ageing by the physician Edward J. Stieglitz, and Adlai Stevenson used it in speeches from 1952. Credit it as a saying, or leave the name off.",
        },
      ],
    },
    es: {
      title: "Frases de cumpleaños famosas y quién las dijo de verdad",
      description: "Frases de cumpleaños bonitas por estilo: graciosas, sabias, cortas para un pie de foto, para tu pareja o una amiga. Quién dijo cada una y qué añadir tú.",
      keyword: "frases de cumpleaños",
      lead: "Las mejores frases de cumpleaños son cortas, encajan con la persona y llevan el nombre correcto. Tres que sirven para casi todo el mundo: «Las arrugas solo deberían indicar dónde han estado las sonrisas» (Mark Twain), «No hay nadie vivo que sea más tú que tú» (Dr. Seuss) y «¡Envejece conmigo! Lo mejor está por llegar» (Robert Browning). Abajo: frases graciosas, cortas y de amor, las famosas que llevan un nombre equivocado y cómo añadir una línea tuya.",
      takeaways: [
        "Elige la frase por la persona, no por la ocasión: una broma para el amigo que odia el jaleo, Browning para tu pareja.",
        "Tres frases de cumpleaños que verás por todas partes no son de Lincoln, Twain ni Disney, digan lo que digan las tazas.",
        "La frase abre la tarjeta. La línea que añades debajo es la que recuerdan.",
        "¿No sabes quién la dijo? Escribe «como se suele decir» en vez de adivinar un nombre.",
      ],
      body: [
        { type: "h2", text: "Las mejores frases de cumpleaños, con quién las dijo" },
        {
          type: "p",
          text: "Estas son las frases de cumpleaños que aguantan la comprobación: cada una está contrastada con el libro o el poema del que sale, así que el nombre que lleva debajo es el bueno. Entre todas cubren a casi cualquiera a quien escribas, de un niño a una abuela, y caben en una tarjeta en menos de un minuto.",
        },
        { type: "quote", text: "¡Hoy eres tú! ¡Eso es más cierto que cierto! ¡No hay nadie vivo que sea más tú que tú!", cite: "Dr. Seuss, Happy Birthday to You! (1959)" },
        { type: "quote", text: "Las arrugas solo deberían indicar dónde han estado las sonrisas.", cite: "Mark Twain, Following the Equator (1897)" },
        { type: "quote", text: "¡Envejece conmigo! Lo mejor está por llegar.", cite: "Robert Browning, Rabbi Ben Ezra (1864)" },
        { type: "quote", text: "Que vengan las arrugas de la vejez con alegría y con risas.", cite: "William Shakespeare, El mercader de Venecia" },
        { type: "quote", text: "Hay trescientos sesenta y cuatro días en los que te pueden hacer regalos de no-cumpleaños... Y solo uno para regalos de cumpleaños. ¡Ahí tienes la gloria!", cite: "Humpty Dumpty, en A través del espejo, de Lewis Carroll (1871)" },
        { type: "quote", text: "No conozco a la mitad de vosotros la mitad de lo que quisiera, y quiero a menos de la mitad de vosotros la mitad de lo que merecéis.", cite: "Bilbo Bolsón en su fiesta del cumpleaños ciento once, en La Comunidad del Anillo, de J. R. R. Tolkien (1954)" },
        {
          type: "p",
          text: "La frase de Twain es una de las máximas de broma que puso al principio de cada capítulo de *Following the Equator*, su libro de viajes; el [archivo de Mark Twain de la Universidad de Virginia](https://twain.lib.virginia.edu/wilson/pwequat.html) la recoge con las demás. La de Bilbo es para leerla en voz alta en una fiesta. Suena a cumplido durante un segundo entero, hasta que alguien la entiende.",
        },
        { type: "h2", text: "Frases de cumpleaños famosas con el nombre equivocado" },
        {
          type: "p",
          text: "Tres frases de cumpleaños que verás por todas partes nunca las dijeron las personas a las que se atribuyen. Lincoln no escribió «lo que cuenta no son los años de tu vida», Mark Twain no dijo que la edad es cuestión de mente y Walt Disney no llamó opcional a madurar. Las frases siguen siendo buenas. Solo fallan los nombres.",
        },
        {
          type: "list",
          items: [
            "**«Lo que cuenta no son los años de tu vida, sino la vida de tus años».** No es de Abraham Lincoln. [Quote Investigator](https://quoteinvestigator.com/2012/07/14/life-years-count/) encontró la primera coincidencia clara en un anuncio de periódico de 1947 de *The Second Forty Years*, un libro sobre el envejecimiento del médico Edward J. Stieglitz. Adlai Stevenson la usó en discursos desde 1952. El nombre de Lincoln llegó décadas después.",
            "**«La edad es cuestión de mente sobre materia. Si a ti no te importa, no importa».** No es de Mark Twain, y probablemente tampoco de Satchel Paige. La [versión más antigua que encontró Quote Investigator](https://quoteinvestigator.com/2012/12/18/age-mind/) salió en periódicos en 1968, atribuida a un investigador del gobierno sin nombre. Jack Benny la usó como único comentario en su 80 cumpleaños, en 1974.",
            "**«Envejecer es obligatorio; madurar es opcional».** No es de Walt Disney, que murió en 1966. Lo más antiguo que encontró Quote Investigator es una columna de un periódico de Texas de enero de 1986, cuyo autor decía que ojalá se le hubiera ocurrido a él.",
          ],
        },
        {
          type: "p",
          text: "Si te encanta alguna, úsala con un crédito honesto: «como bromeaba Jack Benny en su 80 cumpleaños», o simplemente «como se suele decir». A nadie le molesta una frase anónima. Al invitado que lee libros de historia sí le molestará Lincoln.",
        },
        { type: "h2", text: "Frases de cumpleaños graciosas" },
        {
          type: "p",
          text: "Las frases de cumpleaños graciosas funcionan mejor cuando se ríen de la edad, nunca de la persona. Los blancos seguros son las velas, la tarta, la memoria y el propio número. Deja la broma en una línea y pon la siguiente en serio, para que la tarjeta no parezca un chiste a su costa que nadie ha pedido.",
        },
        { type: "quote", text: "La edad es estrictamente una cuestión de mente sobre materia. Si a ti no te importa, no importa.", cite: "Jack Benny, en su 80 cumpleaños (1974)" },
        {
          type: "p",
          text: "Las frases de abajo no tienen autor famoso. Están escritas para este artículo, así que cógelas sin pedir permiso ni dar crédito:",
        },
        {
          type: "list",
          items: [
            "Un año más y sigues siendo la persona menos sensata que conozco. No cambies nunca.",
            "Iba a poner en tu tarta todas las velas que tocan, pero hay normas contra incendios.",
            "No eres mayor. Eres vintage, y lo vintage es más caro.",
            "Feliz cumpleaños a alguien que se acuerda de cuando los teléfonos tenían cable. Con todo el respeto.",
            "No cuentes las velas. Cuenta los trozos de tarta.",
          ],
        },
        {
          type: "p",
          text: "Para una amiga con la que compartes años de bromas, una referencia interna gana a cualquiera de estas. Escribe la broma y debajo una frase sencilla: «Sigues siendo la única persona por la que subiría un sofá hasta un cuarto piso».",
        },
        { type: "h2", text: "Frases de cumpleaños cortas para una tarjeta o un pie de foto" },
        {
          type: "p",
          text: "Una frase de cumpleaños corta tiene menos de diez palabras, así que cabe en un pie de foto, en un mensaje o en la portada de una tarjeta. Las cortas que perduran suelen ser un trozo de algo más largo: medio verso, el final de un cuento infantil, el remate de un chiste viejo. Júntala con una sola foto y para ahí.",
        },
        {
          type: "list",
          items: [
            "«Lo mejor está por llegar». (Robert Browning)",
            "«Más tú que tú». (Dr. Seuss)",
            "«¡Ahí tienes la gloria!». (Lewis Carroll)",
            "«Que vengan las arrugas». (William Shakespeare)",
            "Otra vuelta al sol.",
            "Más mayor, más sabia, igual de liante.",
            "Feliz cumple, crack.",
          ],
        },
        {
          type: "p",
          text: "Y sí, «feliz cumple» es la forma corta de siempre, y en inglés verás «HBD» (happy birthday). Las dos valen en un grupo de WhatsApp o debajo de una historia, y quedan un poco frías como lo único escrito en una tarjeta.",
        },
        { type: "h2", text: "Frases de cumpleaños bonitas e inspiradoras" },
        {
          type: "p",
          text: "Una frase de cumpleaños inspiradora mira hacia delante: al año que empieza, no al número. Le va a una amiga que empieza algo nuevo, a tu padre después de un año difícil o a quien hoy pondría los ojos en blanco ante una broma. Las dos de abajo llevan su fuente real, incluida la versión de 1947 de la frase que suelen atribuir a Lincoln.",
        },
        { type: "quote", text: "Lo importante para ti no es cuántos años hay en tu vida, sino cuánta vida hay en tus años.", cite: "De un anuncio de 1947 del libro The Second Forty Years, de Edward J. Stieglitz" },
        { type: "quote", text: "Todo lo que tenemos que decidir es qué hacer con el tiempo que se nos ha dado.", cite: "Gandalf, en La Comunidad del Anillo, de J. R. R. Tolkien (1954)" },
        {
          type: "p",
          text: "El «Lo mejor está por llegar» de Browning también va aquí. Debajo de cualquiera, di una cosa que esperas que traiga su año: «Que este sea el año en que terminas el libro».",
        },
        { type: "h2", text: "Frases de cumpleaños para alguien a quien quieres" },
        {
          type: "p",
          text: "Para tu pareja, la mejor frase de cumpleaños habla del tiempo juntos, porque eso es lo que cuenta un cumpleaños. El «Envejece conmigo» de Browning no es un poema de amor (lo dice un viejo rabino que defiende la vejez), pero las parejas lo llevan generaciones tomándolo prestado, y encaja. Úsalo una vez y luego di algo que solo sepas tú: el año en que os conocisteis, el primer cumpleaños juntos, lo que ha cambiado desde entonces.",
        },
        { type: "quote", text: "«¡Envejece conmigo! Lo mejor está por llegar». Doce cumpleaños contigo, y de momento Browning ha acertado todos los años.", cite: "Para tu pareja: Browning y luego tu línea" },
        { type: "quote", text: "«Las arrugas solo deberían indicar dónde han estado las sonrisas». Casi todas las tuyas son de reírte de los chistes de papá. Algunas son mías. Perdón, y feliz cumpleaños.", cite: "Para tu madre: Twain y luego tu línea" },
        { type: "quote", text: "«Quiero a menos de la mitad de vosotros la mitad de lo que merecéis». Menos a ti. A ti te toca lo que mereces, que es tarta y toda mi atención la noche entera.", cite: "Para tu mejor amiga: Bilbo y luego tu línea" },
        { type: "quote", text: "«No hay nadie vivo que sea más tú que tú». Feliz séptimo cumpleaños, Leo. Sigues siendo el mayor experto en dinosaurios que conozco.", cite: "Para un niño: Dr. Seuss y luego tu línea" },
        {
          type: "p",
          text: "Para más frases dirigidas a tu pareja, mira [cómo hacer que feliz cumpleaños, guapa suene a ti](/blog/happy-birthday-beautiful) y [qué escribir en la tarjeta de cumpleaños de tu novio](/blog/what-to-write-in-boyfriends-birthday-card). Si el cumpleaños es de alguien que ya no está, [feliz cumpleaños hasta el cielo](/blog/happy-heavenly-birthday) tiene palabras más suaves.",
        },
        { type: "h2", text: "Frases para cumplir 30, 40 o 50 años" },
        {
          type: "p",
          text: "Los cumpleaños redondos piden frases sobre la propia edad, y la más conocida es «la vida empieza a los cuarenta». Se popularizó con *Life Begins at Forty*, el libro de autoayuda de Walter B. Pitkin de 1932, el libro de no ficción más vendido en Estados Unidos en 1933, como recoge [la entrada de Wikipedia sobre el libro](https://en.wikipedia.org/wiki/Life_Begins_at_Forty) a partir de las listas de Publishers Weekly.",
        },
        {
          type: "list",
          items: [
            "**18 o 21:** Dr. Seuss. Citar un cuento infantil a alguien recién adulto es la gracia, y la frase sigue funcionando.",
            "**30:** «Lo mejor está por llegar». Alegre con hacerse mayor sin fingir que no está pasando.",
            "**40:** «La vida empieza a los cuarenta». Y luego di qué empieza: el trabajo nuevo, la mudanza, el primer maratón.",
            "**50:** «Que vengan las arrugas de la vejez con alegría y con risas». Shakespeare se la dio a Graciano, que prefiere reír a preocuparse, y le va a cualquiera que se ríe mucho.",
            "**80 o más:** la frase de Jack Benny sobre la mente y la materia, con su nombre. Fue su único comentario en su propio 80 cumpleaños.",
          ],
        },
        {
          type: "p",
          text: "Si su edad coincide con el día (30 años el día 30), es su [cumpleaños dorado](/blog/golden-birthday), que tiene sus propias ideas alrededor del número.",
        },
        { type: "h2", text: "Cómo añadir tu propia línea debajo de una frase" },
        {
          type: "p",
          text: "Una frase célebre son palabras prestadas, así que la tarjeta necesita una línea tuya para ser personal. El patrón es sencillo: la frase, luego una línea que la una a esta persona y a este año, y después la felicitación. Diez palabras tuyas debajo de una frase famosa ganan a una página entera de frases famosas.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Elige la frase por la persona.** Twain para quien se ríe mucho, Browning para tu pareja, Bilbo para la amiga a la que le encantan las fiestas.",
            "**Llévala a algo real.** Un viaje que hicisteis, una costumbre suya, el año que ha tenido.",
            "**Termina con la felicitación y su nombre.** «Feliz cumpleaños, Sam» basta. Sin segunda frase.",
          ],
        },
        {
          type: "table",
          head: ["Para", "Frase", "Y luego añade"],
          rows: [
            ["Tu pareja", "«¡Envejece conmigo! Lo mejor está por llegar». (Browning)", "Cuántos cumpleaños lleváis juntos, o dónde pasasteis el primero"],
            ["Tu madre o tu padre", "«Las arrugas solo deberían indicar dónde han estado las sonrisas». (Twain)", "De qué se ha reído más este año"],
            ["Tu mejor amiga", "El brindis de Bilbo (Tolkien)", "La broma interna y luego una frase sincera"],
            ["Tu hermana o tu hermano", "Una frase graciosa de la lista de arriba", "Un recuerdo de infancia que solo compartís vosotros"],
            ["Un compañero de trabajo o tu jefa", "«Las arrugas solo deberían indicar dónde han estado las sonrisas». (Twain)", "Algo que hizo por el equipo este año"],
            ["Un niño", "«Más tú que tú». (Dr. Seuss)", "Su edad y lo que más le gusta ahora mismo"],
            ["Quien cumple 40", "«La vida empieza a los cuarenta». (título del libro de Pitkin)", "Qué empieza para esa persona este año"],
            ["Cualquiera, por mensaje", "Una frase corta de la lista de arriba", "Un plan para veros"],
          ],
        },
        {
          type: "p",
          text: "¿Vas a hacer la tarjeta tú? Nuestras [ideas para tarjetas de cumpleaños](/blog/birthday-card-ideas) cubren la parte de papel, desde tarjetas de diez minutos hasta una de rasca y gana.",
        },
        {
          type: "tip",
          title: "La canción de cumpleaños también tiene su historia",
          text: "«Happy Birthday to You», la canción en inglés de la que viene nuestro «Cumpleaños feliz», toma la melodía de «Good Morning to All», que las hermanas Patty y Mildred Hill publicaron en 1893 para niños de infantil. En 2015 un tribunal de Estados Unidos dictaminó que la empresa que cobraba derechos por ella no tenía un copyright válido sobre la letra, y en 2016 la canción se declaró de dominio público, como explica [la historia de la canción en Wikipedia](https://en.wikipedia.org/wiki/Happy_Birthday_to_You).",
        },
        { type: "h2", text: "Cómo enviar una frase de cumpleaños para que llegue" },
        {
          type: "p",
          text: "Una frase se lee mejor donde puede estar sola: la portada de una tarjeta, la primera línea de un mensaje a la hora del desayuno, el pie de una sola foto. Envíala cuando empiece su día donde vive, no donde estás tú. Nuestras [ideas de sorpresa de cumpleaños a medianoche](/blog/midnight-birthday-surprise-ideas) cubren el momento si quieres ser la primera persona en felicitarle.",
        },
        {
          type: "p",
          text: "Un [regalo digital](/gifts) también puede llevar la frase, con tus fotos y música, y abrirse en su móvil. En Ethos, cada una de estas tres pone una línea corta donde se lee, y un regalo premium se puede programar para que se abra a la hora que elijas, en su zona horaria. Todas tienen una demo gratis, y tienes más ideas para ese día en la [página de cumpleaños](/occasions/birthday).",
        },
        {
          type: "template",
          slug: "birthday-cinema",
          note: "Un telón rojo se abre sobre una marquesina que admite hasta 40 caracteres en luces, así que «Más tú que tú» cabe de sobra. Soplan al móvil para apagar las velas, salta el confeti y tus fotos pasan en una tira de película, cada una con su pie si se lo escribes.",
        },
        {
          type: "template",
          slug: "popup-card",
          note: "Una tarjeta de papel que se abre como una de verdad, con una tarta que se levanta del pliegue y su edad encima. Empieza con tu frase la carta escrita a mano dentro de la tapa, y pon en los banderines una línea corta de hasta 20 caracteres.",
        },
        {
          type: "template",
          slug: "balloons",
          note: "Explotan los globos uno a uno y cada uno deja caer una foto tuya. En la pared, bajo su edad, va una línea a mano de hasta 30 caracteres, y el globo más grande sostiene tu carta: la frase y luego tu línea.",
        },
      ],
      faq: [
        {
          q: "¿Cómo se felicita a alguien por su cumpleaños?",
          a: "Empieza por su nombre, di feliz cumpleaños y añade algo concreto: un recuerdo, una manía suya, lo que le deseas para este año. «Feliz cumpleaños, Sam. Sigues siendo la persona más graciosa de cualquier mesa» gana a cualquier cita suelta. Mándalo a primera hora de su día, y añade una frase célebre solo si suena a ti.",
        },
        {
          q: "¿Qué frase bonita escribir en una tarjeta de cumpleaños?",
          a: "«Las arrugas solo deberían indicar dónde han estado las sonrisas» (Mark Twain) le va a casi cualquier adulto, y «¡Envejece conmigo! Lo mejor está por llegar» (Robert Browning), a tu pareja. Escríbela arriba y añade una frase tuya sobre esa persona y este año.",
        },
        {
          q: "¿Cómo se abrevia feliz cumpleaños?",
          a: "Lo más habitual es «feliz cumple», y en inglés verás «HBD» (happy birthday). Las dos valen en un mensaje, un comentario o un grupo. En una tarjeta, escríbelo entero: una abreviatura parece hecha con prisa cuando es lo único que hay en la página.",
        },
        {
          q: "¿Cómo felicitar el cumpleaños a un amigo de la generación Z?",
          a: "Hazlo corto y personal: un «feliz cumple» en minúsculas, una foto de los dos, una broma interna o un audio. Si quieres una frase célebre, elige una línea corta, como «Más tú que tú», y deja fuera todo lo que suene a verso de tarjeta de tienda.",
        },
        {
          q: "¿Qué decir a alguien que cumple 40 años?",
          a: "«La vida empieza a los cuarenta» es la clásica, popularizada por el libro de Walter B. Pitkin de 1932 con ese título. Síguela con lo que empieza para esa persona: «La vida empieza a los cuarenta, y tú ya has arrancado: trabajo nuevo, ciudad nueva, los mismos chistes malos. Feliz cumpleaños».",
        },
        {
          q: "¿Dijo Abraham Lincoln «lo que cuenta no son los años de tu vida»?",
          a: "No. No hay constancia de que Lincoln lo dijera. Quote Investigator lo rastreó hasta un anuncio de 1947 de un libro sobre el envejecimiento del médico Edward J. Stieglitz, y Adlai Stevenson lo usó en discursos desde 1952. Cítalo como un dicho anónimo o deja el nombre fuera.",
        },
      ],
    },
  },
};
