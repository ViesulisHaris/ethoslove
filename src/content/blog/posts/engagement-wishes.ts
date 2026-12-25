import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "engagement-wishes",
  published: "2026-12-25",
  occasion: "wedding",
  templates: ["the-toast", "scratch-card", "the-letter"],
  content: {
    en: {
      title: "Engagement wishes: what to write in the card or text",
      description: "Engagement wishes by how close you are: a three-line formula, short texts, card messages for friends, family and coworkers, funny lines and what to skip.",
      keyword: "engagement wishes",
      lead: "The best engagement wishes are short and specific: react to the news the way you would out loud, say one true thing about the two of them, and look forward to what comes next. Below are lines for the first text and the card, sorted by how close you are, plus funny ones, the old “best wishes” rule, and what to write if you heard the news last.",
      takeaways: [
        "Use three lines: your reaction with both names, one true thing about them, one thing to look forward to.",
        "Text within the hour you hear, and ask how the proposal happened: they want to tell it.",
        "From family, welcome the new partner by name, in writing.",
        "“Congratulations” is fine for both of them. The old rule kept it for the groom.",
        "A card is enough. Close friends and family often add a small gift.",
      ],
      body: [
        { type: "h2", text: "How to write an engagement wish in three lines" },
        {
          type: "p",
          text: "An engagement wish needs three things: react to the news the way you would out loud, say one true thing about the two of them, and look forward to something specific, like the wedding, the planning or the next time you'll see them. Three sentences are enough for a card, and one is enough for a text.",
        },
        {
          type: "table",
          head: ["Line", "What goes in it", "Example"],
          rows: [
            ["1. Your reaction", "Both names, and how you felt when you heard", "“Nadia and Chris, I screamed in the middle of the supermarket.”"],
            ["2. One true thing", "Something you've seen between them", "“You've been finishing each other's crossword clues since the first dinner I had with you.”"],
            ["3. Looking ahead", "A wish or a plan you mean", "“I can't wait to watch you two argue about the first-dance song.”"],
          ],
        },
        { type: "p", text: "Put together, it reads like this:" },
        {
          type: "quote",
          text: "Nadia and Chris, I screamed in the middle of the supermarket. You've been finishing each other's crossword clues since the first dinner I had with you, so nobody's surprised, just very happy. I can't wait to watch you argue about the first-dance song. Love, Ellie",
        },
        {
          type: "p",
          text: "Write to both of them if you know both. If you only really know one, it's fine to write to that person and send your love to the other. Keep the wedding out of your questions: don't ask for the date, the venue or whether you're invited, because they'll hear those all week. And if you're the one about to ask the question, [what to say when you propose](/blog/what-to-say-when-you-propose) is the post you want.",
        },

        { type: "h2", text: "Short and simple engagement wishes for a text" },
        {
          type: "p",
          text: "A text is for the first hour after you hear. Keep it to one or two lines, sound like yourself rather than a card, and end with a question about the proposal. Most newly engaged people want to tell the story again, and asking for it is the warmest thing you can send.",
        },
        {
          type: "list",
          items: [
            "Congratulations. Tell me everything: where, when and who cried first?",
            "I just saw the ring. I'm so happy for you both.",
            "You're engaged. I'm calling you tonight, so pick up.",
            "Best news I've had all year. Congratulations, you two.",
            "Congratulations to two of the best people I know. Lunch this week? I want to see the ring properly.",
            "Yes, yes, yes. Congratulations, both of you.",
            "Just heard. Huge congratulations, and the first round is on me next week.",
          ],
        },
        {
          type: "tip",
          title: "Comment, and text too",
          text: "If the news arrives as a post with a photo of the ring, leave your comment, then send a private message as well. A comment joins a long list under the photo. A message with their name in it is one they'll actually read, probably twice.",
        },

        { type: "h2", text: "What to write in an engagement card" },
        {
          type: "p",
          text: "An engagement card has room for what a text can't hold: a memory of them as a couple, something you've noticed about how they are together, and a wish for the year ahead. Three to five sentences fills most cards. Give it at the engagement party, or send it within a few weeks of the news.",
        },
        { type: "p", text: "Lines to borrow, with both names added. Swap any detail that isn't true for one that is:" },
        {
          type: "list",
          items: [
            "Congratulations on your engagement. You two make everything look easy, even assembling furniture together.",
            "Wishing you a happy engagement, a calm planning year and a wedding that feels exactly like you.",
            "Here's to the question, the answer and everything after it.",
            "We've loved watching the two of you become a team. Congratulations, and lots of love.",
            "May the planning be easy, the guest list short and the marriage long.",
            "I knew at your housewarming. Congratulations on making it official.",
          ],
        },
        { type: "h3", text: "How to sign an engagement card" },
        {
          type: "p",
          text: "Match the sign-off to how close you are. “Lots of love” or “So happy for you both” for close friends and family; “With love” for most people; “Best wishes” or “Warmest congratulations” for a coworker or someone you know a little. Sign with your first name, or your full name in a group card at work.",
        },

        { type: "h2", text: "Engagement wishes for a best friend" },
        {
          type: "p",
          text: "For a best friend, write what only you could: the moment you knew their partner was right, a line about who they were before, and a promise you'll keep through the planning. You can be longer and more personal than anyone else, and you should welcome the person they're marrying by name.",
        },
        {
          type: "quote",
          text: "Mia, you once told me you'd know it was real when someone made you laugh on a bad day. I've watched Sam do it for three years. Congratulations, both of you. I'm already working on my speech.",
        },
        {
          type: "quote",
          text: "I've seen you through four jobs and one very long winter in Lisbon, and I've never seen you as settled as you are with Jonah. Jonah, welcome to the family I picked.",
        },
        {
          type: "quote",
          text: "Congratulations, Ari. Whatever the next year needs, from venue tours to talking you down at midnight about the seating plan, I'm in.",
        },

        { type: "h2", text: "Engagement wishes for family: a son, daughter, sister or nephew" },
        {
          type: "p",
          text: "From family, an engagement wish has two jobs: tell your own person how happy you are, and welcome the person joining the family, by name, in writing. The second part matters more than it seems. A future son- or daughter-in-law who reads “we're so glad it's you” remembers it.",
        },
        {
          type: "quote",
          text: "Daniel, we've watched you grow into someone who keeps his promises. Seeing you this happy is everything we hoped for. Leah, we're so glad it's you. Welcome to the family. All our love",
        },
        {
          type: "quote",
          text: "We always hoped you'd find someone who sees you the way we do. Then you brought Marcus home for Sunday lunch and he did the dishes without being asked. Congratulations, sweetheart.",
        },
        {
          type: "quote",
          text: "I can't believe my little sister is getting married. Priya, he's lucky and he knows it. Tom, good luck keeping up with her. Love you both.",
        },
        {
          type: "quote",
          text: "Noah, you used to hide under the table at family dinners, and now you're bringing someone to sit at it. Jess, we're so glad it's you. Congratulations from your aunt, who is definitely going to cry at the wedding.",
        },
        {
          type: "p",
          text: "If you don't know the new partner well yet, keep it warm and short rather than gushing. “Welcome, Leah. We're looking forward to getting to know you better” is honest and kind, and nobody expects more from a first card.",
        },

        { type: "h2", text: "Formal engagement wishes for a coworker" },
        {
          type: "p",
          text: "For a coworker, a manager or a couple you know only a little, keep it to one or two warm sentences, use the names you'd use in person, and leave out jokes about marriage. Formal doesn't have to mean stiff: one specific wish reads better than a paragraph of congratulations.",
        },
        {
          type: "list",
          items: [
            "Congratulations on your engagement, Emma. Wishing you both every happiness.",
            "Warmest congratulations to you and Daniel. Enjoy every minute of this.",
            "From all of us on the team: congratulations, and best wishes for the year ahead.",
            "Wonderful news. Wishing you a happy engagement and a smooth year of planning.",
            "Congratulations, Emma. I hope the planning still leaves you both some quiet weekends.",
          ],
        },
        {
          type: "tip",
          title: "In a group card",
          text: "Write one line and your name, and leave room for the others. The person who signs last gets the corner.",
        },

        { type: "h2", text: "Funny engagement wishes, and the jokes to skip" },
        {
          type: "p",
          text: "A funny engagement wish works when the joke is about the couple or about you, and when it ends on something sincere. Save jokes for people who know your sense of fun, and skip anything about marriage being a trap, the cost of the wedding, exes, or how long it took them.",
        },
        {
          type: "list",
          items: [
            "Congratulations. I'm thrilled for you, and slightly relieved I'll never have to hear about the dating apps again.",
            "I'd like to thank myself for introducing you. Full speech to follow. Congratulations.",
            "So you've agreed to put up with each other forever. Wonderful. Love you both.",
            "I've already picked my outfit. Congratulations, you two.",
            "Engaged suits you. So does the ring, obviously. So happy for you.",
          ],
        },
        {
          type: "p",
          text: "The lines to leave out: “It's about time”, “Better you than me”, “Are you pregnant?”, anything about what a wedding costs, and any joke about the ring's size. Each one is a joke the couple will hear a dozen times that week, and none of them gets funnier.",
        },

        { type: "h2", text: "Should you say “congratulations” or “best wishes”?" },
        {
          type: "p",
          text: "Say either. The old rule gave “congratulations” to the groom and “best wishes” to the bride, because congratulating her suggested she had done well to land a man. Few people know the rule now and almost no one minds, so “congratulations to you both” is fine in any card or text.",
        },
        {
          type: "p",
          text: "When a reader asked [Miss Manners, Judith Martin, about it in 1999](https://www.spokesman.com/stories/1999/jul/14/error-is-better-than-outright-rudeness/), she said the rule was still in effect, that most people break it, and that modern brides were unlikely to be insulted, since they hear far worse, such as “It's about time!” and “Are you pregnant?” If the couple are traditional, or you'd like to get it right anyway, “best wishes to you both” is correct under any rule. For two brides or two grooms, the old rule has nothing to say: write what you'd say out loud.",
        },

        { type: "h2", text: "What to say if you heard the news late, or last" },
        {
          type: "p",
          text: "If you found out from social media, weeks late or after everyone else, don't pretend you didn't, and don't make the message about you. Say you've just heard, be glad anyway, and ask for the story. A late, warm message is better than none, and much better than a pointed one.",
        },
        {
          type: "quote",
          text: "I've just seen the news, and I'm sorry I'm late to it. I'm so happy for you both. When can I hear how it happened?",
        },
        {
          type: "quote",
          text: "I heard through Sophie and wanted to say it myself: congratulations. Let me take you both out to celebrate.",
        },
        {
          type: "quote",
          text: "Congratulations, and sorry for the slow reply. I've been offline all week, and this is the best thing I came back to.",
        },
        {
          type: "p",
          text: "Being told later doesn't usually mean you were left out. [The Emily Post Institute's advice to newly engaged couples](https://emilypost.com/advice/congratulationsyoure-engaged) is to tell parents and any children first, in person or by phone, then other relatives and close friends. Hearing it after their parents is just the order the news travels in.",
        },

        { type: "h2", text: "Engagement card, gift or both?" },
        {
          type: "p",
          text: "A card is enough for most people. [Emily Post's guide to engagement gifts](https://emilypost.com/advice/engagement-party-gifts) says they used to be neither obligatory nor expected, and that close friends and family now usually give one, at the news or at the party. Whether you do depends on how close you are, your budget and local custom.",
        },
        {
          type: "p",
          text: "If you give something, keep it small: the Institute's examples are a cookbook, a picture frame or a good bottle of wine. Or make the wish itself the gift. A [digital gift](/gifts) opens on their phone with your words, photos of the two of them and a song, and reaches a couple in another city the same day you hear. Three that suit an engagement:",
        },
        {
          type: "template",
          slug: "the-toast",
          note: "A toast to the engagement, on their phone. Two glasses on a candlelit table: they tilt the phone to pour, knock it once to clink, your photos rise in the bubbles, and the menu card opens into your message. Without a tilt sensor, a pour button and a clink button do the same.",
        },
        {
          type: "template",
          slug: "scratch-card",
          note: "For a friend who loves a reveal: a stack of scratch cards, each hiding a photo of the two of them and a line, with your congratulations on the last one. They rub the foil away with a finger.",
        },
        {
          type: "template",
          slug: "the-letter",
          note: "For the words alone: a wax seal they break with a tap, then your wish written out by hand on a candle-lit desk. {note:Free as a short note of up to 500 characters, enough for any wish above; the full letter and photos come with “Make it special”, paid once ([prices](/pricing)).|Free, with the whole letter and your photos as polaroids.}",
        },
        {
          type: "p",
          text: "More ideas for the months ahead are on the [wedding page](/occasions/wedding), and when the day itself comes, [wedding wishes](/blog/wedding-wishes) has the card for that.",
        },
      ],
      faq: [
        {
          q: "What is the best message for an engagement?",
          a: "The best engagement message names them both, says one true thing about them as a couple, and looks forward to something: “Nadia and Chris, you've been finishing each other's sentences since the first dinner. So happy for you. I can't wait for the wedding.” Specific beats grand.",
        },
        {
          q: "What is a short engagement wish?",
          a: "A short engagement wish is one line that sounds like you: “So happy for you both”, “Best news I've had all year, congratulations”, or “Here's to the question, the answer and everything after it.” In a text, add a question about how the proposal happened.",
        },
        {
          q: "How do you say congratulations for an engagement?",
          a: "Say “Congratulations, I'm so happy for you both,” then something personal. The old rule kept “congratulations” for the groom and “best wishes” for the bride, but Miss Manners noted in 1999 that most people break it and brides are unlikely to mind. “Best wishes to you both” is correct either way.",
        },
        {
          q: "What should I write in an engagement card?",
          a: "Write three to five sentences: your reaction with both their names, a memory or something you've noticed about them together, and a wish for the year ahead. Sign off with “Lots of love” for close friends, “With love” for most people, or “Warmest congratulations” for a coworker.",
        },
        {
          q: "What do you say to a couple who just got engaged?",
          a: "Congratulate them both, then ask how it happened: most newly engaged people love telling the proposal story. Hold off on the date, the venue and the guest list, since they'll be asked those all week, and skip “It's about time” and jokes about the cost.",
        },
      ],
    },
    es: {
      title: "Felicitaciones de compromiso: qué poner en la tarjeta",
      description: "Felicitaciones de compromiso según lo cerca que estés: una fórmula de tres frases, mensajes cortos, tarjetas para amigos, familia y compañeros, y humor.",
      keyword: "felicitaciones de compromiso",
      lead: "Las mejores felicitaciones de compromiso son cortas y concretas: reacciona a la noticia como lo harías en voz alta, di algo cierto sobre los dos y piensa en lo que viene. Más abajo tienes frases para el primer mensaje y la tarjeta, según lo cerca que estés, además de frases con humor, la vieja norma de «mis mejores deseos» y qué escribir si te has enterado la última.",
      takeaways: [
        "Usa tres frases: tu reacción con los dos nombres, algo cierto sobre ellos y algo que esperar.",
        "Escribe en la primera hora y pregunta cómo fue la pedida: quieren contarlo.",
        "Desde la familia, da la bienvenida a la nueva pareja por su nombre, por escrito.",
        "«Enhorabuena» vale para los dos. La vieja norma de etiqueta en inglés lo reservaba para el novio.",
        "Con una tarjeta basta. Los amigos íntimos y la familia suelen añadir un detalle.",
      ],
      body: [
        { type: "h2", text: "Cómo escribir una felicitación de compromiso en tres frases" },
        {
          type: "p",
          text: "Una felicitación de compromiso necesita tres cosas: reaccionar a la noticia como lo harías en voz alta, decir algo cierto sobre los dos y mirar hacia algo concreto, como la boda, los preparativos o la próxima vez que os veáis. Para una tarjeta bastan tres frases, y para un mensaje, una.",
        },
        {
          type: "table",
          head: ["Frase", "Qué lleva", "Ejemplo"],
          rows: [
            ["1. Tu reacción", "Los dos nombres y cómo te sentiste al enterarte", "«Nadia y Carlos, he gritado en mitad del supermercado.»"],
            ["2. Algo cierto", "Algo que has visto entre ellos", "«Desde la primera cena que compartimos os acabáis los crucigramas el uno al otro.»"],
            ["3. Lo que viene", "Un deseo o un plan que sientas de verdad", "«Tengo unas ganas enormes de veros discutir por la canción del primer baile.»"],
          ],
        },
        { type: "p", text: "Todo junto, queda así:" },
        {
          type: "quote",
          text: "Nadia y Carlos, he gritado en mitad del supermercado. Desde la primera cena que compartimos os acabáis los crucigramas el uno al otro, así que nadie se sorprende: solo nos alegramos muchísimo. Tengo unas ganas enormes de veros discutir por la canción del primer baile. Un abrazo enorme, Elena",
        },
        {
          type: "p",
          text: "Escribe a los dos si conoces a los dos. Si de verdad solo conoces a uno, puedes escribirle a esa persona y mandarle un beso a la otra. Deja la boda fuera de tus preguntas: ni la fecha, ni el sitio, ni si estás invitado, porque eso lo van a oír toda la semana. Y si eres tú quien está a punto de pedirlo, [qué decir al pedir matrimonio](/blog/what-to-say-when-you-propose) es el artículo que buscas.",
        },

        { type: "h2", text: "Felicitaciones de compromiso cortas y sencillas para un mensaje" },
        {
          type: "p",
          text: "El mensaje es para la primera hora después de enterarte. Que sea de una o dos líneas, que suene a ti y no a una tarjeta, y termina con una pregunta sobre la pedida. Casi todos los recién comprometidos quieren volver a contar la historia, y pedírsela es lo más cariñoso que puedes mandar.",
        },
        {
          type: "list",
          items: [
            "Enhorabuena. Cuéntamelo todo: ¿dónde, cuándo y quién lloró primero?",
            "Acabo de ver el anillo. Me alegro muchísimo por los dos.",
            "Os vais a casar. Te llamo esta noche, así que cógelo.",
            "La mejor noticia de todo el año. Enhorabuena, pareja.",
            "Enhorabuena a dos de las mejores personas que conozco. ¿Comemos esta semana? Quiero ver bien el anillo.",
            "Sí, sí y sí. Enhorabuena a los dos.",
            "Me acabo de enterar. Enhorabuena, y la primera ronda la pago yo la semana que viene.",
          ],
        },
        {
          type: "tip",
          title: "Comenta, y escribe también",
          text: "Si la noticia llega en una publicación con la foto del anillo, deja tu comentario y manda también un mensaje privado. Un comentario se pierde en una lista larga debajo de la foto. Un mensaje con su nombre sí lo leen, y seguramente dos veces.",
        },

        { type: "h2", text: "Qué escribir en una tarjeta de compromiso" },
        {
          type: "p",
          text: "En una tarjeta de compromiso cabe lo que no cabe en un mensaje: un recuerdo de ellos como pareja, algo que te haya llamado la atención de cómo son juntos y un deseo para el año que empieza. Con entre tres y cinco frases se llena casi cualquier tarjeta. Dásela en la fiesta de pedida o mándala en las semanas siguientes a la noticia.",
        },
        { type: "p", text: "Frases para tomar prestadas, con los dos nombres. Cambia cualquier detalle que no sea cierto por uno que sí lo sea:" },
        {
          type: "list",
          items: [
            "Enhorabuena por el compromiso. Hacéis que todo parezca fácil, hasta montar muebles juntos.",
            "Os deseo un compromiso feliz, unos preparativos tranquilos y una boda que se parezca a vosotros.",
            "Por la pregunta, por la respuesta y por todo lo que viene después.",
            "Nos ha encantado veros convertiros en un equipo. Enhorabuena, y mucho cariño.",
            "Que los preparativos sean fáciles, la lista de invitados corta y el matrimonio largo.",
            "Yo lo supe en la fiesta de vuestra casa nueva. Enhorabuena por hacerlo oficial.",
          ],
        },
        { type: "h3", text: "Cómo firmar una tarjeta de compromiso" },
        {
          type: "p",
          text: "Ajusta la despedida a lo cerca que estés. «Un abrazo enorme» o «Muy feliz por vosotros» para amigos íntimos y familia; «Con cariño» para casi todo el mundo; «Mis mejores deseos» o «Mi más sincera enhorabuena» para un compañero de trabajo o alguien a quien conoces poco. Firma con tu nombre, o con nombre y apellido en una tarjeta de grupo del trabajo.",
        },

        { type: "h2", text: "Felicitaciones de compromiso para tu mejor amiga o amigo" },
        {
          type: "p",
          text: "A tu mejor amiga o amigo escríbele lo que solo tú podrías: el momento en que supiste que su pareja era la buena, una frase sobre cómo era antes y una promesa que vayas a cumplir durante los preparativos. Puedes alargarte más que nadie y ser más personal, y conviene dar la bienvenida por su nombre a la persona con quien se casa.",
        },
        {
          type: "quote",
          text: "Mía, una vez me dijiste que sabrías que era de verdad cuando alguien te hiciera reír en un mal día. Llevo tres años viendo a Samuel hacerlo. Enhorabuena a los dos. Ya estoy preparando mi discurso.",
        },
        {
          type: "quote",
          text: "Te he acompañado en cuatro trabajos y en un invierno larguísimo en Lisboa, y nunca te había visto tan tranquila como con Jonás. Jonás, bienvenido a la familia que yo elegí.",
        },
        {
          type: "quote",
          text: "Enhorabuena, Ari. Para lo que haga falta este año, desde visitar fincas hasta calmarte a medianoche por la distribución de las mesas, cuenta conmigo.",
        },

        { type: "h2", text: "Felicitaciones de compromiso en familia: un hijo, una hija, una hermana o un sobrino" },
        {
          type: "p",
          text: "Desde la familia, una felicitación de compromiso tiene que hacer dos cosas: decirle a tu persona lo feliz que estás y dar la bienvenida a quien entra en la familia, por su nombre y por escrito. Lo segundo importa más de lo que parece. Un futuro yerno o una futura nuera que lee «nos alegra tanto que seas tú» lo recuerda.",
        },
        {
          type: "quote",
          text: "Daniel, te hemos visto convertirte en alguien que cumple lo que promete. Verte así de feliz es todo lo que deseábamos. Lea, nos alegra tanto que seas tú. Bienvenida a la familia. Con todo nuestro cariño",
        },
        {
          type: "quote",
          text: "Siempre quisimos que encontraras a alguien que te viera como te vemos nosotros. Entonces trajiste a Marcos a comer un domingo y fregó los platos sin que nadie se lo pidiera. Enhorabuena, cariño.",
        },
        {
          type: "quote",
          text: "No me creo que mi hermana pequeña se case. Priya, él tiene suerte y lo sabe. Tomás, suerte para seguirle el ritmo. Os quiero a los dos.",
        },
        {
          type: "quote",
          text: "Nico, antes te escondías debajo de la mesa en las comidas familiares, y ahora traes a alguien a sentarse con nosotros. Julia, nos alegra tanto que seas tú. Enhorabuena de parte de tu tía, que va a llorar en la boda seguro.",
        },
        {
          type: "p",
          text: "Si todavía no conoces bien a la nueva pareja, mejor algo cálido y corto que algo exagerado. «Bienvenida, Lea. Tenemos muchas ganas de conocerte mejor» es sincero y amable, y nadie espera más de una primera tarjeta.",
        },

        { type: "h2", text: "Felicitaciones de compromiso formales para un compañero de trabajo" },
        {
          type: "p",
          text: "Para un compañero de trabajo, una jefa o una pareja a la que conoces poco, basta con una o dos frases cálidas, los nombres que usarías en persona y nada de bromas sobre el matrimonio. Formal no tiene por qué ser rígido: un deseo concreto se lee mejor que un párrafo de felicitaciones.",
        },
        {
          type: "list",
          items: [
            "Enhorabuena por tu compromiso, Ana. Os deseo a los dos toda la felicidad.",
            "Mi más sincera enhorabuena a ti y a Daniel. Disfrutad cada minuto.",
            "De parte de todo el equipo: enhorabuena, y nuestros mejores deseos para el año que viene.",
            "Qué noticia tan bonita. Os deseo un compromiso feliz y unos preparativos sin sobresaltos.",
            "Enhorabuena, Ana. Ojalá los preparativos os dejen algún fin de semana tranquilo para los dos.",
          ],
        },
        {
          type: "tip",
          title: "En una tarjeta de grupo",
          text: "Escribe una frase y tu nombre, y deja sitio para los demás. A quien firma el último le toca la esquina.",
        },

        { type: "h2", text: "Felicitaciones de compromiso con humor, y las bromas que sobran" },
        {
          type: "p",
          text: "Una felicitación de compromiso con humor funciona cuando la broma va sobre la pareja o sobre ti, y cuando termina con algo sincero. Guarda las bromas para quien conoce tu sentido del humor, y olvídate de todo lo que sea el matrimonio como trampa, lo que cuesta la boda, los ex o lo que han tardado.",
        },
        {
          type: "list",
          items: [
            "Enhorabuena. Me alegro muchísimo, y me alivia un poco no tener que oír hablar nunca más de las aplicaciones de citas.",
            "Quiero darme las gracias a mí por presentaros. Discurso completo en la boda. Enhorabuena.",
            "O sea, que habéis aceptado aguantaros para siempre. Maravilloso. Os quiero a los dos.",
            "Yo ya tengo el modelito elegido. Enhorabuena, pareja.",
            "Lo de estar prometida te sienta genial. Y el anillo, ni te cuento. Qué alegría.",
          ],
        },
        {
          type: "p",
          text: "Las frases que sobran: «Ya era hora», «Mejor tú que yo», «¿Estás embarazada?», cualquier cosa sobre lo que cuesta una boda y cualquier broma sobre el tamaño del anillo. La pareja va a oír cada una de ellas una docena de veces esa semana, y ninguna mejora con la repetición.",
        },

        { type: "h2", text: "¿Se dice «enhorabuena» o «mis mejores deseos»?" },
        {
          type: "p",
          text: "Puedes decir las dos. La vieja norma de etiqueta en inglés reservaba la enhorabuena para el novio y los mejores deseos para la novia, porque felicitarla a ella daba a entender que había hecho bien en cazar marido. Hoy casi nadie conoce la norma y casi nadie se molesta, así que «enhorabuena a los dos» vale en cualquier tarjeta o mensaje.",
        },
        {
          type: "p",
          text: "Cuando le preguntaron a [Miss Manners, Judith Martin, en 1999](https://www.spokesman.com/stories/1999/jul/14/error-is-better-than-outright-rudeness/), respondió que la norma seguía vigente, que casi todo el mundo se la salta y que era poco probable que a una novia de hoy le ofendiera, porque oye cosas mucho peores, como «¡Ya era hora!» o «¿Estás embarazada?». Si la pareja es tradicional, o simplemente quieres acertar, «mis mejores deseos a los dos» es correcto con cualquier norma. Para dos novias o dos novios, la vieja norma no dice nada: escribe lo que dirías en voz alta.",
        },

        { type: "h2", text: "Qué decir si te has enterado tarde, o la última" },
        {
          type: "p",
          text: "Si te has enterado por las redes, semanas después o detrás de todo el mundo, no finjas que no, y no conviertas el mensaje en algo sobre ti. Di que te acabas de enterar, alégrate igual y pide que te cuenten la historia. Un mensaje tardío y cariñoso es mejor que ninguno, y mucho mejor que uno con retintín.",
        },
        {
          type: "quote",
          text: "Acabo de ver la noticia y siento llegar tarde. Me alegro muchísimo por los dos. ¿Cuándo me contáis cómo fue?",
        },
        {
          type: "quote",
          text: "Me he enterado por Sofía y quería decíroslo yo: enhorabuena. Dejadme invitaros a cenar para celebrarlo.",
        },
        {
          type: "quote",
          text: "Enhorabuena, y perdón por tardar en contestar. He estado toda la semana desconectada, y esto es lo mejor que me he encontrado al volver.",
        },
        {
          type: "p",
          text: "Enterarte más tarde no suele significar que te hayan dejado fuera. [El consejo del Emily Post Institute a los recién comprometidos](https://emilypost.com/advice/congratulationsyoure-engaged) es contárselo primero a los padres y a los hijos, si los hay, en persona o por teléfono, y después al resto de la familia y a los amigos íntimos. Enterarte después de sus padres es simplemente el orden en que viaja la noticia.",
        },

        { type: "h2", text: "¿Tarjeta de compromiso, regalo o las dos cosas?" },
        {
          type: "p",
          text: "Para casi todo el mundo, con una tarjeta basta. [La guía de Emily Post sobre regalos de compromiso](https://emilypost.com/advice/engagement-party-gifts) dice que antes no eran obligatorios ni se esperaban, y que hoy los amigos íntimos y la familia suelen hacer uno, con la noticia o en la fiesta. Que lo hagas depende de lo cerca que estés, de tu presupuesto y de la costumbre del lugar.",
        },
        {
          type: "p",
          text: "Si regalas algo, que sea pequeño: los ejemplos de Emily Post son un libro de cocina, un marco de fotos o una buena botella de vino. O convierte la felicitación en el regalo. Un [regalo digital](/gifts) se abre en su móvil con tus palabras, fotos de los dos y una canción, y llega a una pareja que vive en otra ciudad el mismo día que te enteras. Tres que encajan con un compromiso:",
        },
        {
          type: "template",
          slug: "the-toast",
          note: "Un brindis por el compromiso, en su móvil. Dos copas sobre una mesa a la luz de una vela: inclinan el móvil para servir, lo golpean una vez para brindar, tus fotos suben entre las burbujas y el menú se abre con tu mensaje. Sin sensor de inclinación, un botón para servir y otro para brindar hacen lo mismo.",
        },
        {
          type: "template",
          slug: "scratch-card",
          note: "Para una amiga a la que le encantan las sorpresas: una baraja de tarjetas de rascar, cada una con una foto de los dos y una frase, y tu enhorabuena en la última. Frotan el metalizado con el dedo.",
        },
        {
          type: "template",
          slug: "the-letter",
          note: "Para las palabras solas: un sello de lacre que rompen con un toque y, después, tu felicitación escrita a mano sobre un escritorio a la luz de una vela. {note:Gratis como nota corta de hasta 500 caracteres, suficiente para cualquier felicitación de arriba; la carta completa y las fotos vienen con «Hazlo especial», de pago único ([precios](/pricing)).|Gratis, con la carta entera y tus fotos como polaroids.}",
        },
        {
          type: "p",
          text: "Tienes más ideas para los meses que vienen en la [página de bodas](/occasions/wedding), y cuando llegue el día, [felicitaciones de boda](/blog/wedding-wishes) tiene la tarjeta para entonces.",
        },
      ],
      faq: [
        {
          q: "¿Cuál es el mejor mensaje para un compromiso?",
          a: "El mejor mensaje de compromiso nombra a los dos, dice algo cierto sobre ellos como pareja y mira hacia delante: «Nadia y Carlos, desde la primera cena os termináis las frases el uno al otro. Qué alegría. Tengo muchas ganas de la boda». Lo concreto gana a lo grandilocuente.",
        },
        {
          q: "¿Qué es una felicitación de compromiso corta?",
          a: "Una felicitación de compromiso corta es una frase que suena a ti: «Me alegro muchísimo por los dos», «La mejor noticia del año, enhorabuena» o «Por la pregunta, por la respuesta y por todo lo que viene después». En un mensaje, añade una pregunta sobre cómo fue la pedida.",
        },
        {
          q: "¿Cómo se felicita a alguien por su compromiso?",
          a: "Di «Enhorabuena, me alegro muchísimo por los dos» y después algo personal. La vieja norma de etiqueta en inglés reservaba la enhorabuena para el novio y los mejores deseos para la novia, pero Miss Manners explicó en 1999 que casi todo el mundo se la salta y que a la novia no suele importarle. «Mis mejores deseos a los dos» es correcto en cualquier caso.",
        },
        {
          q: "¿Qué escribir en una tarjeta de compromiso?",
          a: "Escribe de tres a cinco frases: tu reacción con los dos nombres, un recuerdo o algo que hayas notado de ellos juntos y un deseo para el año que empieza. Despídete con «Un abrazo enorme» para amigos íntimos, «Con cariño» para casi todo el mundo o «Mi más sincera enhorabuena» para un compañero.",
        },
        {
          q: "¿Qué se le dice a una pareja que se acaba de comprometer?",
          a: "Felicita a los dos y pregunta cómo fue: a casi todos los recién comprometidos les encanta contar la pedida. Deja para más adelante la fecha, el sitio y la lista de invitados, porque eso se lo van a preguntar toda la semana, y evita el «ya era hora» y las bromas sobre lo que cuesta.",
        },
      ],
    },
  },
};
