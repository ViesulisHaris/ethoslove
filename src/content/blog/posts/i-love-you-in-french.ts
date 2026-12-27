import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "i-love-you-in-french",
  published: "2026-12-10",
  updated: "2026-12-27",
  occasion: "just-because",
  templates: ["the-letter", "xoxo", "passport"],
  content: {
    en: {
      title: "I love you in French: je t'aime, and what changes it",
      description: "I love you in French is je t'aime. How to say it, why je t'aime bien means less, how to reply, French pet names, and short love lines with their meaning.",
      keyword: "i love you in french",
      lead: "I love you in French is *je t'aime*, said zhuh-TEM. It's the romantic one: add *bien* or *beaucoup* and it shrinks to \"I like you\", which is the trap most learners fall into. Below: how to pronounce it, what *je t'adore* really means, how to answer it, the pet names that go with it, and short French lines for a letter, each with its meaning.",
      takeaways: [
        "*Je t'aime* (zhuh-TEM) is \"I love you\" to a partner, and also to your child or your parents.",
        "Adding *bien* or *beaucoup* makes it weaker: *je t'aime bien* means \"I like you\".",
        "*Je t'adore* sounds bigger in English but is usually the lighter one in French.",
        "Answer with *moi aussi* or *je t'aime aussi*. Never *moi non plus*: that's \"me neither\".",
      ],
      body: [
        { type: "h2", text: "How to say I love you in French" },
        {
          type: "p",
          text: "Say *je t'aime*: \"I love you\" to the person you're with. *Je* is \"I\", *t'* is short for *te*, \"you\", and *aime* comes from the verb *aimer*, to love. To say it to more than one person at once, such as both your parents, it becomes *je vous aime*. Everything else in this post is a way to strengthen, soften or answer it.",
        },
        {
          type: "table",
          head: ["French", "Say it like", "What it means"],
          rows: [
            ["Je t'aime.", "zhuh TEM", "I love you."],
            ["Je vous aime.", "zhuh voo-ZEM", "I love you (to more than one person)."],
            ["Je suis amoureux de toi. / Je suis amoureuse de toi.", "zhuh swee-zah-moo-RUH / -RUHZ duh TWAH", "I'm in love with you. (A man says amoureux, a woman amoureuse.)"],
            ["Je t'aime de tout mon cœur.", "zhuh TEM duh too mohn KUR", "I love you with all my heart."],
            ["Je t'aime tellement. / Je t'aime fort.", "zhuh TEM tel-MAHN / zhuh TEM FOR", "I love you so much. / I love you lots. (Not beaucoup: that weakens it.)"],
            ["Je t'aime à la folie.", "zhuh TEM ah lah foh-LEE", "I'm crazy about you."],
            ["Tu me manques.", "tew muh MAHNK", "I miss you."],
            ["Je pense à toi.", "zhuh PAHNSS ah TWAH", "I'm thinking of you."],
            ["Je ne t'aime pas. / Je ne t'aime plus.", "zhuh nuh TEM PAH / zhuh nuh TEM PLEW", "I don't love you. / I don't love you any more."],
          ],
        },
        {
          type: "p",
          text: "Before you write *tu me manques*, know that it works backwards: word for word it says \"you are missing to me\". So \"I miss you\" is *tu me manques*, and *je te manque* means \"you miss me\". Swapping the two is the most common slip in a French love note, and the one a French speaker will spot first.",
        },
        { type: "h2", text: "How to pronounce je t'aime" },
        {
          type: "p",
          text: "Say it as two beats, zhuh-TEM, with the stress on the second. The *j* is the soft sound in the middle of \"measure\", not the j in \"jump\". The *e* of *je* is short and light, and *t'aime* sounds like \"tem\". In dictionary symbols it's /ʒə tɛm/. Practise it slowly three times, then once at normal speed.",
        },
        {
          type: "list",
          items: [
            "**The final e of aime is silent.** It's one syllable, \"tem\", never \"teh-may\".",
            "**Don't stop between the words.** The *t'* belongs to *aime*, so it's *zhuh-TEM*, not *zhuh-tuh-EM*.",
            "**In quick speech** the *je* shrinks to a soft \"zh\" or \"sh\", and *je t'aime* comes out close to \"shtem\". Say it the slow way: it's clearer and nobody will mind.",
            "**In a text**, some French speakers write *jtm*, the letters of *je t'aime*. It's casual, for messages between people who already say it.",
          ],
        },
        { type: "h2", text: "Je t'aime, je t'aime bien, je t'adore: what each one means" },
        {
          type: "p",
          text: "*Je t'aime* on its own is the strong, romantic one. Add *bien* or *beaucoup* and it gets weaker, not stronger: *je t'aime bien* means \"I like you\" and *je t'aime beaucoup* means \"I like you a lot\". The verb *aimer* means both to like and to love, so the plain form carries the most weight.",
        },
        {
          type: "p",
          text: "[Lawless French](https://www.lawlessfrench.com/expressions/je-taime/), the reference site run by the French teacher Laura K. Lawless, puts it simply: *aimer* can mean to like or to love, so context decides, and *bien* is how you make it clear the feeling is platonic. Here's the ladder, from warm to serious:",
        },
        {
          type: "table",
          head: ["French", "What it really says", "Say it to"],
          rows: [
            ["Je t'aime bien.", "I like you.", "A friend, a colleague you get on with. To a partner, it's a cold shower."],
            ["Je t'aime beaucoup.", "I like you a lot. I'm very fond of you.", "A close friend."],
            ["Je t'adore.", "I adore you, I think you're great.", "Friends and family, warmly. Lighter than it sounds."],
            ["Tu me plais.", "I'm attracted to you. I like you that way.", "Someone you're starting to date."],
            ["Je t'aime.", "I love you.", "Your partner, your child, your parents."],
            ["Je suis amoureux / amoureuse de toi.", "I'm in love with you.", "Your partner, when you want no doubt at all."],
          ],
        },
        {
          type: "p",
          text: "*Je t'adore* is where English speakers go wrong. It looks like the bigger word, but the English-language French newspaper [The Connexion](https://www.connexionfrance.com/magazine/aimer-adorer-kiffer-understand-the-language-of-love-in-france/104518) explains that *adorer* shows fondness for people and things without a romantic undertone: it's closer to \"I really like you\", or a big thank-you. Say *je t'adore* to a friend who drove you to the airport. Say *je t'aime* to the person you'd drive to the airport at 4am.",
        },
        {
          type: "p",
          text: "French children learn the scale with a daisy, pulling a petal for each step: *il m'aime un peu, beaucoup, passionnément, à la folie, pas du tout*. He loves me a little, a lot, passionately, madly, not at all. It's the French \"he loves me, he loves me not\", with three more chances to land somewhere good.",
        },
        { type: "h2", text: "How to reply to je t'aime, and say I love you too" },
        {
          type: "p",
          text: "The usual answer is *moi aussi*, \"me too\", or the fuller *moi aussi, je t'aime*. *Je t'aime aussi* means the same. To go one better, say *je t'aime encore plus*, \"I love you even more\". All of these are natural in speech and in writing, and none of them sounds like a textbook.",
        },
        {
          type: "list",
          items: [
            "**Moi aussi, je t'aime.** Me too, I love you. The everyday answer.",
            "**Je t'aime aussi.** I love you too. Just as good, a little more deliberate.",
            "**Je t'aime encore plus.** I love you even more. Keep the *encore*: in spoken French *je t'aime plus* can sound like *je ne t'aime plus*, \"I don't love you any more\".",
            "**Moi non plus** means \"me neither\". It's the reply to a negative, and the joke in the title of Serge Gainsbourg's 1969 duet with Jane Birkin, *Je t'aime... moi non plus*. Don't send it back to anyone you love.",
          ],
        },
        { type: "h2", text: "Do French people say je t'aime?" },
        {
          type: "p",
          text: "Yes, but less often and less casually than English speakers say \"I love you\". French people tend to keep *je t'aime* for a partner, said in private, and for close family. You won't hear it said to a friend in passing or on the way out of a phone call, which is why it lands hard when it is said.",
        },
        {
          type: "p",
          text: "The Connexion describes *je t'aime* as the highest expression of love you can give someone, something many French people treat as almost sacred and say only occasionally, while younger people use it more freely. Parents say it to their children, and grown children to their parents. For a friend, French reaches for *je t'adore* or *je t'aime fort* (\"I love you lots\") instead.",
        },
        {
          type: "p",
          text: "There's a wall in Paris made of the phrase. In Montmartre's square Jehan-Rictus, 612 tiles of enamelled lava carry *je t'aime* written 311 times in 250 languages. The pianist Frédéric Baron spent seven years asking friends, neighbours and visitors to write it down in their own language, and the calligrapher Claire Kito assembled it into the wall in 2000, [according to the City of Paris](https://www.paris.fr/pages/le-mur-des-je-t-aime-25-ans-d-amour-en-250-langues-31868).",
        },
        { type: "h2", text: "French pet names to go with it" },
        {
          type: "p",
          text: "A French *je t'aime* usually comes with a name: *je t'aime, mon cœur*. The safest are *mon amour* (my love), *mon cœur* (my heart) and *mon chéri* or *ma chérie* (darling), which suit anyone. The animal and food ones are real and used, and they sound stranger in English than they do in French.",
        },
        {
          type: "list",
          items: [
            "**Mon amour.** My love. Works for anyone, and *mon* stays *mon* even for a woman.",
            "**Mon cœur.** My heart. The same for him or her.",
            "**Mon chéri / ma chérie.** Darling. *Chéri* for him, *chérie* for her.",
            "**Mon trésor.** My treasure. Also what parents call their children.",
            "**Mon chou.** My cabbage, from *chou à la crème*, a cream puff. Often *mon petit chou*.",
            "**Ma puce.** My flea. Affectionate, mostly for a girlfriend or a daughter.",
            "**Mon lapin.** My rabbit. Playful, said to either.",
          ],
        },
        {
          type: "p",
          text: "Put one before or after the phrase: *Bonne nuit, mon cœur. Je t'aime.* Good night, my heart. I love you. And \"I love you, my love\" is *je t'aime, mon amour*.",
        },
        { type: "h2", text: "French love lines for a letter or a text, with their meaning" },
        {
          type: "p",
          text: "Pick one line, write it in French, and add a sentence in your own language about a real moment, so the French doesn't sound borrowed. Each line below is short enough to copy without mistakes, and the English underneath says what it means. Where a word changes with gender, the note tells you which form to use.",
        },
        {
          type: "quote",
          text: "Je t'aime. Je n'ai rien trouvé de mieux à dire, alors je le dis.",
          cite: "I love you. I couldn't find a better way to say it, so I'm just saying it.",
        },
        {
          type: "quote",
          text: "Tu me manques. Vivement samedi.",
          cite: "I miss you. I can't wait for Saturday.",
        },
        {
          type: "quote",
          text: "Chaque jour avec toi, je t'aime un peu plus.",
          cite: "Every day with you, I love you a little more.",
        },
        {
          type: "quote",
          text: "Je suis tellement heureuse avec toi.",
          cite: "I'm so happy with you. (A man writes heureux.)",
        },
        {
          type: "list",
          items: [
            "*Je pense à toi plus souvent que je ne l'avoue.* I think of you more often than I admit.",
            "*Je suis à toi.* I'm yours.",
            "*Rentre vite.* Come home soon. Two words for someone away for the week.",
            "*Je t'aime, tout simplement.* I love you, that's all.",
          ],
        },
        {
          type: "p",
          text: "Three details make written French look right. It's *je t'aime*, with an apostrophe and no *s* on *aime*. *Je t'aime* never takes a space after the apostrophe. And a French speaker in France leaves a space before ! and ?: *Je t'aime !* If you want more to say around the French, the guide to [saying I love you for the first time](/blog/how-to-say-i-love-you-for-the-first-time) covers the when and the how in any language.",
        },
        { type: "h2", text: "Sending je t'aime when you can't say it in person" },
        {
          type: "p",
          text: "If they're far away, or you'd rather write it than say it, send it as a [digital gift](/gifts) that opens on their phone from a link. You write your words in whatever language you like; the gift's own buttons and labels appear in English or Spanish, so your French is what they read.",
        },
        {
          type: "template",
          slug: "the-letter",
          note: "A wax-sealed envelope they open with a tap. The letter unfolds on a candle-lit desk and your words appear in handwriting, which is how *je t'aime* should arrive. {note:It goes out free as a short note of up to 500 characters, enough for a French line and a few of yours; photos and the full letter come with \"Make it special\", paid once ([prices](/pricing)).|It's free, with your photos as polaroids.}",
        },
        {
          type: "template",
          slug: "xoxo",
          note: "An envelope sealed with a lipstick kiss, then a red collage they scroll through. What you call them is spelled in cut-out newspaper letters at the top, up to 16 characters, so *mon amour* or *mon cœur* fits, and the script word on the second polaroid takes up to ten, which fits *je t'aime* with one to spare.",
        },
        {
          type: "template",
          slug: "passport",
          note: "For love across a border: a passport with their name on the cover, a route drawn from your city to theirs, Lisbon to Lyon or wherever you are, a stamp for each photo and your message on the visa page.",
        },
        {
          type: "p",
          text: "XOXO and Passport are paid once ({price:single}) and can be set to open at a time you choose in their time zone, so *bonne nuit, je t'aime* arrives at their bedtime, not yours. Each has a free demo to try first. For more ways to say it on an ordinary day, see the [just because page](/occasions/just-because), and for a French birthday, [happy birthday in French](/blog/happy-birthday-in-french). If the person you love speaks German instead, [I love you in German](/blog/i-love-you-in-german) does the same for *ich liebe dich*.",
        },
      ],
      faq: [
        {
          q: "What does je t'aime mean?",
          a: "*Je t'aime* means \"I love you\". Word for word it's \"I you love\": *je* (I), *t'* (you) and *aime*, from the verb *aimer*. On its own it means romantic love, or the love you have for close family. Add *bien* after it and it drops to \"I like you\". Without the *t'*, *j'aime* means \"I like\" or \"I love\" a thing: *j'aime le chocolat*, I like chocolate.",
        },
        {
          q: "Is je t'aime correct?",
          a: "Yes. *Je t'aime* is the correct and standard way to say \"I love you\" to one person in French, spelled with an apostrophe because *te* drops its e before a vowel. To several people at once, or to someone you call *vous*, it's *je vous aime*.",
        },
        {
          q: "How do I reply to je t'aime?",
          a: "Say *moi aussi*, \"me too\", or *moi aussi, je t'aime*. *Je t'aime aussi* means \"I love you too\" and is just as natural. To go further, say *je t'aime encore plus*. Avoid *moi non plus*: it means \"me neither\".",
        },
        {
          q: "What's the difference between je t'aime and je t'adore?",
          a: "*Je t'aime* is romantic love, said to a partner or close family. *Je t'adore* sounds stronger in English but usually means \"I really like you\" or \"you're wonderful\", and French speakers say it to friends without any romantic meaning. Note the *t'*: without it, *j'adore* is about something or someone else, as in *j'adore cette chanson*, I love this song. If you mean love, say *je t'aime*.",
        },
        {
          q: "How do you say I love you so much in French?",
          a: "Say *je t'aime fort* or, stronger, *je t'aime tellement*, \"I love you so much\". Don't build it with *beaucoup*: *je t'aime beaucoup* means \"I like you a lot\", which is less, not more.",
        },
        {
          q: "How do you spell je t'aime?",
          a: "It's three parts: *je*, *t'* and *aime*, written *je t'aime*, with an apostrophe and no space after it. There's no s on *aime* after *je*. In a casual text you'll sometimes see *jtm*, but write it in full in a card or a letter.",
        },
      ],
    },
    es: {
      title: "Te quiero en francés: qué significa je t'aime y cómo decirlo",
      description: "Je t'aime significa te quiero y te amo en francés. Cómo se pronuncia, por qué je t'aime bien es menos, cómo responder, te quiero mucho y frases con traducción.",
      keyword: "te quiero en francés",
      lead: "Te quiero en francés se dice *je t'aime*, y suena más o menos «yö TEM». En francés no hay dos frases como te quiero y te amo: *je t'aime* significa las dos cosas, y es romántica. Si le añades *bien* o *beaucoup* baja a «me caes bien», la trampa en la que cae casi todo el mundo. Aquí tienes la pronunciación, qué significa de verdad *je t'adore*, cómo responder, los apodos y frases cortas con su traducción.",
      takeaways: [
        "*Je t'aime* (yö TEM) es te quiero y te amo a la vez: a tu pareja, y también a tus hijos o tus padres.",
        "Añadir *bien* o *beaucoup* la debilita: *je t'aime bien* significa «me caes bien».",
        "*Je t'adore* parece más fuerte, pero en francés suele ser la más ligera.",
        "Responde *moi aussi* o *je t'aime aussi*. Nunca *moi non plus*: significa «yo tampoco».",
      ],
      body: [
        { type: "h2", text: "Cómo se dice te quiero en francés" },
        {
          type: "p",
          text: "Se dice *je t'aime*: te quiero o te amo a la persona con la que estás. *Je* es «yo», *t'* es la forma corta de *te* y *aime* viene del verbo *aimer*, querer o amar. Para decirlo a varias personas a la vez, como a tus padres juntos, se convierte en *je vous aime*. Todo lo demás sirve para reforzarlo, suavizarlo o responderlo.",
        },
        {
          type: "table",
          head: ["Francés", "Suena más o menos", "Qué significa"],
          rows: [
            ["Je t'aime.", "yö TEM", "Te quiero. Te amo."],
            ["Je vous aime.", "yö vu-SEM", "Os quiero (a varias personas)."],
            ["Je suis amoureux de toi. / Je suis amoureuse de toi.", "yö sui-sa-mu-RÖ / -RÖS dö TUA", "Estoy enamorado de ti. / Estoy enamorada de ti."],
            ["Je t'aime de tout mon cœur.", "yö TEM dö tu mon KÖR", "Te quiero con todo mi corazón."],
            ["Je t'aime tellement. / Je t'aime fort.", "yö TEM tel-MAN / yö TEM FOR", "Te quiero muchísimo. / Te quiero mucho. (No digas beaucoup: le quita fuerza.)"],
            ["Je t'aime à la folie.", "yö TEM a la fo-LÍ", "Te quiero con locura."],
            ["Tu me manques.", "tü mö MANK", "Te echo de menos."],
            ["Je pense à toi.", "yö PANS a TUA", "Pienso en ti."],
            ["Je ne t'aime pas. / Je ne t'aime plus.", "yö nö TEM PA / yö nö TEM PLÜ", "No te quiero. / Ya no te quiero."],
          ],
        },
        {
          type: "p",
          text: "Antes de escribir *tu me manques*, ten en cuenta que funciona al revés: palabra por palabra dice «tú me faltas». Así que «te echo de menos» es *tu me manques*, y *je te manque* significa «tú me echas de menos». Confundirlas es el despiste más típico en una nota de amor en francés, y lo primero que notará un francés.",
        },
        { type: "h2", text: "Cómo se pronuncia je t'aime" },
        {
          type: "p",
          text: "Dilo en dos golpes, yö-TEM, con la fuerza en el segundo. La *j* es suave, como la *ll* de «calle» dicha a la rioplatense, no como la jota de «jamón». La *e* de *je* es corta, entre la e y la o, y *t'aime* suena como «tem». En el alfabeto fonético es /ʒə tɛm/. Practícala despacio tres veces y luego una a velocidad normal.",
        },
        {
          type: "list",
          items: [
            "**La e final de aime no suena.** Es una sola sílaba, «tem», nunca «te-me».",
            "**No pares entre las palabras.** La *t'* va pegada a *aime*: *yö-TEM*, no *yö-tö-EM*.",
            "**Hablando rápido** el *je* se queda en una «sh» suave y *je t'aime* suena casi como «shtem». Dilo despacio: se entiende mejor y nadie te lo tendrá en cuenta.",
            "**En un mensaje**, algunos francófonos escriben *jtm*, las letras de *je t'aime*. Es informal, para gente que ya se lo dice.",
          ],
        },
        { type: "h2", text: "Je t'aime, je t'aime bien, je t'adore: qué significa cada una" },
        {
          type: "p",
          text: "*Je t'aime* a secas es la fuerte, la romántica. Si le añades *bien* o *beaucoup* se debilita en vez de reforzarse: *je t'aime bien* significa «me caes bien» y *je t'aime beaucoup*, «te tengo mucho cariño». El verbo *aimer* sirve para gustar y para querer, así que la forma sin nada es la que más pesa.",
        },
        {
          type: "p",
          text: "[Lawless French](https://www.lawlessfrench.com/expressions/je-taime/), la web de referencia de la profesora de francés Laura K. Lawless, lo explica sin rodeos: *aimer* puede significar gustar o querer, el contexto decide, y *bien* es la forma de dejar claro que el cariño es de amistad. Esta es la escala, de cálida a seria:",
        },
        {
          type: "table",
          head: ["Francés", "Lo que dice de verdad", "A quién"],
          rows: [
            ["Je t'aime bien.", "Me caes bien.", "Un amigo, un compañero con el que te llevas bien. A tu pareja, es un jarro de agua fría."],
            ["Je t'aime beaucoup.", "Te tengo mucho cariño.", "Un amigo íntimo."],
            ["Je t'adore.", "Te adoro, eres genial.", "Amigos y familia, con cariño. Más ligera de lo que parece."],
            ["Tu me plais.", "Me gustas.", "Alguien con quien empiezas a salir."],
            ["Je t'aime.", "Te quiero. Te amo.", "Tu pareja, tus hijos, tus padres."],
            ["Je suis amoureux / amoureuse de toi.", "Estoy enamorado / enamorada de ti.", "Tu pareja, cuando no quieres dejar ninguna duda."],
          ],
        },
        {
          type: "p",
          text: "*Je t'adore* es donde más se equivoca quien habla español. Parece la palabra grande, pero el periódico en inglés [The Connexion](https://www.connexionfrance.com/magazine/aimer-adorer-kiffer-understand-the-language-of-love-in-france/104518) explica que *adorer* expresa cariño por personas y cosas sin un matiz romántico: se acerca más a «me encantas» o a un gracias enorme. Dile *je t'adore* al amigo que te llevó al aeropuerto. Dile *je t'aime* a la persona a la que llevarías tú al aeropuerto a las cuatro de la mañana.",
        },
        {
          type: "p",
          text: "Los niños franceses aprenden la escala con una margarita, arrancando un pétalo en cada paso: *il m'aime un peu, beaucoup, passionnément, à la folie, pas du tout*. Me quiere un poco, mucho, apasionadamente, con locura, nada. Es su «me quiere, no me quiere», con tres oportunidades más de acabar bien.",
        },
        { type: "h2", text: "Cómo responder a je t'aime, y decir yo también te quiero" },
        {
          type: "p",
          text: "La respuesta normal es *moi aussi*, «yo también», o la versión completa *moi aussi, je t'aime*. *Je t'aime aussi* significa lo mismo. Para ir un paso más allá, di *je t'aime encore plus*, «te quiero todavía más». Todas suenan naturales dichas y escritas, y ninguna suena a libro de texto.",
        },
        {
          type: "list",
          items: [
            "**Moi aussi, je t'aime.** Yo también, te quiero. La respuesta de todos los días.",
            "**Je t'aime aussi.** Yo también te quiero. Igual de buena, un poco más pensada.",
            "**Je t'aime encore plus.** Te quiero todavía más. No quites el *encore*: en francés hablado, *je t'aime plus* puede sonar a *je ne t'aime plus*, «ya no te quiero».",
            "**Moi non plus** significa «yo tampoco». Es la respuesta a una frase negativa, y la broma del título del dúo de 1969 de Serge Gainsbourg y Jane Birkin, *Je t'aime... moi non plus*. No se lo devuelvas a nadie a quien quieras.",
          ],
        },
        { type: "h2", text: "¿Los franceses dicen je t'aime?" },
        {
          type: "p",
          text: "Sí, pero menos y con menos ligereza que en español se dice te quiero. Los franceses suelen guardar *je t'aime* para la pareja, en privado, y para la familia cercana. No se lo oirás decir a un amigo de pasada ni al colgar el teléfono, y por eso pesa tanto cuando por fin se dice.",
        },
        {
          type: "p",
          text: "The Connexion describe *je t'aime* como la mayor expresión de amor que puedes dar a alguien, algo que muchos franceses consideran casi sagrado y dicen solo de vez en cuando, aunque los más jóvenes lo usan con más soltura. Los padres se lo dicen a sus hijos, y los hijos ya mayores a sus padres. Con un amigo, el francés tira de *je t'adore* o de *je t'aime fort* («te quiero mucho»).",
        },
        {
          type: "p",
          text: "En París hay un muro hecho de esta frase. En el square Jehan-Rictus de Montmartre, 612 azulejos de lava esmaltada llevan *je t'aime* escrito 311 veces en 250 idiomas. El pianista Frédéric Baron pasó siete años pidiendo a amigos, vecinos y visitantes que lo escribieran en su idioma, y la calígrafa Claire Kito lo montó en el muro en el año 2000, [según el Ayuntamiento de París](https://www.paris.fr/pages/le-mur-des-je-t-aime-25-ans-d-amour-en-250-langues-31868).",
        },
        { type: "h2", text: "Apodos cariñosos en francés para acompañarlo" },
        {
          type: "p",
          text: "Un *je t'aime* en francés suele ir con un apodo: *je t'aime, mon cœur*. Los más seguros son *mon amour* (mi amor), *mon cœur* (mi corazón) y *mon chéri* o *ma chérie* (cariño), que valen para cualquiera. Los de animales y comida son reales y se usan, y suenan más raros traducidos que en francés.",
        },
        {
          type: "list",
          items: [
            "**Mon amour.** Mi amor. Vale para cualquiera, y *mon* sigue siendo *mon* aunque sea para una mujer.",
            "**Mon cœur.** Mi corazón. Igual para él o para ella.",
            "**Mon chéri / ma chérie.** Cariño. *Chéri* para él, *chérie* para ella.",
            "**Mon trésor.** Mi tesoro. También es como los padres llaman a sus hijos.",
            "**Mon chou.** Mi col, por el *chou à la crème*, un buñuelo de nata. A menudo *mon petit chou*.",
            "**Ma puce.** Mi pulga. Cariñoso, sobre todo para una novia o una hija.",
            "**Mon lapin.** Mi conejo. Juguetón, para cualquiera de los dos.",
          ],
        },
        {
          type: "p",
          text: "Ponlo antes o después de la frase: *Bonne nuit, mon cœur. Je t'aime.* Buenas noches, corazón. Te quiero. Y «mi amor, te quiero» es *je t'aime, mon amour*.",
        },
        { type: "h2", text: "Frases de amor en francés para una carta o un mensaje, con su traducción" },
        {
          type: "p",
          text: "Elige una frase, escríbela en francés y añade otra en tu idioma sobre un momento real, para que el francés no suene prestado. Todas son lo bastante cortas para copiarlas sin errores, y la traducción de debajo dice lo que significan. Donde una palabra cambia según el género, la nota te dice qué forma usar.",
        },
        {
          type: "quote",
          text: "Je t'aime. Je n'ai rien trouvé de mieux à dire, alors je le dis.",
          cite: "Te quiero. No he encontrado nada mejor que decir, así que lo digo.",
        },
        {
          type: "quote",
          text: "Tu me manques. Vivement samedi.",
          cite: "Te echo de menos. Qué ganas de que llegue el sábado.",
        },
        {
          type: "quote",
          text: "Chaque jour avec toi, je t'aime un peu plus.",
          cite: "Cada día contigo te quiero un poco más.",
        },
        {
          type: "quote",
          text: "Je suis tellement heureuse avec toi.",
          cite: "Soy tan feliz contigo. (Si escribe un hombre: heureux.)",
        },
        {
          type: "list",
          items: [
            "*Je pense à toi plus souvent que je ne l'avoue.* Pienso en ti más a menudo de lo que admito.",
            "*Je suis à toi.* Soy tuyo. Soy tuya.",
            "*Rentre vite.* Vuelve pronto. Dos palabras para alguien que está fuera toda la semana.",
            "*Je t'aime, tout simplement.* Te quiero, sin más.",
          ],
        },
        {
          type: "p",
          text: "Tres detalles hacen que el francés escrito quede bien. Se escribe *je t'aime*, con apóstrofo y sin *s* en *aime*. Nunca lleva espacio después del apóstrofo. Y en Francia se deja un espacio antes de ! y ?: *Je t'aime !* Si quieres algo más que decir alrededor del francés, la guía para [decir te quiero por primera vez](/blog/how-to-say-i-love-you-for-the-first-time) explica cuándo y cómo, en cualquier idioma.",
        },
        { type: "h2", text: "Cómo enviar un je t'aime cuando no puedes decirlo en persona" },
        {
          type: "p",
          text: "Si está lejos, o prefieres escribirlo antes que decirlo, envíalo como un [regalo digital](/gifts) que se abre en su móvil desde un enlace. Tus palabras las escribes en el idioma que quieras; los botones y textos del propio regalo aparecen en inglés o en español, así que lo que lee es tu francés.",
        },
        {
          type: "template",
          slug: "the-letter",
          note: "Un sobre lacrado que se abre con un toque. La carta se despliega sobre un escritorio a la luz de una vela y tus palabras aparecen escritas a mano, que es como debería llegar un *je t'aime*. {note:Sale gratis como nota corta de hasta 500 caracteres, suficiente para una frase en francés y unas cuantas tuyas; las fotos y la carta completa vienen con «Hazlo especial», de pago único ([precios](/pricing)).|Es gratis, con tus fotos como polaroids.}",
        },
        {
          type: "template",
          slug: "xoxo",
          note: "Un sobre sellado con un beso de pintalabios y luego un collage en rojo que va bajando. Cómo le llamas aparece arriba en letras recortadas de periódico, hasta 16 caracteres, así que caben *mon amour* o *mon cœur*, y la palabra en letra caligráfica de la segunda polaroid admite hasta diez, y *je t'aime* cabe con uno de sobra.",
        },
        {
          type: "template",
          slug: "passport",
          note: "Para un amor con frontera de por medio: un pasaporte con su nombre en la portada, una ruta que se dibuja desde tu ciudad hasta la suya, de Lisboa a Lyon o donde estéis, un sello por cada foto y tu mensaje en la página del visado.",
        },
        {
          type: "p",
          text: "XOXO y Pasaporte son de pago único ({price:single}) y se pueden programar para abrirse a la hora que elijas en su zona horaria, para que *bonne nuit, je t'aime* llegue cuando se va a dormir, no cuando te vas tú. Cada uno tiene una demo gratis para probarlo antes. Para más formas de decirlo un día cualquiera, mira la [página de porque sí](/occasions/just-because), y para un cumpleaños en francés, [feliz cumpleaños en francés](/blog/happy-birthday-in-french). Si la persona a la que quieres habla alemán, [te quiero en alemán](/blog/i-love-you-in-german) hace lo mismo con *ich liebe dich*.",
        },
      ],
      faq: [
        {
          q: "¿Qué significa je t'aime?",
          a: "*Je t'aime* significa «te quiero» y también «te amo»: el francés usa la misma frase para las dos. Palabra por palabra es «yo te amo»: *je* (yo), *t'* (te) y *aime*, del verbo *aimer*. Sola expresa amor de pareja o el cariño por la familia cercana. Con *bien* detrás baja a «me caes bien». Y sin la *t'*, *j'aime* significa «me gusta»: *j'aime le chocolat*, me gusta el chocolate.",
        },
        {
          q: "¿Je t'aime es correcto?",
          a: "Sí. *Je t'aime* es la forma correcta y normal de decir te quiero o te amo a una persona en francés, con apóstrofo porque *te* pierde la e delante de vocal. A varias personas a la vez, o a alguien a quien tratas de *vous*, es *je vous aime*.",
        },
        {
          q: "¿Cómo se responde a je t'aime?",
          a: "Di *moi aussi*, «yo también», o *moi aussi, je t'aime*. *Je t'aime aussi* significa «yo también te quiero» y suena igual de natural. Para ir más allá, *je t'aime encore plus*. Evita *moi non plus*: significa «yo tampoco».",
        },
        {
          q: "¿Qué diferencia hay entre je t'aime y je t'adore?",
          a: "*Je t'aime* es amor romántico, para la pareja o la familia cercana. *Je t'adore* parece más fuerte, pero suele significar «me encantas» o «eres genial», y los franceses se lo dicen a los amigos sin ningún sentido romántico. Fíjate en la *t'*: sin ella, *j'adore* habla de otra cosa o de otra persona, como en *j'adore cette chanson*, me encanta esta canción. Si lo que quieres decir es te quiero, di *je t'aime*.",
        },
        {
          q: "¿Cómo se dice te quiero mucho en francés?",
          a: "Di *je t'aime fort* o, con más fuerza, *je t'aime tellement*, «te quiero muchísimo». No lo traduzcas con *beaucoup*: *je t'aime beaucoup* se queda en «te tengo mucho cariño», que es menos, no más.",
        },
        {
          q: "¿Cómo se escribe je t'aime?",
          a: "Son tres partes: *je*, *t'* y *aime*, escritas *je t'aime*, con apóstrofo y sin espacio detrás. *Aime* no lleva s después de *je*. En un mensaje informal a veces verás *jtm*, pero en una tarjeta o una carta escríbelo entero.",
        },
      ],
    },
  },
};
