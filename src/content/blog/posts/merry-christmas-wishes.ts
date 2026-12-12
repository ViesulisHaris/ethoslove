import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "merry-christmas-wishes",
  published: "2026-12-04",
  updated: "2026-12-12",
  occasion: "christmas",
  templates: ["frosted-window", "snow-globe", "nice-list"],
  content: {
    en: {
      title: "Merry Christmas wishes for everyone on your list",
      description: "Merry Christmas wishes for your partner, parents, family, friends, coworkers and anyone far away: short texts, card lines, and how to make each one yours.",
      keyword: "merry christmas wishes",
      lead: "A good merry Christmas wish fits in two lines: their name, one thing from this year that only you would mention, and what you hope their day holds. \"Merry Christmas, Sam. Thank you for the soup in March. Sleep late on the 25th.\" Below are wishes for your partner, family, friends, coworkers and anyone far away, short ones to text and longer ones for a card, each easy to make yours.",
      takeaways: [
        "Name one thing from this year. It turns a forwarded wish into a personal one.",
        "One line for a text, three or four for a card, a paragraph for the person closest to you.",
        "Americans mostly say \"merry Christmas\", Britons more often \"happy Christmas\". Both are right.",
        "Text on the evening of the 24th or the morning of the 25th, before the day fills up.",
      ],
      body: [
        { type: "h2", text: "How to write a merry Christmas wish that sounds like you" },
        {
          type: "p",
          text: "A merry Christmas wish sounds like you when it could only have gone to one person. It needs three things: their name, one detail from this year that only you would mention, and a wish that fits their life. Lines that could go to anyone read like a forward. The detail in the middle does the work.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Their name, or what you call them.** \"Merry Christmas\" on its own is a broadcast. \"Merry Christmas, Dad\" is a message.",
            "**One detail from this year.** The ride to the airport, the bad film you watched twice, the plant they kept alive while you were away. One is enough. Two starts to sound like a review of the year.",
            "**A wish that fits them.** Not \"joy and peace\" for everyone: a long sleep for the friend with a newborn, a quiet evening for the one who hosts, snow for the one who has never seen it.",
          ],
        },
        { type: "p", text: "Then match the length to where they'll read it:" },
        {
          type: "table",
          head: ["Who", "Where", "How long", "What to add"],
          rows: [
            ["Your partner", "A card, a letter, or a gift that opens on their phone", "A paragraph or more", "A memory from this year and a plan for next"],
            ["Your mother or father", "A card, then a call", "Three or four lines", "Something they did that you noticed"],
            ["Brothers, sisters, cousins", "The family chat, then a private message", "One or two lines", "An old joke only the family gets"],
            ["Friends", "A text or a voice note", "One or two lines", "The thing you did together this year"],
            ["Coworkers", "A card or the team chat", "One line", "Thanks for one piece of work, by name"],
            ["Someone far away", "A message timed to their morning", "Two to four lines", "When you'll next see them"],
          ],
        },
        { type: "h2", text: "Short merry Christmas wishes to text" },
        {
          type: "p",
          text: "A short merry Christmas text is one or two lines: \"merry Christmas\", their name, and one small thing that is theirs, such as a joke, a thank-you or a plan for the 26th. Short is right on the 25th, when everyone's phone is full. These work as they are, and better with one word changed to something of yours.",
        },
        {
          type: "list",
          items: [
            "\"Merry Christmas. Thank you for being the easiest part of this year.\"",
            "\"Merry Christmas from my sofa to yours. Eat the last chocolate. I won't tell.\"",
            "\"Thinking of you this morning. Merry Christmas, and save me some leftovers.\"",
            "\"It doesn't feel like Christmas until I've wished you one. Merry Christmas.\"",
            "\"Wishing you a slow morning, a warm kitchen and nobody asking you to fix the Wi-Fi.\"",
            "\"Merry Christmas. You made this year better, and I'm not only saying that because it's Christmas.\"",
            "\"Merry Christmas. Same paper hats next year?\"",
            "\"Merry Christmas, Sam. I hope it's a slow, happy day.\"",
            "\"Merry Christmas. Have a lovely day, and talk soon.\"",
          ],
        },
        { type: "h2", text: "Merry Christmas wishes for everyone at once" },
        {
          type: "p",
          text: "When one message has to reach everyone (the family chat, a card for a whole household), keep it warm and general, and name the group instead of one person. Mention something you all share, like the table, the walk or the quiz that never ends. In a busy chat, two lines get read and a paragraph gets scrolled past.",
        },
        {
          type: "list",
          items: [
            "\"Merry Christmas, everyone. Thank you for a year of answering the group chat at all hours.\"",
            "\"Merry Christmas to you and everyone at your table. Eat well, and call us when the table's cleared.\"",
            "\"Merry Christmas from all of us to all of you. Same walk on the 26th?\"",
          ],
        },
        { type: "h2", text: "Christmas wishes for your boyfriend, girlfriend or partner" },
        {
          type: "p",
          text: "A Christmas wish for your boyfriend, girlfriend or partner can be longer than the rest: a small letter rather than a line. Say what this Christmas is in your story: the first one, the one after the move, the first you finally spend in the same place.",
        },
        {
          type: "quote",
          text: "Merry Christmas, love. Last year we spent it on two video calls with two different families. This year I get to watch you burn the potatoes in person. That's my present, and I'm keeping it.",
        },
        {
          type: "quote",
          text: "Our first Christmas. I bought your scarf before we'd even said I love you, and hid it for two months. Merry Christmas. I'm so glad it's you.",
        },
        {
          type: "p",
          text: "More lines for him are in our [Christmas messages for your boyfriend](/blog/christmas-message-for-boyfriend), sorted by the hour he'll read them, and for her in our [Christmas messages for your girlfriend](/blog/christmas-message-for-girlfriend). Seven weeks on comes Valentine's Day, and our [Valentine's Day wishes follow the same one-detail rule](/blog/valentines-day-wishes), with lines for your partner and everyone else you love.",
        },
        { type: "h2", text: "Christmas wishes for your mother and father" },
        {
          type: "p",
          text: "The best Christmas wish for your mother or father names one thing they did this year that you noticed. Parents hear \"thanks for everything\" every year. What they rarely hear is the detail: the long drive, the shelves, the call that came exactly when you needed it. Write three or four lines in a card, then call.",
        },
        {
          type: "quote",
          text: "Merry Christmas. I noticed you drove four hours in October just to put up my shelves. I still can't put up shelves. Thank you, for that and for every Christmas.",
        },
        {
          type: "list",
          items: [
            "\"Merry Christmas, Dad. Every time I check the oil before a long drive, that's you. Thank you.\"",
            "\"Merry Christmas to the two people who still leave one present for me 'from Santa'. I'm 34. Please never stop.\"",
            "\"I'll call at ten, before the kitchen gets busy. Merry Christmas, and thank you for this year.\"",
          ],
        },
        {
          type: "p",
          text: "For a whole letter, our [Christmas letter to your mother](/blog/christmas-letter-to-mom) has three examples and a table of what to thank her for.",
        },
        { type: "h2", text: "Christmas wishes for a sister, brother, niece or nephew" },
        {
          type: "p",
          text: "For a sister, brother, niece or nephew, keep the wish short and make it something only your family would get: an old joke, a rematch that's overdue, the bunk bed you shared. Post it in the family chat, then send them a line in private, so it isn't lost under the cousins' photos.",
        },
        {
          type: "list",
          items: [
            "**To your sister:** \"Merry Christmas. You're still the only person I'd share a bunk bed with. Barely.\"",
            "**To your brother:** \"Merry Christmas. The board game rematch is on the 26th, and I've been training.\"",
            "**To a little niece or nephew:** \"Merry Christmas! I hope Santa read your list properly and brought the loud one.\"",
            "**To a teenage niece or nephew:** \"Merry Christmas. Your present is in the envelope. Spend it on something your parents would hate. Within reason.\"",
            "**To a grown niece or nephew:** \"Merry Christmas. I still remember the year you were the sheep in the nativity play. You've come a long way.\"",
            "**To your grandparents:** \"Merry Christmas. Nobody has ever beaten your roast potatoes, and nobody will.\"",
          ],
        },
        {
          type: "tip",
          title: "For a child, write what they can read",
          text: "A young child reads a single line in capital letters, or hears it read aloud. Older children like being written to as if they were a little older than they are: one joke, one thing you're proud of, and the name they call you.",
        },
        { type: "h2", text: "Christmas wishes for friends" },
        {
          type: "p",
          text: "A Christmas wish for a friend works best when it names something you did together this year, and with friends the detail can be funny. The worse it went, the better the wish: the wardrobe you built with three screws left over, the cake that collapsed. One or two lines in a text or a voice note is plenty.",
        },
        {
          type: "quote",
          text: "Merry Christmas. This year we got lost on a hike for three hours and called it \"the scenic route\". Next year, a map. Love you.",
        },
        {
          type: "list",
          items: [
            "\"Merry Christmas to my emergency contact, my plus-one and my second opinion on everything.\"",
            "\"Merry Christmas. Thanks for answering every 'are you awake?' text this year. You were always awake.\"",
            "\"Merry Christmas to my best friend. Same tradition as always: your present arrives late, mine arrives wrong.\"",
          ],
        },
        { type: "h2", text: "Funny Christmas wishes" },
        {
          type: "p",
          text: "A funny Christmas wish works when the person would laugh at the same joke across a table. Aim it at something you both know, like the tree that falls over every year or who really did the dishes, never at them. Keep it to one line, and save the jokes for people who send them back.",
        },
        {
          type: "list",
          items: [
            "\"Merry Christmas. I thought about your present for so long that I forgot to buy it. It's the thought that counts.\"",
            "\"Merry Christmas. May your tree stay upright and your oven timer work the first time.\"",
            "\"Merry Christmas. I'd say I made the nice list, but we both know who did the dishes this year.\"",
            "\"Merry Christmas to the only person who has seen me cry at a supermarket ad. We don't talk about it.\"",
          ],
        },
        { type: "h2", text: "Christmas wishes for coworkers and your boss" },
        {
          type: "p",
          text: "For coworkers and your boss, warm and short beats clever. Thank one person for one piece of work, by name, wish them a proper break, and leave out anything you wouldn't say in front of the whole team. One line in a card or the team chat, sent on the last working day, is right.",
        },
        {
          type: "list",
          items: [
            "\"Merry Christmas, Jo. Thank you for covering launch week while I was ill. I owe you more than a card.\"",
            "\"Thank you for a good year, and for answering questions at 6 p.m. on Fridays. Merry Christmas and a quiet break.\"",
            "**To your boss:** \"Thank you for trusting me with the spring project. Wishing you and your family a merry Christmas.\"",
            "**To the whole team:** \"Merry Christmas, everyone. Switch off, sleep in, and see you in January.\"",
          ],
        },
        {
          type: "p",
          text: "If you're not sure everyone on the team celebrates Christmas, \"Happy holidays, and a good rest\" is kind and true for all of them.",
        },
        { type: "h2", text: "Christmas wishes for someone far away" },
        {
          type: "p",
          text: "For someone far away, time your Christmas message to their morning, not yours, and end it with the next date you'll see them. The date is the warmest part. Two to four lines is enough: what you're doing without them, one thing you miss, and when the wait ends.",
        },
        {
          type: "quote",
          text: "It's 7 in the morning where you are, so this is the first thing you'll read. Merry Christmas. I've put your photo on the table so you can see the mess we're making. Lisbon, 14 March. I've already booked.",
        },
        {
          type: "p",
          text: "For a partner far away, our [long-distance Christmas gift ideas](/blog/long-distance-christmas-gift-ideas) have more ways to be there on the day.",
        },
        { type: "h2", text: "Christmas wishes for someone having a hard Christmas" },
        {
          type: "p",
          text: "For someone grieving, ill or alone this Christmas, don't ask them to be merry. Name what's hard in plain words, tell them they don't need to reply, and offer something real with a date on it: a call on the 27th, a visit on Saturday, lunch in January. Here, kind means specific, not cheerful.",
        },
        {
          type: "list",
          items: [
            "\"Thinking of you this Christmas. I know it's the first one without your dad. I'll call on the 27th, when everyone else has gone quiet.\"",
            "\"No need to reply. I just wanted you to know I'm thinking of you today.\"",
            "\"I hope today is gentle with you. Lunch in January, my treat, whenever you're ready.\"",
            "\"Christmas in hospital is nobody's plan. I'm bringing a bad film and good chocolate on Saturday.\"",
          ],
        },
        { type: "h2", text: "Religious Christmas wishes and Christmas sayings" },
        {
          type: "p",
          text: "A religious Christmas wish suits someone who keeps Christmas as a feast of faith. A line from the nativity story in Luke's Gospel, or Tiny Tim's \"God bless us, every one\", fits naturally. These are the lines people quote most, the first two in the King James wording.",
        },
        {
          type: "list",
          items: [
            "\"For unto you is born this day in the city of David a Saviour, which is Christ the Lord.\" (Luke 2:11)",
            "\"Glory to God in the highest, and on earth peace, good will toward men.\" (Luke 2:14)",
            "\"God bless us, every one.\" (Tiny Tim, in Charles Dickens's *A Christmas Carol*, 1843)",
            "\"May the peace of Christmas stay with you all year. Merry Christmas, and God bless.\"",
          ],
        },
        {
          type: "p",
          text: "Add one line of your own after the verse, so it reads as a wish from you and not a card printed for everyone.",
        },
        { type: "h2", text: "Merry Christmas or happy Christmas?" },
        {
          type: "p",
          text: "Both are correct, and both are heard on both sides of the Atlantic. [Grammarphobia](https://www.grammarphobia.com/blog/2018/01/merry-happy-christmas.html) searched two large collections of American and British English and found \"merry Christmas\" far more common in the US, and \"happy Christmas\" somewhat more common in the UK.",
        },
        {
          type: "p",
          text: "\"Merry\" is the older of the two: the Oxford English Dictionary's earliest example is a 1534 letter from John Fisher, Bishop of Rochester, and its first \"happy Christmas\" dates from 1707. In Britain, King George V wished his listeners \"a happy Christmas\" in the first royal Christmas broadcast, in 1932, and Queen Elizabeth II kept the phrase in hers.",
        },
        {
          type: "p",
          text: "So write the one the person reading it would say. To a British friend, \"happy Christmas\" sounds like home.",
        },
        { type: "h2", text: "When to send your Christmas wishes" },
        {
          type: "p",
          text: "Send Christmas texts on the evening of the 24th or the morning of the 25th, and post cards early enough to arrive before the 24th. The exceptions: coworkers on the last working day, someone abroad in their own morning, and someone grieving a day or two later, when the house goes quiet.",
        },
        {
          type: "list",
          items: [
            "**Cards:** the last day to post differs by country. Our guide to [what to write in a Christmas card](/blog/what-to-write-in-a-christmas-card) has this year's US and UK dates.",
            "**Texts:** before lunch on the 25th at the latest. After that, a message lands under a pile of others.",
            "**Someone in another time zone:** their morning, not yours. Schedule it if you'll be asleep.",
            "**Coworkers:** the last working day before the break, so nobody reads it on their days off.",
            "**Someone who's grieving:** the 26th or 27th can be kinder than the day itself, once the calls stop.",
            "**Running late:** a wish on the 26th still counts. Say so, and name something from their day: \"Belated merry Christmas. Did the turkey survive?\"",
          ],
        },
        {
          type: "p",
          text: "A week later comes the next round. Our [happy New Year wishes](/blog/happy-new-year-wishes) have lines for the same people, and a table of when midnight reaches someone in another time zone.",
        },
        { type: "h2", text: "A Christmas wish that opens on their phone" },
        {
          type: "p",
          text: "A Christmas wish can open on their phone as a [digital gift](/gifts): your words, photos and a song, sent as a link. It suits the people who'll get a forwarded GIF from everyone else. With a [premium](/pricing) template it can unlock at the hour you pick in their time zone, say 7:00 on the 25th, with a countdown until then.",
        },
        {
          type: "p",
          text: "More ideas for the season are on the [Christmas](/occasions/christmas) page.",
        },
        {
          type: "template",
          slug: "frosted-window",
          note: "A window on Christmas Eve, frosted over. They wipe the frost away with a finger, and outside a snowman holds up a blackboard with your wish on it, up to 36 characters: \"Merry Christmas, Sam\" fits. Then your letter, your photos and your song. Premium.",
        },
        {
          type: "template",
          slug: "snow-globe",
          note: "The two of you inside a snow globe. They shake the phone to make it snow, and each time it settles one of your lines or a photo appears, up to four lines. Then the brass plaque is engraved and your letter opens. There's a button if their phone can't feel the shake. It needs at least one photo. Premium.",
        },
        {
          type: "template",
          slug: "nice-list",
          note: "For the brother or friend who'd laugh at a sincere card: a scroll from the North Pole with up to four good deeds and four crimes, each ticked as it unrolls, then a stamp with the verdict: nice, naughty, or naughty and nice. Then your letter. Premium.",
        },
      ],
      faq: [
        {
          q: "How do you wish someone a merry Christmas?",
          a: "Use their name and one detail from this year: \"Merry Christmas, Sam. Thanks for the ride in October.\" A wish that could only be for them beats a longer one that could be for anyone. Send it when they'll read it: the evening of the 24th or the morning of the 25th.",
        },
        {
          q: "What is the best message for Christmas?",
          a: "The best Christmas message has their name, one detail from this year and a wish that fits them. Short: \"Merry Christmas. Thank you for being the easiest part of this year.\" For family: \"I'll call at ten, before the kitchen gets busy. Merry Christmas.\" For work: \"Thank you for covering launch week. Merry Christmas and a quiet break.\" Change one word to something of yours.",
        },
        {
          q: "Do you say happy Christmas or merry Christmas?",
          a: "Both are correct. Americans mostly say \"merry Christmas\", and Britons more often say \"happy Christmas\", the phrase King George V used in the first royal Christmas broadcast in 1932. Write the one the person you're writing to would say.",
        },
        {
          q: "How do you wish merry Christmas in simple words?",
          a: "Say it plainly and add their name: \"Merry Christmas, Sam. I hope it's a slow, happy day.\" Or, for anyone: \"Merry Christmas. Have a lovely day, and talk soon.\" Simple works because it reads in one glance. If you have one small detail from this year, add it. If not, the name is enough.",
        },
        {
          q: "What are some Christmas sayings?",
          a: "The classics are \"Merry Christmas and a happy New Year\", \"Season's greetings\", \"Peace on earth, good will toward men\" (from Luke 2:14) and Tiny Tim's \"God bless us, every one\" from *A Christmas Carol*. Add one line of your own after any of them, so it reads as yours.",
        },
        {
          q: "What are good Christmas wishes for a niece or nephew?",
          a: "Match their age. For a little one: \"Merry Christmas! I hope Santa brought the loud one.\" For a teenager, one joke and one thing you're proud of. For a grown niece or nephew, a memory, like the year they were the sheep in the nativity play.",
        },
      ],
    },
    es: {
      title: "Frases de Navidad para felicitar a todos los tuyos",
      description: "Frases de Navidad para tu pareja, tus padres, la familia, los amigos, el trabajo y quien está lejos: cortas para el móvil o la tarjeta, y cómo hacerlas tuyas.",
      keyword: "frases de navidad",
      lead: "Una buena frase de Navidad cabe en dos líneas: su nombre, algo de este año que solo tú mencionarías y lo que le deseas para ese día. «Feliz Navidad, Sam. Gracias por la sopa de marzo. Duerme hasta tarde el 25». Aquí tienes frases para tu pareja, tu familia, tus amigos, el trabajo y quien está lejos, cortas para mandar por el móvil y más largas para una tarjeta, fáciles de hacer tuyas.",
      takeaways: [
        "Menciona una cosa de este año. Así una felicitación reenviada se vuelve personal.",
        "Una línea para un mensaje, tres o cuatro para una tarjeta, un párrafo para quien más quieres.",
        "En inglés, en Estados Unidos dicen sobre todo «merry Christmas»; en el Reino Unido, más a menudo «happy Christmas». Las dos valen.",
        "Manda los mensajes la noche del 24 o la mañana del 25, antes de que el día se llene.",
      ],
      body: [
        { type: "h2", text: "Cómo escribir una frase de Navidad que suene a ti" },
        {
          type: "p",
          text: "Una frase de Navidad suena a ti cuando solo podía ir dirigida a una persona. Necesita tres cosas: su nombre, un detalle de este año que solo tú mencionarías y un deseo que encaje con su vida. Las líneas que valen para cualquiera suenan a reenviado. El detalle del medio es el que hace el trabajo.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Su nombre, o cómo le llamas.** «Feliz Navidad» a secas es un comunicado. «Feliz Navidad, papá» es un mensaje.",
            "**Un detalle de este año.** Cuando te llevó al aeropuerto, la película mala que visteis dos veces, la planta que no dejó que se muriera mientras estabas fuera. Con uno basta. Con dos empieza a parecer un resumen del año.",
            "**Un deseo que le encaje.** No «paz y alegría» para todo el mundo: dormir mucho para la amiga con un recién nacido, una noche tranquila para quien pone la cena, nieve para quien nunca la ha visto.",
          ],
        },
        { type: "p", text: "Después, ajusta la longitud a dónde lo va a leer:" },
        {
          type: "table",
          head: ["A quién", "Dónde", "Cuánto", "Qué añadir"],
          rows: [
            ["Tu pareja", "Una tarjeta, una carta o un regalo que se abre en su móvil", "Un párrafo o más", "Un recuerdo de este año y un plan para el siguiente"],
            ["Tu madre o tu padre", "Una tarjeta, y luego una llamada", "Tres o cuatro líneas", "Algo que hicieron y en lo que te fijaste"],
            ["Hermanos y primos", "El grupo de la familia, y luego un mensaje aparte", "Una o dos líneas", "Una broma de siempre que solo entiende la familia"],
            ["Amigos", "Un mensaje o un audio", "Una o dos líneas", "Lo que hicisteis juntos este año"],
            ["Compañeros de trabajo", "Una tarjeta o el chat del equipo", "Una línea", "Las gracias por un trabajo concreto, con su nombre"],
            ["Alguien que está lejos", "Un mensaje a la hora de su mañana", "De dos a cuatro líneas", "Cuándo os volvéis a ver"],
          ],
        },
        { type: "h2", text: "Frases de Navidad cortas para mandar por el móvil" },
        {
          type: "p",
          text: "Una frase de Navidad corta para el móvil ocupa una o dos líneas: «feliz Navidad», su nombre y algo pequeño que sea suyo, como una broma, un gracias o un plan para el 26. El 25, cuando todos los móviles están llenos, lo corto funciona. Estas valen tal cual, y mejor si cambias una palabra por algo tuyo.",
        },
        {
          type: "list",
          items: [
            "«Feliz Navidad. Gracias por ser la parte más fácil de este año».",
            "«Feliz Navidad de mi sofá al tuyo. Cómete el último bombón. No diré nada».",
            "«Pensando en ti esta mañana. Feliz Navidad, y guárdame algo de lo que sobre».",
            "«No es Navidad hasta que te la he felicitado. Feliz Navidad».",
            "«Te deseo una mañana sin prisa, una cocina calentita y que nadie te pida que arregles el wifi».",
            "«Feliz Navidad. Has hecho que este año sea mejor, y no lo digo solo porque es Navidad».",
            "«Feliz Navidad. ¿Repetimos coronas de papel el año que viene?».",
            "«Feliz Navidad, Sam. Que pases un día muy feliz».",
            "«Feliz Navidad. Que lo pases muy bien, y hablamos pronto».",
          ],
        },
        { type: "h2", text: "Frases de Navidad para todos a la vez" },
        {
          type: "p",
          text: "Cuando un solo mensaje tiene que llegar a todos (el grupo de la familia, una tarjeta para una casa entera), hazlo cálido y general, y nombra al grupo, no a una persona. Menciona algo que compartís todos, como la mesa, el paseo o el concurso de siempre. En un grupo animado, dos líneas se leen y un párrafo se salta.",
        },
        {
          type: "list",
          items: [
            "«Feliz Navidad a todos. Gracias por un año contestando en el grupo a cualquier hora».",
            "«Feliz Navidad a ti y a todos los de tu mesa. Comed bien, y llamadnos cuando hayáis recogido».",
            "«Feliz Navidad de parte de todos nosotros para todos vosotros. ¿El mismo paseo el 26?».",
          ],
        },
        { type: "h2", text: "Frases de Navidad para tu novio, tu novia o tu pareja" },
        {
          type: "p",
          text: "Una frase de Navidad para tu novio, tu novia o tu pareja puede ser más larga que las demás: una pequeña carta más que una línea. Di qué es esta Navidad en vuestra historia: la primera, la de después de la mudanza, la primera que por fin pasáis en el mismo sitio.",
        },
        {
          type: "quote",
          text: "Feliz Navidad, amor. El año pasado la pasamos en dos videollamadas, cada uno con su familia. Este año puedo verte quemar las patatas en persona. Ese es mi regalo, y me lo quedo.",
        },
        {
          type: "quote",
          text: "Nuestra primera Navidad. Te compré la bufanda antes de que nos dijéramos te quiero, y la tuve escondida dos meses. Feliz Navidad. Qué bien que seas tú.",
        },
        {
          type: "p",
          text: "Tienes más frases para él en nuestros [mensajes de Navidad para tu novio](/blog/christmas-message-for-boyfriend), ordenados por la hora a la que los leerá, y para ella en los [mensajes de Navidad para tu novia](/blog/christmas-message-for-girlfriend). Siete semanas después llega San Valentín, y nuestras [felicitaciones de San Valentín siguen la misma regla del detalle](/blog/valentines-day-wishes), con frases para tu pareja y para todos los que quieres.",
        },
        { type: "h2", text: "Frases de Navidad para tu madre y tu padre" },
        {
          type: "p",
          text: "La mejor frase de Navidad para tu madre o tu padre nombra algo de este año en lo que te fijaste. Los padres oyen «gracias por todo» cada año. Lo que casi nunca oyen es el detalle: el viaje largo, las estanterías, la llamada que llegó justo cuando hacía falta. Tres o cuatro líneas en una tarjeta, y luego llama.",
        },
        {
          type: "quote",
          text: "Feliz Navidad. Me di cuenta de que en octubre condujiste cuatro horas solo para colgarme las estanterías. Sigo sin saber colgar estanterías. Gracias, por eso y por todas las Navidades.",
        },
        {
          type: "list",
          items: [
            "«Feliz Navidad, papá. Cada vez que miro el aceite antes de un viaje largo, eres tú. Gracias».",
            "«Feliz Navidad a las dos personas que todavía me dejan un regalo “de Papá Noel”. Tengo 34 años. No dejéis de hacerlo nunca».",
            "«Te llamo a las diez, antes de que la cocina se llene. Feliz Navidad, y gracias por este año».",
          ],
        },
        {
          type: "p",
          text: "Si quieres escribirle una carta entera, nuestra [carta de Navidad para tu mamá](/blog/christmas-letter-to-mom) tiene tres ejemplos y una tabla de qué agradecerle.",
        },
        { type: "h2", text: "Frases de Navidad para tu hermana, tu hermano o tus sobrinos" },
        {
          type: "p",
          text: "Para tu hermana, tu hermano o tus sobrinos, que la frase sea corta y que solo la entienda tu familia: una broma de siempre, una revancha pendiente, la litera que compartíais. Ponla en el grupo de la familia y mándale luego una línea aparte, en privado, para que no se pierda entre las fotos de los primos.",
        },
        {
          type: "list",
          items: [
            "**A tu hermana:** «Feliz Navidad. Sigues siendo la única persona con la que compartiría litera. Por los pelos».",
            "**A tu hermano:** «Feliz Navidad. La revancha del juego de mesa es el 26, y llevo semanas entrenando».",
            "**A un sobrino pequeño:** «¡Feliz Navidad! Espero que Papá Noel haya leído bien tu carta y te haya traído el que hace ruido».",
            "**A un sobrino adolescente:** «Feliz Navidad. Tu regalo va en el sobre. Gástatelo en algo que a tus padres les horrorice. Dentro de un orden».",
            "**A un sobrino ya mayor:** «Feliz Navidad. Todavía me acuerdo del año en que hiciste de oveja en el belén del colegio. Has llegado lejos».",
            "**A tus abuelos:** «Feliz Navidad. Nadie ha superado nunca vuestras patatas asadas, y nadie lo hará».",
          ],
        },
        {
          type: "tip",
          title: "A un niño, escríbele lo que pueda leer",
          text: "Un niño pequeño lee una sola línea en mayúsculas, o la escucha en voz alta. A los mayores les gusta que les escriban como si tuvieran un poco más de edad: una broma, algo de lo que estás orgulloso y el nombre con el que te llaman.",
        },
        { type: "h2", text: "Frases de Navidad para amigos" },
        {
          type: "p",
          text: "Una frase de Navidad para un amigo funciona mejor cuando nombra algo que hicisteis juntos este año, y con los amigos el detalle puede ser gracioso. Cuanto peor saliera, mejor la frase: el armario que montasteis y al que le sobraron tres tornillos, la tarta que se hundió. Bastan una o dos líneas en un mensaje o un audio.",
        },
        {
          type: "quote",
          text: "Feliz Navidad. Este año nos perdimos tres horas en una excursión y lo llamamos «la ruta panorámica». El año que viene, un mapa. Te quiero.",
        },
        {
          type: "list",
          items: [
            "«Feliz Navidad a mi contacto de emergencia, mi acompañante en todas las bodas y mi segunda opinión para todo».",
            "«Feliz Navidad. Gracias por contestar a cada “¿estás despierta?” de este año. Siempre lo estabas».",
            "«Feliz Navidad a mi mejor amiga. La tradición de siempre: tu regalo llega tarde y el mío, equivocado».",
          ],
        },
        { type: "h2", text: "Frases de Navidad graciosas" },
        {
          type: "p",
          text: "Una frase de Navidad graciosa funciona cuando esa persona se reiría de la misma broma en la mesa. Apunta a algo que conocéis los dos, como el árbol que se cae todos los años o quién friega de verdad los platos, nunca a ella. Que sea una sola línea, y guarda las bromas para quien te las devuelva.",
        },
        {
          type: "list",
          items: [
            "«Feliz Navidad. Pensé tanto en tu regalo que se me olvidó comprarlo. Lo que cuenta es la intención».",
            "«Feliz Navidad. Que el árbol aguante de pie y el temporizador del horno funcione a la primera».",
            "«Feliz Navidad. Diría que estoy en la lista de los buenos, pero los dos sabemos quién fregó los platos este año».",
            "«Feliz Navidad a la única persona que me ha visto llorar con un anuncio del súper. De eso no se habla».",
          ],
        },
        { type: "h2", text: "Frases de Navidad para compañeros de trabajo y tu jefe" },
        {
          type: "p",
          text: "Para los compañeros de trabajo y tu jefe, lo cálido y breve gana a lo ingenioso. Dale las gracias a una persona por un trabajo concreto, con su nombre, deséale un buen descanso y deja fuera lo que no dirías delante del equipo entero. Basta una línea en una tarjeta o en el chat del equipo, el último día laborable.",
        },
        {
          type: "list",
          items: [
            "«Feliz Navidad, Jo. Gracias por cubrirme la semana del lanzamiento cuando estuve enferma. Te debo más que una tarjeta».",
            "«Gracias por un buen año, y por contestar dudas los viernes a las seis de la tarde. Feliz Navidad y buen descanso».",
            "**A tu jefe:** «Gracias por confiarme el proyecto de primavera. Os deseo a ti y a tu familia una feliz Navidad».",
            "**A todo el equipo:** «Feliz Navidad a todos. Desconectad, dormid mucho y nos vemos en enero».",
          ],
        },
        {
          type: "p",
          text: "Si no sabes si todos en el equipo celebran la Navidad, «Felices fiestas y buen descanso» es amable y verdad para todos.",
        },
        { type: "h2", text: "Frases de Navidad para alguien que está lejos" },
        {
          type: "p",
          text: "Para alguien que está lejos, manda tu felicitación a la hora de su mañana, no de la tuya, y termínala con la próxima fecha en que os veréis. La fecha es la parte más cálida. Bastan de dos a cuatro líneas: qué estáis haciendo sin esa persona, algo que echas de menos y cuándo se acaba la espera.",
        },
        {
          type: "quote",
          text: "Ahí son las 7 de la mañana, así que esto es lo primero que vas a leer. Feliz Navidad. He puesto tu foto en la mesa para que veas el desastre que estamos montando. Lisboa, 14 de marzo. Ya lo he reservado.",
        },
        {
          type: "p",
          text: "Si es tu pareja la que está lejos, nuestras [ideas de regalo de Navidad a distancia](/blog/long-distance-christmas-gift-ideas) tienen más formas de estar ahí ese día.",
        },
        { type: "h2", text: "Frases de Navidad para alguien que lo está pasando mal" },
        {
          type: "p",
          text: "A alguien que está de duelo, enfermo o solo esta Navidad, no le pidas que esté contento. Nombra lo difícil con palabras sencillas, dile que no hace falta que conteste y ofrece algo de verdad con fecha: una llamada el 27, una visita el sábado, una comida en enero. Aquí, ser amable es ser concreto, no alegre.",
        },
        {
          type: "list",
          items: [
            "«Pienso en ti esta Navidad. Sé que es la primera sin tu padre. Te llamo el 27, cuando ya no te llame nadie».",
            "«No hace falta que contestes. Solo quería que supieras que hoy pienso en ti».",
            "«Ojalá hoy sea un día tranquilo para ti. Comida en enero, invito yo, cuando te apetezca».",
            "«Pasar la Navidad en el hospital no es el plan de nadie. El sábado llevo una película mala y chocolate del bueno».",
          ],
        },
        { type: "h2", text: "Frases de Navidad religiosas y dichos navideños" },
        {
          type: "p",
          text: "Una frase de Navidad religiosa va bien con quien vive la fiesta con fe. Una línea del relato del nacimiento en el Evangelio de Lucas, o el «Que Dios nos bendiga a todos» de Tiny Tim, encaja sola. Estas son las que más se citan, las dos primeras en la versión Reina-Valera de 1960.",
        },
        {
          type: "list",
          items: [
            "«Que os ha nacido hoy, en la ciudad de David, un Salvador, que es Cristo el Señor». (Lucas 2:11)",
            "«¡Gloria a Dios en las alturas, y en la tierra paz, buena voluntad para con los hombres!». (Lucas 2:14)",
            "«Que Dios nos bendiga a todos». (Tiny Tim, en *Cuento de Navidad*, de Charles Dickens, 1843)",
            "«Que la paz de la Navidad te acompañe todo el año. Feliz Navidad, y que Dios te bendiga».",
          ],
        },
        {
          type: "p",
          text: "Añade una línea tuya después del versículo, para que se lea como un deseo tuyo y no como una tarjeta impresa para todo el mundo.",
        },
        { type: "h2", text: "¿Merry Christmas o Happy Christmas?" },
        {
          type: "p",
          text: "Si felicitas en inglés, las dos son correctas y se oyen a ambos lados del Atlántico. [Grammarphobia](https://www.grammarphobia.com/blog/2018/01/merry-happy-christmas.html) buscó en dos grandes corpus de inglés, uno de Estados Unidos y otro del Reino Unido, y encontró «merry Christmas» mucho más en Estados Unidos y «happy Christmas» algo más en el Reino Unido.",
        },
        {
          type: "p",
          text: "«Merry» es la más antigua: el primer ejemplo del Oxford English Dictionary es una carta de 1534 de John Fisher, obispo de Rochester, y su primer «happy Christmas» es de 1707. En el Reino Unido, el rey Jorge V deseó «a happy Christmas» en el primer mensaje real de Navidad por la radio, en 1932, e Isabel II mantuvo la fórmula en los suyos.",
        },
        {
          type: "p",
          text: "Así que escribe la que diría quien la va a leer. A un amigo británico, «happy Christmas» le sonará a casa.",
        },
        { type: "h2", text: "Cuándo mandar tus felicitaciones de Navidad" },
        {
          type: "p",
          text: "Manda los mensajes la noche del 24 o la mañana del 25, y las tarjetas a tiempo de llegar antes del 24. Las excepciones: al trabajo, el último día laborable; a quien está fuera, en su mañana; y a quien está de duelo, un día o dos después, cuando la casa se queda en silencio.",
        },
        {
          type: "list",
          items: [
            "**Tarjetas:** el último día para enviar cambia según el país. Nuestras [dedicatorias de Navidad](/blog/what-to-write-in-a-christmas-card) tienen las fechas de este año en Estados Unidos y el Reino Unido.",
            "**Mensajes:** como tarde, antes de comer el 25. Después, un mensaje queda enterrado bajo un montón de otros.",
            "**Alguien en otra zona horaria:** a la hora de su mañana, no de la tuya. Prográmalo si vas a estar dormido.",
            "**Compañeros de trabajo:** el último día de trabajo antes de las vacaciones, para que nadie lo lea ya de vacaciones.",
            "**Alguien que está de duelo:** el 26 o el 27 puede ser más amable que el propio día, cuando dejan de llamar.",
            "**Si llegas tarde:** una felicitación el 26 todavía cuenta. Dilo, y pregunta por su día: «Feliz Navidad con un día de retraso. ¿Sobrevivió el pavo?».",
          ],
        },
        {
          type: "p",
          text: "Una semana después llega la siguiente ronda. Nuestras [felicitaciones de Año Nuevo](/blog/happy-new-year-wishes) tienen frases para las mismas personas, y una tabla de cuándo llegan las doce a alguien que vive en otra zona horaria.",
        },
        { type: "h2", text: "Una felicitación de Navidad que se abre en su móvil" },
        {
          type: "p",
          text: "Una felicitación puede abrirse en su móvil como un [regalo digital](/gifts): tus palabras, tus fotos y una canción, en un enlace. Es para quien va a recibir el mismo GIF reenviado de todos. Con una plantilla [premium](/pricing) se puede desbloquear a la hora que elijas en su zona horaria, como las 7:00 del 25, con una cuenta atrás hasta entonces.",
        },
        {
          type: "p",
          text: "Tienes más ideas para estas fechas en la página de [Navidad](/occasions/christmas).",
        },
        {
          type: "template",
          slug: "frosted-window",
          note: "Una ventana en Nochebuena, cubierta de escarcha. La limpian con el dedo y, fuera, un muñeco de nieve sujeta una pizarrita con tu felicitación, de hasta 36 caracteres: «Feliz Navidad, Sam» cabe. Después, tu carta, tus fotos y vuestra canción. Premium.",
        },
        {
          type: "template",
          slug: "snow-globe",
          note: "Vosotros dos dentro de una bola de nieve. Agitan el móvil para que nieve y, cada vez que la nieve se posa, aparece una de tus frases o una foto, hasta cuatro frases. Después se graba la placa de latón y se abre tu carta. Hay un botón si su móvil no nota el movimiento. Necesita al menos una foto. Premium.",
        },
        {
          type: "template",
          slug: "nice-list",
          note: "Para el hermano o la amiga que se reiría de una tarjeta seria: un pergamino del Polo Norte con hasta cuatro buenas obras y cuatro fechorías, que se marcan mientras se desenrolla, y al final un sello con el veredicto: sin carbón, carbón o carbón dulce. Después, tu carta. Premium.",
        },
      ],
      faq: [
        {
          q: "¿Cómo se felicita la Navidad a alguien?",
          a: "Con su nombre y un detalle de este año: «Feliz Navidad, Sam. Gracias por llevarme en octubre». Una felicitación que solo puede ser para esa persona gana a una más larga que valdría para cualquiera. Mándala cuando la vaya a leer: la noche del 24 o la mañana del 25.",
        },
        {
          q: "¿Cuál es el mejor mensaje de Navidad?",
          a: "El mejor mensaje de Navidad lleva su nombre, un detalle de este año y un deseo que le encaje. Uno corto: «Feliz Navidad. Gracias por ser la parte más fácil de este año». Para la familia: «Te llamo a las diez, antes de que la cocina se llene. Feliz Navidad». Para el trabajo: «Gracias por cubrirme la semana del lanzamiento. Feliz Navidad y buen descanso». Cambia una palabra por algo tuyo.",
        },
        {
          q: "¿Se dice Merry Christmas o Happy Christmas?",
          a: "Las dos son correctas. En Estados Unidos se dice sobre todo «merry Christmas», y en el Reino Unido se oye más «happy Christmas», la fórmula que usó el rey Jorge V en el primer mensaje real de Navidad, en 1932. Escribe la que diría la persona a la que felicitas.",
        },
        {
          q: "¿Cómo felicitar la Navidad con palabras sencillas?",
          a: "Dilo claro y añade su nombre: «Feliz Navidad, Sam. Que pases un día muy feliz». O, para cualquiera: «Feliz Navidad. Que lo pases muy bien, y hablamos pronto». Lo sencillo funciona porque se lee de un vistazo. Si tienes un pequeño detalle de este año, añádelo. Si no, basta con el nombre.",
        },
        {
          q: "¿Cuáles son los dichos de Navidad más conocidos?",
          a: "Los clásicos son «Feliz Navidad y próspero Año Nuevo», «Felices fiestas», «Paz en la tierra a los hombres de buena voluntad», que viene de Lucas 2:14, y el «Que Dios nos bendiga a todos» de Tiny Tim en *Cuento de Navidad*. Añade una línea tuya después de cualquiera de ellos, para que suene a ti.",
        },
        {
          q: "¿Qué frases de Navidad puedo dedicar a mis sobrinos?",
          a: "Según la edad. A uno pequeño: «¡Feliz Navidad! Espero que Papá Noel te haya traído el que hace ruido». A un adolescente, una broma y algo de lo que estás orgulloso. A un sobrino ya mayor, un recuerdo, como el año en que hizo de oveja en el belén del colegio.",
        },
      ],
    },
  },
};
