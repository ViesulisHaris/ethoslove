import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "gift-tag-messages",
  published: "2026-12-31",
  occasion: "just-because",
  templates: ["the-letter", "fortune-cookie"],
  content: {
    en: {
      title: "What to write on a gift tag: short lines for any gift",
      description: "What to write on a gift tag: the three-part shape, short messages by occasion and person, funny ones, lines for money or homemade gifts, and how to sign.",
      keyword: "what to write on a gift tag",
      lead: "On a gift tag, write their name, one short line about them or the gift, and your name: \"To Sam. For the long drive home. Love, Mia.\" Five to fifteen words is plenty, because a tag is read in the second before the paper comes off. Below are lines by occasion and by person, funny ones, what to write on money and homemade gifts, and how to sign for a couple or a family.",
      takeaways: [
        "The shape: their name, one short line, then \"Love\" or \"From\" and your name.",
        "Five to fifteen words. Anything longer belongs in a card under the ribbon or a note inside.",
        "The best line points at the gift: why you chose it, or when to open it.",
        "At a wedding or a party, write your full name, so they know whom to thank.",
      ],
      body: [
        { type: "h2", text: "How to write a gift tag: the three parts" },
        {
          type: "p",
          text: "A gift tag needs three things: who it's for, one short line, and who it's from. The names do the practical work, above all in a pile of presents, and the line does the rest. Write \"To Ana\" or just \"Ana\", one sentence about her or the gift, then \"Love, Tom\". That's a finished tag.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Their name.** \"To Dad\", \"For Ana\", or a nickname only the two of you use. Under a tree or on a wedding table, the name is how the present finds its person.",
            "**One line.** A wish (\"Happy birthday\"), a reason (\"For all the early trains\") or an instruction (\"Open this one first\"). Pick one. Three in a row is a card squeezed onto a tag.",
            "**Your name.** \"Love, Tom\", \"From Tom\" or \"From all of us at number 12\". At a wedding or a party, write your full name: the couple will open dozens of presents later and want to know whom to thank.",
          ],
        },
        {
          type: "p",
          text: "The line that points at the gift is the one people remember. \"Happy birthday\" tells them what day it is. \"For the train to work, so you stop borrowing my headphones\" tells them you were paying attention.",
        },
        {
          type: "quote",
          text: "To Grandad. For the vegetable patch you let me dig up every summer. Love, Lily.",
        },
        {
          type: "p",
          text: "A line as personal as Lily's can feel like a risk, and it's worth writing anyway. In a study published in the *Journal of Consumer Psychology*, [Julian Givi and Jeff Galak found](https://www.eurekalert.org/news-releases/734216) that people give sentimental gifts less often than recipients would like, because givers see the personal choice as a gamble. A personal line on a tag is the smallest version of that gamble, and the odds are better than they feel.",
        },
        { type: "h2", text: "How long should a gift tag message be?" },
        {
          type: "p",
          text: "Keep a gift tag message to five to fifteen words: one line plus the names fits a normal tag in handwriting someone can read. If you have more to say, write a card and slide it under the ribbon, or put a note inside the box, where it's found after the paper comes off. The tag introduces, the card talks.",
        },
        {
          type: "table",
          head: ["Where it goes", "How much fits", "Example"],
          rows: [
            ["A small tag on a ribbon", "Names and three to six words", "\"Ana. Open on the 25th. Tom.\""],
            ["A folded tag or a small card", "Names and one sentence", "\"For the long drive home, with all your songs on it. Love, Mia.\""],
            ["A card under the ribbon", "Two to four lines", "The tag line, plus one memory or a plan"],
            ["A tag on a bottle's neck", "Names and a few words", "\"For the first night in the new place.\""],
            ["A gift bag", "Names, a line, and a warning if it's fragile", "\"Happy birthday, Jo. Glass inside: carry it upright.\""],
            ["The inside cover of a book", "Names, a line and the date", "\"For Sam, who will love chapter four. From Ruth, December 2026.\""],
          ],
        },
        {
          type: "p",
          text: "Date the book. A book gets kept and lent for years, and the inscription is how someone finds out, decades later, who gave it and when.",
        },
        { type: "h2", text: "Short gift tag messages for any gift" },
        {
          type: "p",
          text: "When the tag is tiny, or you don't know them well enough for a private joke, a short general line fits between the two names. These work on almost any present, for almost anyone, and each one still says a little more than \"Enjoy\".",
        },
        {
          type: "list",
          items: [
            "\"Saw this and thought of you.\"",
            "\"You've earned this.\"",
            "\"Just because.\"",
            "\"I hope you love it as much as I think you will.\"",
            "\"Use it, don't save it.\"",
            "\"For a rainy day.\"",
          ],
        },
        { type: "h2", text: "Gift tag messages by occasion" },
        {
          type: "p",
          text: "For an occasion, start from the day and add one detail about the person. A birthday tag can carry the age or a joke about it, a Christmas tag a wish or an instruction, a wedding tag both your full names and a line for the two of them. Borrow these as they are, or change one word and make them yours:",
        },
        { type: "h3", text: "Birthday" },
        {
          type: "list",
          items: [
            "\"Happy 30th, Sam. Open this before the cake, not after.\"",
            "\"For the year you finally learn to cook. Happy birthday. Love, Grandma and Grandad.\"",
            "\"Happy birthday to the only person who still sends me postcards.\"",
            "\"For Leo, aged 7 and three quarters.\"",
          ],
        },
        {
          type: "p",
          text: "For the card that goes with it, our [birthday card ideas](/blog/birthday-card-ideas) give whole messages by person.",
        },
        { type: "h3", text: "Christmas and Three Kings' Day gift tag messages" },
        {
          type: "list",
          items: [
            "\"Merry Christmas, Ana. Open this one last.\"",
            "\"To Dad. Merry Christmas. Batteries included this time.\"",
            "\"Happy Christmas from the one who wrapped this at 1 a.m.\"",
            "\"To Maya, from Santa. You were good. Mostly.\"",
          ],
        },
        {
          type: "p",
          text: "Where presents arrive on 6 January from the Three Kings, as in many Spanish-speaking families, the tag can come from Melchior, Caspar or Balthazar instead: \"For Lucía, who left the best shoes out. From the Kings.\" For the card itself, our guide to [what to write in a Christmas card](/blog/what-to-write-in-a-christmas-card) has lines for everyone on the list.",
        },
        { type: "h3", text: "Wedding and engagement" },
        {
          type: "list",
          items: [
            "\"To Priya and Dan. For the first dinner in your new kitchen. With love, Ruth and Joe Okafor.\"",
            "\"Congratulations, both of you. For a lifetime of Sunday mornings. Love, Hannah Lee.\"",
            "\"For the bride and groom, from the table that danced the longest.\"",
          ],
        },
        {
          type: "p",
          text: "A wedding tag needs your surname even if you think they'll know: there may be two Ruths. The longer wish goes in the card, and our [wedding wishes](/blog/wedding-wishes) have plenty.",
        },
        { type: "h3", text: "Anniversary and Valentine's Day" },
        {
          type: "list",
          items: [
            "\"Five years. Still my favourite person to sit in traffic with.\"",
            "\"To you, for every coffee you brought me before I was awake. Happy anniversary.\"",
            "\"Be mine. Again. Happy Valentine's Day.\"",
          ],
        },
        {
          type: "p",
          text: "For a Valentine's present, if you want the card too, here's [what to write in a Valentine's card](/blog/what-to-write-in-a-valentines-card) at every stage.",
        },
        { type: "h3", text: "Thank you, new home, new baby, graduation" },
        {
          type: "list",
          items: [
            "**Thank you:** \"Thank you for feeding the cat for two weeks. She likes you more now.\"",
            "**New home:** \"For your first night in the new place. Welcome home.\"",
            "**New baby:** \"For the smallest person in the house, and for the two tired ones too.\"",
            "**Graduation:** \"For the next chapter. We're so proud of you. Love, Grandma.\"",
          ],
        },
        { type: "h2", text: "Gift tag messages for your partner, family and friends" },
        {
          type: "p",
          text: "When you know the person well, write the thing only you know: the nickname, the joke, the reason you chose this. A tag to a partner can be close and a little private, one to a coworker should read fine in front of the whole office. Here are lines for each, ready to borrow or bend:",
        },
        {
          type: "quote",
          text: "To you. For every Sunday you let me sleep in. All my love, J.",
        },
        {
          type: "list",
          items: [
            "**To your partner:** \"For our next trip. You pick where.\"",
            "**To your mother:** \"To the woman who taught me to wrap presents properly. Look how well it went.\"",
            "**To your father:** \"For the garage you'll pretend not to need. Love, Kate.\"",
            "**To a sister or brother:** \"Happy birthday. I know what you got me last year. This is revenge.\"",
            "**To your best friend:** \"To Jo. For twenty years of voice notes. Love, Mel.\"",
            "**To a coworker:** \"Thanks for covering every Friday in March. Merry Christmas from Chris.\"",
            "**To a teacher:** \"Thank you for a year of patience. From Maya and her family.\"",
            "**To a child:** \"To Theo. Do not shake. (Okay, shake a little.)\"",
          ],
        },
        {
          type: "p",
          text: "Use the name you call them at home: \"Mum\" or \"Mom\", \"Grandma\" or \"Nana\". A tag in the family's own words reads as yours. If you're still choosing what goes inside, our [digital gifts](/gifts) are sorted by who they're for.",
        },
        { type: "h2", text: "Funny gift tag messages" },
        {
          type: "p",
          text: "A funny gift tag works when the joke is about the gift, the wrapping or the two of you, and stays kind. Keep it to one line, keep teasing for people who'll laugh, and add \"Love\" and your name so the joke lands warm.",
        },
        {
          type: "list",
          items: [
            "\"I wrapped this myself. Please be gentle with your feedback.\"",
            "\"It's not socks. (It's socks.)\"",
            "\"Open with low expectations. Thank me later.\"",
            "\"Return policy: you're stuck with it, and with me.\"",
            "\"This took me eleven minutes to wrap and three months to choose.\"",
            "\"Not to be opened until you've said something nice about my wrapping.\"",
            "\"Warning: contains a gift.\"",
          ],
        },
        {
          type: "p",
          text: "A joke needs a real word under it on anything bigger than a small present. On your partner's main present, \"It's not socks\" works on the outside if the card inside says what you mean.",
        },
        { type: "h2", text: "What to write on a tag for money, a gift card or something homemade" },
        {
          type: "p",
          text: "Money and gift cards need a line that says what it's for, so it doesn't read like a payment: \"For the trip in June\" or \"For books, as many as this buys\". A homemade gift needs the opposite, a line that says what it is and how to use it, so nobody leaves your jam in a cupboard wondering:",
        },
        {
          type: "list",
          items: [
            "**Money:** \"For the first round of the honeymoon. Congratulations, both of you.\"",
            "**A gift card:** \"For the shoes you keep looking at and not buying. Go on.\"",
            "**Homemade food:** \"Plum jam from the tree in the garden. Keep it in the fridge once it's open.\"",
            "**A plant:** \"Water on Sundays. It forgives most things, like you.\"",
            "**Something secondhand or vintage:** \"Older than both of us, and I thought of you the second I saw it.\"",
            "**A late present:** \"Late, but chosen properly. Happy birthday for last week.\"",
            "**From a group:** \"From everyone in the office\" won't do. List every name, or put a card inside that everyone signed.",
          ],
        },
        {
          type: "tip",
          title: "Signing for more than one person",
          text: "As a couple, either name can go first. The usual habit is that whoever is closer to them goes first. As a family, list the adults, then the children (\"Love, Priya, Dan, Ava and Theo\"), or sign as \"the Garcias\", with no apostrophe. Let children write their own names if they can, however wobbly.",
        },
        { type: "h2", text: "How to write and attach a gift tag so it survives" },
        {
          type: "p",
          text: "Write the tag before you wrap, while the table is clear and you can still check how their name is spelled. Use a fine permanent pen on shiny tags so the ink doesn't smear, tie the tag through the ribbon rather than taping it to the paper, and put it on top, where it's seen before the present is picked up.",
        },
        {
          type: "list",
          items: [
            "**For a pile under the tree:** write names large enough to read from the sofa. People hunt for their own name first.",
            "**For Santa's or the Kings' presents:** use different paper and different handwriting, or write with your other hand. Children check.",
            "**For several children:** give each child a colour of paper, and you won't need to read a single tag on the morning.",
            "**For a present that travels:** tape a second label with both names inside the box, in case the tag comes off on the way.",
          ],
        },
        {
          type: "p",
          text: "Wrapping as we know it is younger than it looks. [Kansas City's public radio station KCUR](https://www.kcur.org/arts-life/2017-12-15/100-years-ago-holiday-presents-didnt-always-look-great-but-kansas-citys-hallmark-fixed-that) tells how the Hall brothers, out of tissue paper in their shop at Christmas 1917, sold decorated French envelope liners as wrapping instead. The paper has changed every December since, and the tag's job hasn't: telling everyone whose present is whose.",
        },
        { type: "h2", text: "When the tag isn't enough room" },
        {
          type: "p",
          text: "When a tag is too small for what you mean, keep the tag short and send the rest somewhere they can open it. A card under the ribbon is the classic answer. Another is a printed QR code on the tag that opens a letter, a song or your voice on their phone, which works well for a gift that has to wait in a pile.",
        },
        {
          type: "p",
          text: "Our [QR code gift ideas](/blog/qr-code-gift-ideas) cover where to hide the code and what to write beside it. You can make that letter on Ethos, where a [digital gift](/gifts) goes out as a link or a printable QR code and opens on their phone, with no app to install. Two templates fit what a tag starts:",
        },
        {
          type: "template",
          slug: "the-letter",
          note: "For the part that didn't fit on the tag. They tap to break a wax seal, the letter unfolds on a candle-lit desk, your words appear in handwriting, and your photos drop in as polaroids. Print its QR code on the tag itself. {note:Free as a short note of up to 500 characters, which is a lot of gift tags. The full letter and photos come with \"Make it special\", paid once ([prices](/pricing)).|Free with the whole letter and your photos.}",
        },
        {
          type: "template",
          slug: "fortune-cookie",
          note: "Short lines like the ones above, one to a cookie. They tap a cookie, it cracks in two, and a paper slip slides out with a line you wrote: from three to twenty of them, up to 140 characters each, some with a photo, plus their lucky numbers. The last cookie holds your message. Our [fortune cookie messages](/blog/fortune-cookie-messages) have lines to fill it. Premium.",
        },
      ],
      faq: [
        {
          q: "What do you write on a gift tag?",
          a: "Write the person's name, one short line, and your name. The line can be a wish (\"Happy birthday\"), a reason you chose the gift (\"For the long drive home\") or an instruction (\"Open this one last\"). Five to fifteen words is enough, and anything longer goes in a card.",
        },
        {
          q: "Do you write \"to\" and \"from\" on a gift tag?",
          a: "You can, and many printed tags have the words already. Between people who are close, \"Love\" or \"With love\" before your name is warmer than \"From\", and \"To\" can go: \"Ana. Open on the 25th. Love, Tom.\" For work or a wedding, \"From\" with your full name is clearer.",
        },
        {
          q: "How do you sign a gift tag from a couple or a family?",
          a: "A couple signs with both first names in either order, usually with the one closer to the person first. A family lists the adults, then the children, or signs as \"the Garcias\" with no apostrophe. At a wedding, add the surname so the couple knows exactly whom to thank.",
        },
        {
          q: "What do you write on a gift tag for a wedding?",
          a: "Write both names of the couple, one short wish, and your full name: \"To Priya and Dan. For the first dinner in your new kitchen. With love, Ruth and Joe Okafor.\" The couple opens their gifts later and writes thank-you notes from the tags, so the names matter more than the wish.",
        },
      ],
    },
    es: {
      title: "Dedicatorias para regalos: frases cortas para la etiqueta",
      description: "Dedicatorias para regalos: cómo escribir la etiqueta en tres partes, frases cortas por ocasión y persona, divertidas, para dinero o algo casero, y cómo firmar.",
      keyword: "dedicatorias para regalos",
      lead: "En la etiqueta de un regalo, escribe su nombre, una frase corta sobre esa persona o sobre el regalo, y tu nombre: «Para Sam, para que el viaje de vuelta se haga corto. Te quiere, Mía». Bastan de cinco a quince palabras, porque una etiqueta se lee en el segundo antes de romper el papel. Aquí tienes dedicatorias para regalos por ocasión y por persona, divertidas, para dinero y regalos caseros, y cómo firmar en pareja o en familia.",
      takeaways: [
        "La forma: su nombre, una frase corta y luego «Un beso» o «De» y tu nombre.",
        "De cinco a quince palabras. Lo que sea más largo va en una tarjeta bajo el lazo o en una nota dentro.",
        "La mejor frase apunta al regalo: por qué lo elegiste o cuándo abrirlo.",
        "En una boda o una fiesta, pon tu nombre completo, para que sepan a quién dar las gracias.",
      ],
      body: [
        { type: "h2", text: "Cómo escribir una dedicatoria para un regalo: las tres partes" },
        {
          type: "p",
          text: "La etiqueta de un regalo necesita tres cosas: para quién es, una frase corta y de quién viene. Los nombres hacen el trabajo práctico, sobre todo en un montón de paquetes, y la frase hace el resto. Escribe «Para Ana» o solo «Ana», una frase sobre ella o el regalo, y luego «Un beso, Tomás». Ya está.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Su nombre.** «Para papá», «Para Ana» o un apodo que solo usáis vosotros. Bajo el árbol o en la mesa de regalos de una boda, el nombre es lo que hace que el paquete llegue a su dueño.",
            "**Una frase.** Un deseo («Feliz cumpleaños»), un motivo («Por todos los trenes de las siete») o una instrucción («Abre este primero»). Elige una. Tres seguidas son una tarjeta metida a presión en una etiqueta.",
            "**Tu nombre.** «Un beso, Tomás», «De Tomás» o «De todos los del cuarto B». En una boda o una fiesta, pon tu nombre completo: los novios abrirán decenas de regalos después y querrán saber a quién dar las gracias.",
          ],
        },
        {
          type: "p",
          text: "La frase que apunta al regalo es la que se recuerda. «Feliz cumpleaños» le dice qué día es. «Para el tren al trabajo, y así dejas de quitarme los auriculares» le dice que le prestas atención.",
        },
        {
          type: "quote",
          text: "Para el abuelo. Por el huerto que me dejabas destrozar cada verano. Te quiere, Lucía.",
        },
        {
          type: "p",
          text: "Una frase tan personal como la de Lucía puede parecer un riesgo, y merece la pena escribirla igual. En un estudio publicado en el *Journal of Consumer Psychology*, [Julian Givi y Jeff Galak comprobaron](https://www.eurekalert.org/news-releases/734216) que la gente regala cosas sentimentales menos a menudo de lo que querrían quienes las reciben, porque quien regala ve la elección personal como una apuesta. Una frase personal en la etiqueta es la versión más pequeña de esa apuesta, y sale bien más veces de lo que parece.",
        },
        { type: "h2", text: "¿Qué longitud debe tener una dedicatoria para un regalo?" },
        {
          type: "p",
          text: "Bastan de cinco a quince palabras: una frase y los nombres caben en una etiqueta normal con letra que se pueda leer. Si tienes más que decir, escribe una tarjeta y métela bajo el lazo, o deja una nota dentro de la caja, donde aparezca al quitar el papel. La etiqueta presenta, la tarjeta habla.",
        },
        {
          type: "table",
          head: ["Dónde va", "Cuánto cabe", "Ejemplo"],
          rows: [
            ["Una etiqueta pequeña en el lazo", "Nombres y de tres a seis palabras", "«Ana. Ábrelo el día 25. Tomás.»"],
            ["Una etiqueta doblada o una tarjetita", "Nombres y una frase", "«Para el viaje largo de vuelta, con todas tus canciones. Un beso, Mía.»"],
            ["Una tarjeta bajo el lazo", "De dos a cuatro líneas", "La frase de la etiqueta, más un recuerdo o un plan"],
            ["Una etiqueta en el cuello de una botella", "Nombres y pocas palabras", "«Para la primera noche en la casa nueva.»"],
            ["Una bolsa de regalo", "Nombres, una frase y un aviso si es frágil", "«Feliz cumpleaños, Jo. Hay cristal dentro: llévala recta.»"],
            ["La primera página de un libro", "Nombres, una frase y la fecha", "«Para Sam, que va a disfrutar del capítulo cuatro. De Ruth, diciembre de 2026.»"],
          ],
        },
        {
          type: "p",
          text: "Pon la fecha en el libro. Un libro se guarda y se presta durante años, y la dedicatoria es lo que cuenta, décadas después, quién lo regaló y cuándo.",
        },
        { type: "h2", text: "Dedicatorias cortas para cualquier regalo" },
        {
          type: "p",
          text: "Si la etiqueta es diminuta o no tienes tanta confianza como para una broma privada, una frase corta y general cabe entre los dos nombres. Estas sirven para casi cualquier regalo y casi cualquier persona, y cada una dice algo más que «Que lo disfrutes».",
        },
        {
          type: "list",
          items: [
            "«Lo vi y pensé en ti.»",
            "«Te lo has ganado.»",
            "«Porque sí.»",
            "«Ojalá te guste tanto como creo.»",
            "«Para usarlo, no para guardarlo.»",
            "«Para un día de lluvia.»",
          ],
        },
        { type: "h2", text: "Dedicatorias para regalos por ocasión" },
        {
          type: "p",
          text: "Para una ocasión, parte del día y añade un detalle de la persona. La etiqueta de un cumpleaños puede llevar la edad o una broma sobre ella, la de Navidad un deseo o una instrucción, la de una boda vuestros nombres completos y una frase para los dos. Cópialas tal cual o cambia una palabra y hazlas tuyas:",
        },
        { type: "h3", text: "Cumpleaños" },
        {
          type: "list",
          items: [
            "«Feliz 30 cumpleaños, Sam. Ábrelo antes de la tarta, no después.»",
            "«Para el año en que por fin aprendes a cocinar. Feliz cumpleaños. Un beso, los abuelos.»",
            "«Feliz cumpleaños a la única persona que todavía me manda postales.»",
            "«Para Leo, que tiene 7 años y tres cuartos.»",
          ],
        },
        {
          type: "p",
          text: "Para la tarjeta que lo acompaña, nuestras [ideas para tarjetas de cumpleaños](/blog/birthday-card-ideas) tienen mensajes enteros para cada persona.",
        },
        { type: "h3", text: "Dedicatorias para regalos de Navidad y Reyes" },
        {
          type: "list",
          items: [
            "«Feliz Navidad, Ana. Abre este el último.»",
            "«Para papá. Feliz Navidad. Esta vez lleva pilas.»",
            "«Feliz Navidad de parte de quien envolvió esto a la una de la mañana.»",
            "«Para Maya, de Papá Noel. Te has portado bien. Casi siempre.»",
          ],
        },
        {
          type: "p",
          text: "Si en casa los regalos llegan el 6 de enero, como en muchas familias de habla hispana, la etiqueta puede venir de Melchor, Gaspar o Baltasar: «Para Lucía, que dejó los mejores zapatos en la ventana. De los Reyes». Para la tarjeta en sí, nuestra guía de [qué escribir en una tarjeta de Navidad](/blog/what-to-write-in-a-christmas-card) tiene frases para toda la lista.",
        },
        { type: "h3", text: "Boda y compromiso" },
        {
          type: "list",
          items: [
            "«Para Priya y Dani. Para la primera cena en vuestra cocina nueva. Con cariño, Ruth y Joel Okafor.»",
            "«Enhorabuena a los dos. Por toda una vida de domingos por la mañana. Un beso, Hana Lee.»",
            "«Para los novios, de la mesa que más bailó.»",
          ],
        },
        {
          type: "p",
          text: "La etiqueta de una boda necesita tu apellido aunque creas que lo sabrán: puede haber dos Ruth. El deseo largo va en la tarjeta, y nuestras [felicitaciones de boda](/blog/wedding-wishes) tienen muchos.",
        },
        { type: "h3", text: "Aniversario y San Valentín" },
        {
          type: "list",
          items: [
            "«Cinco años. Sigues siendo mi persona favorita para estar en un atasco.»",
            "«Para ti, por cada café que me traes antes de que me despierte. Feliz aniversario.»",
            "«¿Quieres ser mi San Valentín? Otra vez.»",
          ],
        },
        {
          type: "p",
          text: "Si el regalo es de San Valentín y quieres también la tarjeta, aquí tienes [qué escribir en una tarjeta de San Valentín](/blog/what-to-write-in-a-valentines-card) en cada etapa.",
        },
        { type: "h3", text: "Agradecimiento, casa nueva, bebé, graduación" },
        {
          type: "list",
          items: [
            "**Para dar las gracias:** «Gracias por dar de comer a la gata dos semanas. Ahora te quiere más a ti.»",
            "**Casa nueva:** «Para vuestra primera noche en la casa nueva. Bienvenidos a casa.»",
            "**Bebé:** «Para la persona más pequeña de la casa, y para las dos cansadas también.»",
            "**Graduación:** «Para lo que viene ahora. Estamos muy orgullosos de ti. Un beso, la abuela.»",
          ],
        },
        { type: "h2", text: "Dedicatorias para regalos a tu pareja, tu familia y tus amigos" },
        {
          type: "p",
          text: "Cuando conoces bien a la persona, escribe lo que solo sabes tú: el apodo, la broma, el motivo por el que lo elegiste. La etiqueta para tu pareja puede ser íntima y un poco privada, la de un compañero de trabajo tiene que poder leerse delante de toda la oficina. Aquí tienes frases para cada uno, para copiar o adaptar:",
        },
        {
          type: "quote",
          text: "Para ti. Por cada domingo que me dejas dormir hasta tarde. Te quiero, J.",
        },
        {
          type: "list",
          items: [
            "**A tu pareja:** «Para nuestro próximo viaje. Eliges tú el sitio.»",
            "**A tu madre:** «Para quien me enseñó a envolver regalos como es debido. Mira qué bien me ha salido.»",
            "**A tu padre:** «Para el taller que vas a fingir que no necesitas. Un beso, Carla.»",
            "**A tu hermana o tu hermano:** «Feliz cumpleaños. Sé lo que me regalaste el año pasado. Esto es mi venganza.»",
            "**A tu mejor amiga o amigo:** «Para Jo. Por veinte años de audios. Un beso, Mel.»",
            "**A un compañero de trabajo:** «Gracias por cubrirme todos los viernes de marzo. Feliz Navidad, de Cris.»",
            "**A un profesor:** «Gracias por un año de paciencia. De Maya y su familia.»",
            "**A un niño:** «Para Teo. No lo agites. (Vale, agítalo un poco.)»",
          ],
        },
        {
          type: "p",
          text: "Usa el nombre que le das en casa: «mamá» o «mami», «abuela» o «yaya». Una etiqueta con las palabras de la familia suena a ti. Si todavía estás eligiendo qué va dentro, nuestros [regalos digitales](/gifts) están ordenados por persona.",
        },
        { type: "h2", text: "Dedicatorias divertidas para regalos" },
        {
          type: "p",
          text: "Una dedicatoria divertida funciona cuando la broma va del regalo, del envoltorio o de vosotros dos, y es amable. Que sea una sola frase, guarda las pullas para quien se vaya a reír, y añade «Un beso» y tu nombre para que la broma llegue con cariño.",
        },
        {
          type: "list",
          items: [
            "«Lo he envuelto yo. Sé amable con tus comentarios.»",
            "«No son calcetines. (Son calcetines.)»",
            "«Ábrelo con pocas expectativas. Luego me lo agradeces.»",
            "«Política de devoluciones: te lo quedas, y a mí también.»",
            "«Tardé once minutos en envolverlo y tres meses en elegirlo.»",
            "«No abrir hasta que digas algo bonito de cómo lo he envuelto.»",
            "«Atención: contiene un regalo.»",
          ],
        },
        {
          type: "p",
          text: "Una broma necesita algo de verdad debajo cuando el regalo es importante. En el regalo principal para tu pareja, «No son calcetines» funciona por fuera si la tarjeta de dentro dice lo que sientes.",
        },
        { type: "h2", text: "Qué escribir en un regalo de dinero, una tarjeta regalo o algo casero" },
        {
          type: "p",
          text: "El dinero y las tarjetas regalo necesitan una frase que diga para qué son, para que no parezca un pago: «Para el viaje de junio» o «Para libros, todos los que salgan». Un regalo casero necesita lo contrario, una frase que diga qué es y cómo se usa, para que nadie deje tu mermelada en un armario preguntándose qué hacer con ella:",
        },
        {
          type: "list",
          items: [
            "**Dinero:** «Para la primera ronda de la luna de miel. Enhorabuena a los dos.»",
            "**Una tarjeta regalo:** «Para esas zapatillas que miras y nunca compras. Venga.»",
            "**Comida casera:** «Mermelada de ciruela del árbol del jardín. Guárdala en la nevera cuando la abras.»",
            "**Una planta:** «Riégala los domingos. Perdona casi todo, como tú.»",
            "**Algo de segunda mano o antiguo:** «Es más viejo que nosotros dos, y pensé en ti en cuanto lo vi.»",
            "**Un regalo que llega tarde:** «Tarde, pero bien elegido. Felicidades con una semana de retraso.»",
            "**De un grupo:** «De todos los de la oficina» no basta. Pon todos los nombres, o mete dentro una tarjeta firmada por todos.",
          ],
        },
        {
          type: "tip",
          title: "Firmar entre varios",
          text: "En pareja, cualquiera de los dos nombres puede ir primero. Lo habitual es que vaya primero quien tenga más relación con esa persona. En familia, pon primero a los adultos y luego a los niños («Un beso, Priya, Dani, Ava y Teo»), o firma como «los García». Deja que los niños escriban su nombre si saben, aunque tiemble la letra.",
        },
        { type: "h2", text: "Cómo escribir y poner la etiqueta para que aguante" },
        {
          type: "p",
          text: "Escribe la etiqueta antes de envolver, con la mesa despejada y tiempo para comprobar cómo se escribe su nombre. Usa un rotulador fino permanente en las etiquetas brillantes para que la tinta no se corra, átala al lazo en vez de pegarla al papel con celo, y ponla arriba, donde se vea antes de coger el paquete.",
        },
        {
          type: "list",
          items: [
            "**Para un montón bajo el árbol:** escribe los nombres grandes, que se lean desde el sofá. Todo el mundo busca primero el suyo.",
            "**Para los regalos de Papá Noel o de los Reyes:** usa otro papel y otra letra, o escribe con la otra mano. Los niños se fijan.",
            "**Para varios niños:** dale a cada uno un color de papel, y esa mañana no tendrás que leer ni una etiqueta.",
            "**Para un regalo que viaja:** pega una segunda etiqueta con los dos nombres dentro de la caja, por si la de fuera se cae por el camino.",
          ],
        },
        {
          type: "p",
          text: "El papel de regalo tal y como lo conocemos es más joven de lo que parece. [KCUR, la radio pública de Kansas City](https://www.kcur.org/arts-life/2017-12-15/100-years-ago-holiday-presents-didnt-always-look-great-but-kansas-citys-hallmark-fixed-that), cuenta que los hermanos Hall se quedaron sin papel de seda en su tienda en la Navidad de 1917 y vendieron en su lugar forros decorados de sobres franceses para envolver. Desde entonces el papel cambia cada diciembre, y el trabajo de la etiqueta sigue siendo el mismo: que cada uno sepa qué paquete es suyo.",
        },
        { type: "h2", text: "Cuando no cabe en la etiqueta" },
        {
          type: "p",
          text: "Cuando lo que quieres decir no cabe en una etiqueta, deja la etiqueta corta y manda el resto a un sitio donde pueda abrirlo. La respuesta clásica es una tarjeta bajo el lazo. Otra es un código QR impreso en la etiqueta que abre una carta, una canción o tu voz en su móvil, y va muy bien para un regalo que tiene que esperar en un montón.",
        },
        {
          type: "p",
          text: "Nuestras [ideas de regalos con código QR](/blog/qr-code-gift-ideas) explican dónde esconder el código y qué escribir al lado. Puedes hacer esa carta en Ethos, donde un [regalo digital](/gifts) se envía como enlace o como código QR para imprimir y se abre en su móvil, sin instalar ninguna app. Dos plantillas encajan con lo que empieza una etiqueta:",
        },
        {
          type: "template",
          slug: "the-letter",
          note: "Para lo que no cupo en la etiqueta. Toca para romper un sello de lacre, la carta se despliega sobre un escritorio a la luz de una vela, tus palabras aparecen escritas a mano y tus fotos caen como polaroids. Imprime su código QR en la propia etiqueta. {note:Gratis como nota corta de hasta 500 caracteres, que son muchas etiquetas. La carta completa y las fotos vienen con «Hazlo especial», de pago único ([precios](/pricing)).|Gratis con la carta completa y tus fotos.}",
        },
        {
          type: "template",
          slug: "fortune-cookie",
          note: "Frases cortas como las de arriba, una en cada galleta. Toca una galleta, se parte en dos y sale una tira de papel con una frase escrita por ti: de tres a veinte, de hasta 140 caracteres cada una, algunas con foto, más sus números de la suerte. La última galleta guarda tu mensaje. Nuestros [mensajes para galletas de la fortuna](/blog/fortune-cookie-messages) tienen frases para llenarla. Premium.",
        },
      ],
      faq: [
        {
          q: "¿Qué se escribe en la etiqueta de un regalo?",
          a: "Escribe el nombre de la persona, una frase corta y tu nombre. La frase puede ser un deseo («Feliz cumpleaños»), el motivo por el que lo elegiste («Para el viaje largo de vuelta») o una instrucción («Abre este el último»). Bastan de cinco a quince palabras, y lo que sea más largo va en una tarjeta.",
        },
        {
          q: "¿Hay que poner «para» y «de» en la etiqueta?",
          a: "Puedes, y muchas etiquetas impresas ya lo traen. Entre gente cercana, «Un beso» o «Con cariño» antes de tu nombre es más cálido que «De», y el «Para» puede ir fuera: «Ana. Ábrelo el día 25. Un beso, Tomás». En el trabajo o en una boda, «De» con tu nombre completo es más claro.",
        },
        {
          q: "¿Cómo se firma un regalo en pareja o en familia?",
          a: "Una pareja firma con los dos nombres en cualquier orden, normalmente primero el de quien tiene más relación con esa persona. Una familia pone a los adultos y luego a los niños, o firma como «los García». En una boda, añade el apellido para que los novios sepan exactamente a quién dar las gracias.",
        },
        {
          q: "¿Qué dedicatoria se pone en un regalo de boda?",
          a: "Escribe los nombres de los dos novios, un deseo corto y tu nombre completo: «Para Priya y Dani. Para la primera cena en vuestra cocina nueva. Con cariño, Ruth y Joel Okafor». Los novios abren los regalos después y escriben los agradecimientos a partir de las etiquetas, así que los nombres importan más que el deseo.",
        },
      ],
    },
  },
};
