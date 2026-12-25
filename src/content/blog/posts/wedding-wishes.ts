import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "wedding-wishes",
  published: "2026-12-24",
  occasion: "wedding",
  templates: ["the-toast", "the-letter", "our-timeline"],
  content: {
    en: {
      title: "Wedding wishes: what to write in the card, by relationship",
      description: "Wedding wishes by how well you know the couple: a three-line formula, short, formal, funny and religious lines, what to write with money and how to sign.",
      keyword: "wedding wishes",
      lead: "A good wedding wish is two or three sentences: congratulate them both by name, say one true thing about the two of them, and wish them something specific for the life ahead. Below are wishes for a best friend, family, a coworker and a couple you barely know, short, formal, funny and religious lines, what to write with money, and how to sign off.",
      takeaways: [
        "Use three lines: congratulations with both names, one true thing about them, one specific wish.",
        "Match the tone to how well you know them: personal for close friends, short and warm for colleagues.",
        "Write their first names, not “Mr. and Mrs.”, unless you know which surname they're using.",
        "With money, say what it's for, never how much it is.",
        "Bring the card to the wedding, or send it to arrive around the day. A gift should reach them within three months.",
      ],
      body: [
        { type: "h2", text: "What to write in a wedding card: the three-line formula" },
        {
          type: "p",
          text: "A wedding wish works in three lines: congratulate both people by name, say one true thing you've noticed about them as a couple, and wish them one specific thing for the marriage. It fits any card, takes five minutes, and sounds like you, because the middle line can only come from someone who knows them.",
        },
        {
          type: "table",
          head: ["Line", "What goes in it", "Example"],
          rows: [
            ["1. Congratulations", "Both first names, and the words you'd say out loud", "“Priya and Sam, congratulations.”"],
            ["2. One true thing", "Something you've seen them do for each other", "“Watching Sam learn to cook without nuts so Priya could eat at his parents' house told me everything.”"],
            ["3. The wish", "Something specific, not just “happiness”", "“I hope you never run out of slow Sunday mornings.”"],
          ],
        },
        { type: "p", text: "Put together, it reads like this:" },
        {
          type: "quote",
          text: "Priya and Sam, congratulations. The night Sam learned three dishes without nuts so Priya could eat at his parents' house, I knew this was it. I hope you never run out of slow Sunday mornings. With love, Maya",
        },
        {
          type: "p",
          text: "A few rules keep it right. Write both names, even if you only know one of them well; a message meant for one half of the couple can go in a separate card. On the envelope, use their first names or “the newlyweds” rather than “Mr. and Mrs.” unless you know which surname they're using. Keep any advice positive, and leave out divorce jokes, exes and anything about how hard marriage is. If they've only just got engaged, [engagement wishes](/blog/engagement-wishes) has the lines for the news itself.",
        },
        { type: "h2", text: "Short wedding wishes for a card" },
        {
          type: "p",
          text: "A short wedding wish is one line that still sounds like you. It suits a group card, a gift tag, a card from someone who knows only one of the couple, or a comment under their wedding photos. Pick one below and add both names. If you have room for one more sentence, make it a memory. Lines that say “today” or thank them for having you are for a card written on the day, or a comment under the photos.",
        },
        {
          type: "list",
          items: [
            "So happy for you both. Today was perfect.",
            "Here's to the first of many dances.",
            "Congratulations, and thank you for letting us be there.",
            "You two make sense. Congratulations.",
            "We loved every minute of today. Here's to all the days after it.",
            "So glad you found each other.",
            "Best wishes for a long, happy, noisy life together.",
            "Here's to the two of you, and the home you'll make.",
          ],
        },
        { type: "h2", text: "Wedding wishes for a best friend" },
        {
          type: "p",
          text: "For a best friend, write the card nobody else could: name the moment you knew their partner was right, mention something from your years together, and welcome the person they're marrying. You can be longer and more personal than anyone else at the table, because you're the one who saw it all happen.",
        },
        {
          type: "quote",
          text: "Jess, I've known you through three cities and two terrible haircuts, and I've never seen you as calm as you are with Leo. Leo, thank you for making my best friend laugh at breakfast. Congratulations, both of you. I'll be at your door with wine on your first anniversary.",
        },
        {
          type: "quote",
          text: "Ten years ago you told me you'd never get married. I kept the text. Congratulations, Dan and Ali. I'm so glad you were wrong.",
        },
        {
          type: "quote",
          text: "Sara, you've been my person since we were eleven. Now you're someone else's person too, and I couldn't have picked better. Tom, welcome. Look after her; she'll look after you twice as well.",
        },
        {
          type: "p",
          text: "If you're also giving a speech, our [maid of honor speech](/blog/maid-of-honor-speech) and [best man speech](/blog/best-man-speech) guides have the structure and timings. Keep your best line for one or the other, so the card doesn't repeat what they heard at the reception.",
        },
        { type: "h2", text: "Wedding wishes for a sister, brother or other family" },
        {
          type: "p",
          text: "From family, a wedding wish can carry history: a memory from childhood, a welcome into the family for the new partner, and a word about what comes next. Parents can say they're proud, siblings can tease a little, and grandparents can pass on what their own marriage taught them. Always welcome the new person by name.",
        },
        {
          type: "quote",
          text: "Lucy, you made me play weddings in the garden every summer and always gave yourself the best dress. Today you finally wore it for real, and you were right to wait for Ben. Welcome to the family, Ben. You have no idea what you've signed up for, and we're delighted.",
          cite: "For a sister",
        },
        {
          type: "quote",
          text: "Tom, you've been bringing things home for us to meet since you were six, mostly stray dogs. Emma is by far the best thing you've ever brought home. Congratulations to you both.",
          cite: "For a brother",
        },
        {
          type: "quote",
          text: "We watched you grow into someone kind and brave, and today we watched you marry someone who is both of those too. We're so proud of you. Welcome to the family, Jordan.",
          cite: "From parents",
        },
        {
          type: "quote",
          text: "Fifty-one years with your grandfather taught me one thing: keep laughing at each other's jokes, even the old ones. Congratulations, my darlings.",
          cite: "From a grandparent",
        },
        { type: "h2", text: "Wedding wishes for a coworker or a couple you don't know well" },
        {
          type: "p",
          text: "For a coworker, a neighbor or a couple you know through one of them, keep it warm and short: congratulations, one honest line and a good wish. You don't need a shared memory. Something you've noticed, like how often they mention their partner, is enough, and nobody expects more than that from a colleague.",
        },
        {
          type: "quote",
          text: "Congratulations to you both. Wishing you a wonderful day and a very happy life together.",
        },
        {
          type: "quote",
          text: "Ana, you've talked about this wedding since March and never once run out of ideas. I hope the day was everything you planned. Congratulations to you and Marco.",
        },
        {
          type: "quote",
          text: "From all of us at work: congratulations, and enjoy the honeymoon. We'll look after the inbox.",
        },
        {
          type: "quote",
          text: "We've only just met, but it's clear how loved you both are. Thank you for having me today, and congratulations.",
          cite: "From a plus-one",
        },
        { type: "h2", text: "Formal wedding wishes" },
        {
          type: "p",
          text: "A formal wedding wish suits a boss, a client, a friend of your parents or a very traditional wedding. Write full sentences, use both names, skip the jokes and the nicknames, and sign with your full name. Warm is still allowed: formal means careful, not cold, and one sincere sentence lifts the whole card.",
        },
        {
          type: "list",
          items: [
            "Dear Elena and James, please accept our warmest congratulations on your marriage.",
            "It was a pleasure to celebrate with you both. We wish you many happy years together.",
            "With every good wish to you both for a long and contented marriage.",
          ],
        },
        { type: "h2", text: "Funny wedding wishes that won't offend anyone" },
        {
          type: "p",
          text: "A funny wedding wish teases the couple about something harmless that everyone knows, like running late, a shared obsession or who controls the thermostat, and then ends warmly. Keep it kind. Divorce jokes, ball-and-chain lines and anything about exes read badly in a card that gets kept for years, so leave them out.",
        },
        {
          type: "list",
          items: [
            "Congratulations on finding the one person who laughs at your jokes. Please don't let them stop.",
            "May your Wi-Fi be strong and your arguments about the thermostat brief.",
            "You've officially found someone to share the blame for losing the keys.",
            "Wishing you a lifetime of love and an equal share of the duvet.",
            "Marriage: finally, someone to split dessert with, whether you asked or not.",
          ],
        },
        {
          type: "p",
          text: "One test before you write it in: if either set of grandparents would wince reading it, pick another line.",
        },
        { type: "h2", text: "Religious wedding wishes" },
        {
          type: "p",
          text: "Religious wedding wishes work best when you share the couple's faith or know it matters to them. Keep the wish about the two of them, then add a blessing, a prayer or a verse they would choose themselves. If you're not sure where they stand, a warm wish without the religious line is always safe.",
        },
        {
          type: "quote",
          text: "May God bless your marriage and keep you close to each other and to Him. Congratulations, Grace and David.",
        },
        {
          type: "quote",
          text: "We're praying for you both as you start this life together. “Love is patient, love is kind” (1 Corinthians 13:4). We've seen both in you.",
        },
        {
          type: "quote",
          text: "Mazel tov, Rachel and Josh. May your home always be full of laughter, good food and open doors.",
        },
        { type: "h2", text: "What can I say instead of congratulations?" },
        {
          type: "p",
          text: "Instead of “congratulations”, write “best wishes”, “so happy for you both”, “here's to you two” or simply “we love you”. All of them work for either partner. You may still hear an old etiquette rule that you congratulate the groom and offer the bride best wishes. Few couples notice now, but “best wishes” sidesteps it entirely.",
        },
        {
          type: "p",
          text: "The formal word is *felicitations*. [Merriam-Webster](https://www.merriam-webster.com/dictionary/felicitation) traces it through French to the Late Latin *felicitare*, to make happy, which is a fair description of what a good card does. A few more ways in:",
        },
        {
          type: "list",
          items: [
            "Best wishes to you both.",
            "So happy for the two of you.",
            "Here's to you, today and every day after.",
            "What a day. What a couple.",
            "We love you both. Welcome to married life.",
          ],
        },
        { type: "h2", text: "What to write with a gift of money" },
        {
          type: "p",
          text: "With cash, a bank transfer or a gift card, write the wish first and the gift second, in one line that says what it's for and never how much: “for the honeymoon”, or “towards the first thing you choose for your home together”. The card is what they'll reread; the amount is between you and them.",
        },
        {
          type: "quote",
          text: "Congratulations, Mia and Joe. Please spend this on something for your home that you'll both see every day, and think of us when you argue about where it goes.",
        },
        {
          type: "quote",
          text: "For the honeymoon: one dinner somewhere with a view, on us. Best wishes, the Carters.",
        },
        {
          type: "p",
          text: "Timing matters too. [The Emily Post Institute](https://emilypost.com/advice/choosing-a-wedding-gift) calls the idea that you have a year to send a wedding gift a rumor: it says to send it soon after the invitation arrives or, at the outside, within three months of the wedding, and that a gift of money goes to the couple with a personal note. If you're going, bring the card with you: many receptions have a box or table for cards.",
        },
        { type: "h2", text: "How to sign a wedding card" },
        {
          type: "p",
          text: "Sign a wedding card with a closing that matches how close you are, then your name, plus your partner's or children's names if the card is from all of you. “With love” suits family and close friends; “Warmest wishes” suits colleagues and acquaintances. Use your full name if the couple might know two people called Sam.",
        },
        {
          type: "table",
          head: ["Who you are to them", "Sign-offs that fit"],
          rows: [
            ["Family and close friends", "With love · All our love · Love you both"],
            ["Friends", "Warmly · Big hugs · So much love"],
            ["Colleagues and acquaintances", "Warmest wishes · With best wishes · Every happiness"],
            ["A card from a family", "Love from Ana, Rui and the twins"],
          ],
        },
        { type: "h2", text: "When you can't make it to the wedding" },
        {
          type: "p",
          text: "If you can't attend, say so in one line without a long apology, then write the wish as you'd have said it in person. Send the card so it arrives before the day or close to it. A message waiting for them the morning after, when they finally sit down, means more than one lost in the pile.",
        },
        {
          type: "quote",
          text: "We're so sorry to miss it, and we'll be raising a glass to you at seven wherever we are. Congratulations, Leah and Chris. Send us every photo.",
        },
        {
          type: "p",
          text: "If you'd like them to have your words on their phones, with your photos of them over the years and a song, send the wish as a [digital gift](/gifts). Each template below has a free live demo. [The Toast](/templates/the-toast) and [Our Timeline](/templates/our-timeline) are a one-time {price:single} each, and a paid gift can be set to open at a time you choose in their time zone, so it opens the morning after the wedding.",
        },
        {
          type: "template",
          slug: "the-toast",
          note: "Built for a wedding. Two glasses on a candlelit table: they tilt the phone to pour, knock it once to clink, your photos rise in the bubbles, and the menu card opens into your wish. Without a tilt sensor, a pour button and a clink button do the same.",
        },
        {
          type: "template",
          slug: "the-letter",
          note: "For the words alone: a wax seal they break with a tap, then your wish written out by hand on a candle-lit desk. {note:Free as a short note of up to 500 characters, enough for any wish above; the full letter and photos come with “Make it special”, paid once ([prices](/pricing)).|Free, with the whole letter and your photos as polaroids.}",
        },
        {
          type: "template",
          slug: "our-timeline",
          note: "For family or an old friend: a road that draws itself as they scroll, with a photo and a short label at each milestone, from the day they met to the wedding. It ends on “…and it's only the beginning” or your own closing line, with an optional countdown to their first anniversary.",
        },
        {
          type: "p",
          text: "The [wedding page](/occasions/wedding) has more ideas for the day, and when their first anniversary comes round, our [happy anniversary wishes](/blog/happy-anniversary-wishes) pick up where this card leaves off.",
        },
      ],
      faq: [
        {
          q: "What is the best message for a wedding couple?",
          a: "The best message congratulates both people by name, says one true thing about them as a couple, and wishes them something specific: “Priya and Sam, congratulations. Watching you two cook together is my favorite thing. I hope you never run out of slow Sundays.” Three lines are enough.",
        },
        {
          q: "What do I write in a wedding card for a couple?",
          a: "Write congratulations with both first names, one line about something you've seen them do for each other, and a specific wish for their marriage, then sign off with a closing that matches how close you are. If you know only one of them, a warm line and a good wish are plenty.",
        },
        {
          q: "How do you wish someone well for their wedding?",
          a: "Say you're happy for them, then wish them something concrete rather than general: slow Sunday mornings, a home full of friends, or a lifetime of laughing at the same jokes. “So happy for you both. Here's to all the days after this one” works for anyone.",
        },
        {
          q: "What can I say instead of congratulations for a wedding?",
          a: "Try “best wishes to you both”, “so happy for the two of you”, “here's to you two” or “we love you both”. Under an old etiquette rule, you congratulated the groom and offered the bride best wishes, so “best wishes” is the choice that suits everyone.",
        },
        {
          q: "How do you congratulate a newly married couple?",
          a: "In person, a hug and “congratulations, it was a beautiful day” is enough. In a card or message, use both names, one true line about them and a specific wish. If you send money or a gift, add a line saying what it's for, and send it within three months.",
        },
      ],
    },
    es: {
      title: "Felicitaciones de boda: qué escribir en la tarjeta",
      description: "Felicitaciones de boda según lo cerca que estés de los novios: tres frases que funcionan, mensajes formales, graciosos y religiosos, el dinero y cómo firmar.",
      keyword: "felicitaciones de boda",
      lead: "Una buena felicitación de boda cabe en dos o tres frases: felicita a los dos por su nombre, di algo verdadero sobre ellos como pareja y deséales algo concreto para lo que viene. Aquí tienes felicitaciones para tu mejor amiga o amigo, la familia, un compañero de trabajo y una pareja a la que apenas conoces, frases cortas, formales, graciosas y religiosas, qué escribir con el dinero y cómo firmar.",
      takeaways: [
        "Usa tres frases: la felicitación con los dos nombres, algo verdadero sobre ellos y un deseo concreto.",
        "Ajusta el tono a vuestra relación: personal con los amigos íntimos, breve y cálido con los compañeros.",
        "Escribe sus nombres de pila en el sobre; «a los novios» también vale.",
        "Con dinero, di para qué es, nunca cuánto.",
        "Lleva la tarjeta a la boda o envíala para que llegue en torno a ese día. El regalo, como mucho en los tres meses siguientes.",
      ],
      body: [
        { type: "h2", text: "Cómo escribir una felicitación de boda: la fórmula de tres frases" },
        {
          type: "p",
          text: "Una felicitación de boda funciona en tres frases: felicita a los dos por su nombre, di algo verdadero que hayas visto en ellos como pareja y deséales una cosa concreta para su matrimonio. Vale para cualquier tarjeta, se escribe en cinco minutos y suena a ti, porque la frase del medio solo puede escribirla alguien que los conoce.",
        },
        {
          type: "table",
          head: ["Frase", "Qué va dentro", "Ejemplo"],
          rows: [
            ["1. La felicitación", "Los dos nombres y las palabras que dirías en voz alta", "«Lucía y Javier, enhorabuena.»"],
            ["2. Algo verdadero", "Algo que les hayas visto hacer el uno por el otro", "«Ver a Javier aprender a cocinar sin frutos secos para que Lucía pudiera comer en casa de sus padres me lo dijo todo.»"],
            ["3. El deseo", "Algo concreto, no solo «felicidad»", "«Ojalá nunca os falten domingos sin prisa.»"],
          ],
        },
        { type: "p", text: "Todo junto queda así:" },
        {
          type: "quote",
          text: "Lucía y Javier, enhorabuena. La noche en que Javier aprendió tres platos sin frutos secos para que Lucía pudiera cenar en casa de sus padres, supe que lo vuestro iba en serio. Ojalá nunca os falten domingos sin prisa. Con cariño, Marta",
        },
        {
          type: "p",
          text: "Unas cuantas reglas lo dejan bien. Escribe los dos nombres aunque solo conozcas bien a uno; si quieres decirle algo solo a uno de los dos, mejor en otra tarjeta. En el sobre, sus nombres de pila o «a los novios». Si das un consejo, que sea positivo, y deja fuera los chistes de divorcios, los ex y cualquier cosa sobre lo duro que es el matrimonio. Si se acaban de prometer, [felicitaciones de compromiso](/blog/engagement-wishes) tiene las frases para la noticia.",
        },
        { type: "h2", text: "Felicitaciones de boda cortas para la tarjeta" },
        {
          type: "p",
          text: "Una felicitación de boda corta es una sola frase que sigue sonando a ti. Sirve para una tarjeta de grupo, la etiqueta de un regalo, una tarjeta de alguien que solo conoce a uno de los novios o un comentario bajo sus fotos de la boda. Elige una, añade los dos nombres y, si te cabe otra frase, que sea un recuerdo. Las que dicen «hoy» o dan las gracias por la invitación son para una tarjeta escrita el mismo día o un comentario bajo las fotos.",
        },
        {
          type: "list",
          items: [
            "Qué felices estamos por vosotros. Hoy ha sido perfecto.",
            "Por el primero de muchos bailes.",
            "Enhorabuena, y gracias por dejarnos estar ahí.",
            "Lo vuestro tiene todo el sentido del mundo. Enhorabuena.",
            "Hemos disfrutado cada minuto de hoy. Por todos los días que vienen después.",
            "Qué alegría que os encontrarais.",
            "Que tengáis una vida juntos larga, feliz y ruidosa.",
            "Por vosotros dos y por la casa que vais a hacer vuestra.",
          ],
        },
        { type: "h2", text: "Felicitaciones de boda para tu mejor amiga o amigo" },
        {
          type: "p",
          text: "Para tu mejor amiga o amigo, escribe la tarjeta que nadie más podría escribir: el momento en que supiste que su pareja era la buena, algo de vuestros años juntos y una bienvenida para la persona con la que se casa. Puedes alargarte y ponerte más personal que nadie, porque tú lo viste todo desde el principio.",
        },
        {
          type: "quote",
          text: "Paula, te conozco desde hace tres ciudades y dos cortes de pelo horribles, y nunca te he visto tan tranquila como con Leo. Leo, gracias por hacer reír a mi mejor amiga en el desayuno. Enhorabuena a los dos. En vuestro primer aniversario me presento en vuestra puerta con una botella de vino.",
        },
        {
          type: "quote",
          text: "Hace diez años me dijiste que tú no te casabas nunca. Guardé el mensaje. Enhorabuena, Dani y Ali. Qué alegría que te equivocaras.",
        },
        {
          type: "quote",
          text: "Sara, eres mi persona desde que teníamos once años. Ahora también eres la persona de alguien, y no podría haber elegido mejor. Tomás, bienvenido. Cuídala; ella te cuidará el doble.",
        },
        {
          type: "p",
          text: "Si además vas a dar un discurso, nuestras guías del [discurso de boda para una amiga](/blog/maid-of-honor-speech) y del [discurso de boda para un amigo](/blog/best-man-speech) tienen la estructura y los tiempos. Guarda tu mejor frase para uno de los dos sitios, para que la tarjeta no repita lo que ya oyeron en el banquete.",
        },
        { type: "h2", text: "Felicitaciones de boda para una hermana, un hermano u otro familiar" },
        {
          type: "p",
          text: "Desde la familia, una felicitación de boda puede llevar historia: un recuerdo de la infancia, una bienvenida a la familia para la nueva pareja y unas palabras sobre lo que viene. Los padres pueden decir que están orgullosos, los hermanos pueden meterse un poco con los novios y los abuelos pueden contar qué les enseñó su propio matrimonio. Da siempre la bienvenida a la persona nueva por su nombre.",
        },
        {
          type: "quote",
          text: "Clara, todos los veranos me obligabas a jugar a las bodas en el jardín y siempre te quedabas el mejor vestido. Hoy por fin lo has llevado de verdad, y has hecho bien en esperar a Pablo. Bienvenido a la familia, Pablo. No sabes dónde te has metido, y estamos encantados.",
          cite: "Para una hermana",
        },
        {
          type: "quote",
          text: "Álex, desde los seis años nos traes cosas a casa para que las conozcamos, sobre todo perros callejeros. Elena es, con diferencia, lo mejor que has traído nunca. Enhorabuena a los dos.",
          cite: "Para un hermano",
        },
        {
          type: "quote",
          text: "Te vimos crecer hasta ser alguien bueno y valiente, y hoy te hemos visto casarte con alguien que también lo es. Estamos muy orgullosos de ti. Bienvenido a la familia, Jorge.",
          cite: "De los padres",
        },
        {
          type: "quote",
          text: "Cincuenta y un años con tu abuelo me han enseñado una cosa: seguid riéndoos de los chistes del otro, aunque sean los de siempre. Enhorabuena, mis niños.",
          cite: "De una abuela",
        },
        { type: "h2", text: "Felicitaciones de boda para un compañero de trabajo o una pareja que conoces poco" },
        {
          type: "p",
          text: "Para un compañero de trabajo, un vecino o una pareja que conoces a través de uno de los dos, mejor algo cálido y breve: la enhorabuena, una frase sincera y un buen deseo. No hace falta un recuerdo compartido. Basta con algo que hayas notado, como lo mucho que habla de su pareja, y nadie espera más de un compañero.",
        },
        {
          type: "quote",
          text: "Enhorabuena a los dos. Os deseamos un día precioso y una vida juntos muy feliz.",
        },
        {
          type: "quote",
          text: "Ana, llevas hablando de esta boda desde marzo y nunca te han faltado ideas. Espero que el día haya sido todo lo que planeaste. Enhorabuena a ti y a Marco.",
        },
        {
          type: "quote",
          text: "De parte de todo el equipo: enhorabuena y disfrutad de la luna de miel. Nosotros nos ocupamos del correo.",
        },
        {
          type: "quote",
          text: "Acabamos de conocernos, pero se nota lo mucho que os quiere todo el mundo. Gracias por invitarme hoy, y enhorabuena.",
          cite: "De un acompañante",
        },
        { type: "h2", text: "Felicitaciones de boda formales" },
        {
          type: "p",
          text: "Una felicitación de boda formal va bien para un jefe, un cliente, un amigo de tus padres o una boda muy tradicional. Escribe frases completas, pon los dos nombres, deja fuera los chistes y los apodos, y firma con nombre y apellido. Formal no quiere decir frío: una frase sincera basta para que la tarjeta no parezca de compromiso.",
        },
        {
          type: "list",
          items: [
            "Queridos Elena y Jaime: recibid nuestra más sincera enhorabuena por vuestro matrimonio.",
            "Ha sido un placer celebrar este día con vosotros. Os deseamos muchos años de felicidad.",
            "Con nuestros mejores deseos para un matrimonio largo y feliz.",
          ],
        },
        { type: "h2", text: "Felicitaciones de boda graciosas que no ofenden a nadie" },
        {
          type: "p",
          text: "Una felicitación de boda graciosa se mete con los novios por algo inofensivo que todo el mundo conoce, como llegar tarde, una obsesión compartida o quién manda en el termostato, y termina con cariño. Que sea amable. Los chistes de divorcios, lo de «se acabó la libertad» y cualquier cosa sobre los ex quedan fatal en una tarjeta que se guarda años, así que fuera.",
        },
        {
          type: "list",
          items: [
            "Enhorabuena por encontrar a la única persona que se ríe de tus chistes. No dejes que pare.",
            "Que el wifi vaya rápido y las discusiones por el termostato duren poco.",
            "Por fin tenéis con quién repartir la culpa cuando se pierden las llaves.",
            "Os deseamos toda una vida de amor y un reparto justo del edredón.",
            "El matrimonio: por fin alguien con quien compartir el postre, lo hayas pedido o no.",
          ],
        },
        {
          type: "p",
          text: "Una prueba antes de escribirla: si te imaginas a alguna de las abuelas poniendo mala cara al leerla, elige otra frase.",
        },
        { type: "h2", text: "Felicitaciones de boda religiosas" },
        {
          type: "p",
          text: "Las felicitaciones de boda religiosas funcionan mejor cuando compartes la fe de los novios o sabes que es importante para ellos. Que el deseo hable de los dos y, después, añade una bendición, una oración o un versículo que ellos mismos elegirían. Si no sabes bien cómo lo viven, un deseo cariñoso sin la frase religiosa nunca falla.",
        },
        {
          type: "quote",
          text: "Que Dios bendiga vuestro matrimonio y os mantenga unidos entre vosotros y con Él. Enhorabuena, Marta y David.",
        },
        {
          type: "quote",
          text: "Rezamos por vosotros en esta vida que empezáis juntos. «El amor es paciente, es bondadoso» (1 Corintios 13, 4). Hemos visto las dos cosas en vosotros.",
        },
        {
          type: "quote",
          text: "Mazel tov, Raquel y Josué. Que vuestra casa esté siempre llena de risas, buena comida y puertas abiertas.",
        },
        { type: "h2", text: "¿Qué decir en vez de «felicidades» en una boda?" },
        {
          type: "p",
          text: "En vez de «felicidades», escribe «enhorabuena», «que seáis muy felices», «qué alegría veros así», «por vosotros» o, sin más, «os queremos». Todas valen para los dos novios. «Que seáis muy felices» es lo que más se oye a la salida de una boda, y escrito queda igual de bien.",
        },
        {
          type: "p",
          text: "La palabra *felicitar* viene de lejos. El [diccionario Merriam-Webster](https://www.merriam-webster.com/dictionary/felicitation) (en inglés) remonta su pariente inglés, *felicitation*, al latín tardío *felicitare*, hacer feliz, que es justo lo que hace una buena tarjeta. Algunas formas más de empezar:",
        },
        {
          type: "list",
          items: [
            "Que seáis muy, muy felices.",
            "Qué contentos estamos por vosotros dos.",
            "Por vosotros, hoy y todos los días que vienen.",
            "Menudo día. Menuda pareja.",
            "Os queremos. Bienvenidos a la vida de casados.",
          ],
        },
        { type: "h2", text: "Qué escribir si regalas dinero" },
        {
          type: "p",
          text: "Si regalas dinero, en sobre, por transferencia o con una tarjeta regalo, escribe primero el deseo y después el regalo, en una frase que diga para qué es y nunca cuánto: «para la luna de miel» o «para lo primero que elijáis juntos para casa». La tarjeta es lo que van a releer; la cantidad queda entre vosotros.",
        },
        {
          type: "quote",
          text: "Enhorabuena, Inés y Carlos. Gastadlo en algo para casa que veáis los dos todos los días, y acordaos de nosotros cuando discutáis dónde ponerlo.",
        },
        {
          type: "quote",
          text: "Para la luna de miel: una cena en algún sitio con vistas, invitamos nosotros. Un abrazo enorme, los Ortega.",
        },
        {
          type: "p",
          text: "El momento también cuenta. [El Emily Post Institute](https://emilypost.com/advice/choosing-a-wedding-gift) (en inglés) llama rumor a la idea de que tienes un año para hacer el regalo de boda: aconseja enviarlo poco después de recibir la invitación o, como mucho, en los tres meses siguientes a la boda, y dice que el dinero se entrega a los novios con una nota personal. Si vas a la boda, lleva la tarjeta contigo: el sobre se suele dar en el banquete.",
        },
        { type: "h2", text: "Cómo firmar una tarjeta de boda" },
        {
          type: "p",
          text: "Firma una tarjeta de boda con una despedida que encaje con vuestra relación, luego tu nombre y, si la tarjeta es de todos, el de tu pareja o tus hijos. «Con todo nuestro cariño» va bien con la familia y los amigos íntimos; «Con nuestros mejores deseos», con compañeros y conocidos. Pon el apellido si los novios conocen a dos Saras.",
        },
        {
          type: "table",
          head: ["Quién eres para ellos", "Despedidas que encajan"],
          rows: [
            ["Familia y amigos íntimos", "Con todo nuestro cariño · Os queremos · Un beso enorme"],
            ["Amigos", "Un abrazo fuerte · Con mucho cariño · Besos a los dos"],
            ["Compañeros y conocidos", "Con nuestros mejores deseos · Un saludo muy cariñoso · Que seáis muy felices"],
            ["Una tarjeta de toda la familia", "Con cariño, Ana, Rui y los mellizos"],
          ],
        },
        { type: "h2", text: "Si no puedes ir a la boda" },
        {
          type: "p",
          text: "Si no puedes ir, dilo en una frase, sin disculpas largas, y escribe el deseo como lo habrías dicho en persona. Envía la tarjeta para que llegue antes del día o muy cerca de él. Un mensaje que los espera la mañana después, cuando por fin pueden sentarse, vale más que uno perdido en el montón.",
        },
        {
          type: "quote",
          text: "Sentimos muchísimo no poder estar, y a las siete levantaremos una copa por vosotros estemos donde estemos. Enhorabuena, Lea y Cristian. Mandadnos todas las fotos.",
        },
        {
          type: "p",
          text: "Si quieres que tengan tus palabras en el móvil, con tus fotos de ellos a lo largo de los años y una canción, envía la felicitación como [regalo digital](/gifts). Cada plantilla de abajo tiene una demo gratis. [El brindis](/templates/the-toast) y [Nuestra línea del tiempo](/templates/our-timeline) cuestan {price:single} cada una, con un solo pago, y un regalo de pago se puede programar para que se abra a la hora que elijas en su zona horaria, así que puede abrirse la mañana después de la boda.",
        },
        {
          type: "template",
          slug: "the-toast",
          note: "Hecha para una boda. Dos copas sobre una mesa a la luz de una vela: inclinan el móvil para servir, lo golpean una vez para brindar, tus fotos suben entre las burbujas y el menú se abre con tu felicitación. Sin sensor de inclinación, un botón para servir y otro para brindar hacen lo mismo.",
        },
        {
          type: "template",
          slug: "the-letter",
          note: "Para las palabras solas: un sello de lacre que rompen con un toque y, después, tu felicitación escrita a mano sobre un escritorio a la luz de una vela. {note:Gratis como nota corta de hasta 500 caracteres, suficiente para cualquier felicitación de arriba; la carta completa y las fotos vienen con «Hazlo especial», de pago único ([precios](/pricing)).|Gratis, con la carta entera y tus fotos como polaroids.}",
        },
        {
          type: "template",
          slug: "our-timeline",
          note: "Para la familia o un amigo de siempre: un camino que se dibuja mientras deslizan, con una foto y una etiqueta corta en cada hito, desde el día en que se conocieron hasta la boda. Termina en «…y esto solo es el principio» o en tu propia frase final, con una cuenta atrás opcional hasta su primer aniversario.",
        },
        {
          type: "p",
          text: "En la [página de bodas](/occasions/wedding) tienes más ideas para el día, y cuando llegue su primer aniversario, nuestras [felicitaciones de aniversario](/blog/happy-anniversary-wishes) siguen donde lo deja esta tarjeta.",
        },
      ],
      faq: [
        {
          q: "¿Cuál es el mejor mensaje para unos novios?",
          a: "El mejor mensaje felicita a los dos por su nombre, dice algo verdadero sobre ellos como pareja y les desea algo concreto: «Lucía y Javier, enhorabuena. Veros cocinar juntos es lo que más me gusta del mundo. Ojalá nunca os falten domingos sin prisa.» Con tres frases basta.",
        },
        {
          q: "¿Qué se escribe en una tarjeta de boda?",
          a: "La enhorabuena con los dos nombres, una frase sobre algo que les hayas visto hacer el uno por el otro y un deseo concreto para su matrimonio, y después una despedida que encaje con vuestra relación. Si solo conoces a uno, una frase cariñosa y un buen deseo son más que suficientes.",
        },
        {
          q: "¿Cómo se le desea lo mejor a alguien que se casa?",
          a: "Dile que te alegras por él o por ella y deséale algo concreto en vez de algo general: domingos sin prisa, una casa llena de amigos o toda una vida riéndose de los mismos chistes. «Qué alegría veros así. Por todos los días que vienen» vale para cualquiera.",
        },
        {
          q: "¿Qué puedo decir en vez de «felicidades» en una boda?",
          a: "Prueba con «enhorabuena», «que seáis muy felices», «qué alegría veros así», «por vosotros» u «os queremos». Todas valen para los dos novios, y «que seáis muy felices» es la que mejor queda escrita a mano.",
        },
        {
          q: "¿Cómo se felicita a unos recién casados?",
          a: "En persona, un abrazo y «enhorabuena, ha sido un día precioso» es suficiente. En una tarjeta o un mensaje, usa los dos nombres, una frase verdadera sobre ellos y un deseo concreto. Si regalas dinero o algo más, añade para qué es y entrégalo en los tres meses siguientes.",
        },
      ],
    },
  },
};
