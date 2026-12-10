import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "happy-birthday-in-french",
  published: "2026-12-10",
  occasion: "birthday",
  templates: ["popup-card", "birthday-cinema", "passport"],
  content: {
    en: {
      title: "Happy birthday in French: what to say and write",
      description: "Happy birthday in French: joyeux anniversaire, bon anniversaire and bonne fête, how to pronounce each, the song, and wishes to copy with their meaning.",
      keyword: "happy birthday in french",
      lead: "Happy birthday in French is *joyeux anniversaire*, said zhwah-yuh-zah-nee-vehr-SEHR. *Bon anniversaire* means the same and is just as common, and in Quebec most people say *bonne fête*. Below: how to say each one, the birthday song, and ready wishes for a partner, a friend, family or a colleague, each with its English meaning, so you know exactly what you're sending.",
      takeaways: [
        "*Joyeux anniversaire* and *bon anniversaire* both mean happy birthday, and both are everyday French.",
        "Join the words when you say them: the x of joyeux and the n of bon run into anniversaire.",
        "In France *bonne fête* is for a name day; in Quebec it's the normal birthday wish.",
        "Use *te* for a partner, friend or family, *vous* for a colleague or someone older you don't know well.",
      ],
      body: [
        { type: "h2", text: "How to say happy birthday in French" },
        {
          type: "p",
          text: "Say *joyeux anniversaire*, \"joyful birthday\". It's the standard wish everywhere French is spoken, from a card to a toast. *Bon anniversaire* (\"good birthday\") is used just as often and means the same. In Quebec the everyday wish is *bonne fête*, though *joyeux anniversaire* is understood there and common on cards.",
        },
        {
          type: "table",
          head: ["French", "Say it like", "What it means", "When to use it"],
          rows: [
            ["Joyeux anniversaire !", "zhwah-yuh-zah-nee-vehr-SEHR", "Happy birthday!", "Anyone, anywhere"],
            ["Bon anniversaire !", "buh-nah-nee-vehr-SEHR", "Happy birthday!", "Anyone, anywhere"],
            ["Joyeux anniv ! / Bon anniv !", "zhwah-yuh-zah-NEEV / buh-nah-NEEV", "Happy bday!", "Friends, texts"],
            ["Bonne fête !", "bun FET", "Happy birthday! (Quebec)", "Canada; in France, a name day"],
            ["Je te souhaite un joyeux anniversaire.", "zhuh tuh SWET uhn zhwah-yuh-zah-nee-vehr-SEHR", "I wish you a happy birthday.", "Partner, friend, family"],
            ["Je vous souhaite un joyeux anniversaire.", "zhuh voo SWET uhn zhwah-yuh-zah-nee-vehr-SEHR", "I wish you a happy birthday.", "A colleague, someone older, a group"],
            ["Passe une belle journée.", "pahss ewn bell zhoor-NAY", "Have a lovely day.", "After the wish, informal"],
          ],
        },
        {
          type: "p",
          text: "The short forms come from the French-learning site [Lawless French](https://www.lawlessfrench.com/expressions/joyeux-anniversaire/), which lists *joyeux anniv* and *bon anniv* as the casual versions: fine in a text to a friend, too breezy for a card to your partner's grandmother.",
        },
        { type: "h2", text: "Joyeux anniversaire or bon anniversaire: what's the difference?" },
        {
          type: "p",
          text: "There is no real difference: both mean happy birthday and both are everyday French, so you can't pick the wrong one. *Joyeux* is \"joyful\" and *bon* is \"good\", which gives *joyeux anniversaire* a slightly more festive ring and *bon anniversaire* a plainer one. People use whichever comes out first.",
        },
        {
          type: "list",
          items: [
            "**On a card or a cake**, *joyeux anniversaire* is the usual choice. It's also the first line of the song.",
            "**Said out loud**, at the door or on the phone, *bon anniversaire* is just as likely.",
            "**To make it bigger**, add *très*: *un très joyeux anniversaire*, \"a very happy birthday\".",
            "**Anniversaire on its own** means birthday. A wedding anniversary is *un anniversaire de mariage*, so \"joyeux anniversaire\" on your partner's birthday won't be read as your anniversary.",
          ],
        },
        { type: "h2", text: "How to pronounce joyeux anniversaire and bon anniversaire" },
        {
          type: "p",
          text: "Say it as one long word: zhwah-yuh-zah-nee-vehr-SEHR. The x at the end of *joyeux* is normally silent, but here it joins the next word as a z sound. French calls this a liaison, and leaving it out is the most common learner's slip. *Bon anniversaire* joins the same way: buh-nah-nee-vehr-SEHR.",
        },
        {
          type: "list",
          items: [
            "**The j** is soft, like the s in \"measure\", not the j in \"jump\".",
            "**Joyeux** is two beats, zhwah-yuh. The *eux* is a short rounded sound, like \"uh\" said with your lips pushed forward.",
            "**The r** is made at the back of the throat, close to a light gargle. If it won't come, a soft English r is understood.",
            "**The stress** is even, with a small lift on the last syllable: -SEHR. The final e is silent.",
            "**Practise it slowly** three times with the z in the middle, then at normal speed. It takes about two minutes, and the liaison is the part a French speaker will notice.",
          ],
        },
        {
          type: "p",
          text: "The respellings above follow the transcriptions on Lawless French, which gives the IPA for each: /ʒwa jø za ni vɛʁ sɛʁ/ for *joyeux anniversaire*, /bɔ na ni vɛʁ sɛʁ/ for *bon anniversaire*.",
        },
        { type: "h2", text: "Bonne fête: happy birthday in Quebec, a name day in France" },
        {
          type: "p",
          text: "*Bonne fête* is how French Canadians say happy birthday, and it's the line in their birthday song. In France it means something else: it's mostly said on a person's name day, the saint's day of the name they share. Lawless French notes that *bonne fête* means happy birthday in Canada and in Louisiana.",
        },
        {
          type: "p",
          text: "Many French calendars print a saint's name against each day, and some families still mark the day that matches a person's first name with a wish or a small treat. So on a French friend's birthday, *joyeux anniversaire* is the safe choice. If they live in Montreal, *bonne fête* is what they'll hear from everyone around them, and using it shows you know.",
        },
        {
          type: "p",
          text: "The birthday itself looks familiar: a cake, candles to blow out (*souffler ses bougies*) and the song. It's usually kept small, at home with family or close friends, with a bigger party for the round numbers. Some people in France also mark their name day as a second, quieter celebration, though many no longer do. One habit is worth knowing before you send anything: some French speakers think a birthday wish sent early brings bad luck, and others don't mind at all. If you don't know which they are, send it on the day. A late wish is easy to fix with *avec un peu de retard*, \"a little late\".",
        },
        { type: "h2", text: "The happy birthday song in French, and the one Quebec sings" },
        {
          type: "p",
          text: "In France the birthday song uses the same tune as \"Happy Birthday to You\", with *joyeux anniversaire* in every line and the person's name squeezed into the third. In Quebec it's sung as *bonne fête à toi*. Both fit the melody you already know, so you can sing either at the table tonight.",
        },
        {
          type: "table",
          head: ["Line", "France", "Quebec", "Meaning"],
          rows: [
            ["1", "Joyeux anniversaire", "Bonne fête à toi", "Happy birthday (to you)"],
            ["2", "Joyeux anniversaire", "Bonne fête à toi", "Happy birthday (to you)"],
            ["3", "Joyeux anniversaire, Camille", "Bonne fête, chère Camille", "Happy birthday, (dear) Camille"],
            ["4", "Joyeux anniversaire", "Bonne fête à toi", "Happy birthday (to you)"],
          ],
        },
        {
          type: "p",
          text: "Quebec has a second birthday song, and it has a better story. The poet Gilles Vigneault wrote *Gens du pays* after the singers Louise Forestier and Yvon Deschamps challenged him to write something to replace \"Happy Birthday\", and the three first sang it on Mount Royal in Montreal in June 1975, [according to its French Wikipedia entry](https://fr.wikipedia.org/wiki/Gens_du_pays). It has been sung at Quebec's Fête nationale ever since. At birthdays, people swap the person's name into the chorus:",
        },
        {
          type: "quote",
          text: "Mon cher Julien, c'est à ton tour de te laisser parler d'amour.",
          cite: "My dear Julien, it's your turn to hear how much you're loved. (For a woman: Ma chère Julie.)",
        },
        {
          type: "p",
          text: "If the person you're writing to grew up in Quebec, that line in a card will mean more to them than any translation.",
        },
        { type: "h2", text: "French birthday wishes to copy, with what they mean" },
        {
          type: "p",
          text: "Start with *joyeux anniversaire* and their name, add one line from below, and sign off the French way. Every wish here is short enough to write from memory and plain enough to be sure of. The English underneath is what it says, not a word-for-word gloss, so you know the tone you're sending.",
        },
        { type: "h3", text: "For your partner" },
        {
          type: "quote",
          text: "Joyeux anniversaire, mon amour. Je t'aime un peu plus chaque année.",
          cite: "Happy birthday, my love. I love you a little more every year.",
        },
        {
          type: "quote",
          text: "Encore une année à tes côtés. Bon anniversaire, mon cœur.",
          cite: "One more year by your side. Happy birthday, sweetheart.",
        },
        {
          type: "list",
          items: [
            "*Bon anniversaire à l'homme de ma vie.* Happy birthday to the man of my life. (For her: *à la femme de ma vie*.)",
            "*Je suis tellement heureuse de fêter ça avec toi.* I'm so happy to celebrate this with you. (A man writes *heureux*.)",
          ],
        },
        {
          type: "p",
          text: "For *je t'aime* on its own, how to say it and why *je t'aime bien* means less, see [I love you in French](/blog/i-love-you-in-french).",
        },
        { type: "h3", text: "For a friend" },
        {
          type: "quote",
          text: "Joyeux anniv ! On fête ça samedi ?",
          cite: "Happy bday! Shall we celebrate on Saturday?",
        },
        {
          type: "list",
          items: [
            "*Bon anniversaire ! Que tous tes vœux se réalisent.* Happy birthday! May all your wishes come true.",
            "*Joyeux anniversaire à ma meilleure amie.* Happy birthday to my best friend. (A male best friend: *mon meilleur ami*.)",
            "*Profite bien de ta journée.* Enjoy your day.",
          ],
        },
        { type: "h3", text: "For your mother, father or family" },
        {
          type: "quote",
          text: "Joyeux anniversaire, Maman. Merci pour tout. Je t'embrasse fort.",
          cite: "Happy birthday, Mama. Thank you for everything. A big hug.",
        },
        {
          type: "list",
          items: [
            "*Bon anniversaire, Papa. Je pense fort à toi aujourd'hui.* Happy birthday, Dad. I'm thinking of you today.",
            "*Je te souhaite plein de bonheur et une très belle journée.* Wishing you lots of happiness and a lovely day.",
          ],
        },
        { type: "h3", text: "For a colleague, with vous" },
        {
          type: "list",
          items: [
            "*Joyeux anniversaire ! Je vous souhaite une excellente journée.* Happy birthday! Have an excellent day.",
            "*Toute l'équipe vous souhaite un très joyeux anniversaire.* The whole team wishes you a very happy birthday.",
          ],
        },
        { type: "h3", text: "Funny, late, and how to sign off" },
        {
          type: "list",
          items: [
            "*Tu ne vieillis pas, tu te bonifies.* You're not getting older, you're getting better. French says this of good wine, which is the joke.",
            "*Bon anniversaire avec un peu de retard !* Happy birthday, a little late! The easy fix for a missed day.",
            "**Sign-offs**: *Bisous* (kisses, for friends and family), *Gros bisous* (lots of kisses), *Je t'embrasse* (warm, close family), *Amitiés* (friendly, for a colleague).",
          ],
        },
        {
          type: "p",
          text: "For what to say around the French, in English, the [birthday card ideas](/blog/birthday-card-ideas) post has three-line messages that pair well with one French wish at the top.",
        },
        { type: "h2", text: "Writing it in a card: tu or vous, gender, and punctuation" },
        {
          type: "p",
          text: "Three small things make written French look right. Use *te* and *tu* for anyone close and *vous* for anyone you'd call by their surname. Match the words that change with gender to the person you're writing to, or to yourself. And in France, leave a space before an exclamation mark or a question mark.",
        },
        {
          type: "list",
          items: [
            "**Tu or vous.** *Je te souhaite* to a partner, friend or child; *je vous souhaite* to a colleague, your partner's grandparents the first time, or a whole group.",
            "**Gender.** *Cher* Paul, *chère* Julie. *Heureux* if a man is happy, *heureuse* if a woman is. *Mon meilleur ami*, *ma meilleure amie*.",
            "**Age.** French \"has\" an age: *tu as 30 ans*, \"you're 30\". Never *tu es 30*.",
            "**Lowercase.** *Anniversaire* takes no capital in the middle of a sentence.",
            "**Spacing.** *Joyeux anniversaire !* with a space before the !, as printed in France. Quebec usage often leaves it out, and nobody will mind either way in a card.",
            "**Words for the day**: *un gâteau d'anniversaire* (birthday cake), *un cadeau d'anniversaire* (birthday present), *souffler ses bougies* (to blow out the candles).",
          ],
        },
        { type: "h2", text: "A birthday card in French that opens on their phone" },
        {
          type: "p",
          text: "If they're far away or the post won't make it, you can still send a card that arrives on the day. A [digital gift](/gifts) from Ethos opens on their phone from a link, with your message in whatever language you write it. The card's own buttons and labels appear in English or Spanish, so your French is the part they read. On the Pop-up Card you can even change the pennants over the cake from \"happy birthday\" to *joyeux anniversaire*: it fits within the 20-character limit.",
        },
        {
          type: "template",
          slug: "popup-card",
          note: "A paper card that opens and a three-tier cake rises out of the fold with their age on the topper. They tap the candles, make a wish and blow into the phone (or swipe) to put them out. Write your *joyeux anniversaire* in the letter inside, in handwriting, with up to eight photos behind it.",
        },
        {
          type: "template",
          slug: "birthday-cinema",
          note: "Red curtains part on their name in lights. They blow out the candles, confetti fires and a film strip of your photos rolls. Good for someone who'd rather have a premiere than a card.",
        },
        {
          type: "template",
          slug: "passport",
          note: "For a birthday across borders: a passport with their name on the cover, a route drawn from your city to theirs, Lisbon to Montreal or wherever you are, a stamp for each photo and your message on the visa page.",
        },
        {
          type: "p",
          text: "Each is paid once ({price:single}), with a free demo to try first on the [template pages](/templates/popup-card). A paid gift can be set to open at a set time in their time zone, which is how a [midnight birthday surprise](/blog/midnight-birthday-surprise-ideas) works from another country. More ideas are on the [birthday page](/occasions/birthday).",
        },
      ],
      faq: [
        {
          q: "Does bonne fête mean happy birthday?",
          a: "In Quebec and the rest of French-speaking Canada, yes: *bonne fête* is the usual way to say happy birthday. In France it mostly means happy name day, the saint's day for someone's first name, or a happy holiday in general. For a birthday in France, say *joyeux anniversaire*.",
        },
        {
          q: "What is the difference between joyeux anniversaire and bon anniversaire?",
          a: "Almost none. Both mean happy birthday and both are everyday French. *Joyeux* means joyful and *bon* means good, so *joyeux anniversaire* sounds a touch more festive. It's the one in the song and on most cards, but neither is ever wrong.",
        },
        {
          q: "How do French Canadians say happy birthday?",
          a: "They say *bonne fête* and sing *bonne fête à toi* to the usual tune. In Quebec many people also sing the chorus of Gilles Vigneault's *Gens du pays* with the person's name in it: *Mon cher Julien, c'est à ton tour de te laisser parler d'amour*.",
        },
        {
          q: "How do you pronounce bon anniversaire?",
          a: "Say buh-nah-nee-vehr-SEHR, as one word. The n of *bon* runs straight into *anniversaire*, the r comes from the back of the throat, and the final e is silent. Practise it slowly three times, then at normal speed.",
        },
        {
          q: "How do you write happy birthday in French in a card?",
          a: "Write *Joyeux anniversaire* followed by their name, then one line, then a sign-off: *Joyeux anniversaire, Camille ! Que tous tes vœux se réalisent. Bisous.* Use *te* for someone close and *vous* for a colleague, and in France leave a space before the exclamation mark.",
        },
      ],
    },
    es: {
      title: "Feliz cumpleaños en francés: qué decir y escribir",
      description: "Cómo se dice feliz cumpleaños en francés: joyeux anniversaire, bon anniversaire y bonne fête, cómo se pronuncian, la canción y frases con su traducción.",
      keyword: "feliz cumpleaños en francés",
      lead: "Feliz cumpleaños en francés se dice *joyeux anniversaire*, que suena más o menos «yuayö-sa-ni-ver-SER». *Bon anniversaire* significa lo mismo y se usa igual, y en Quebec casi todo el mundo dice *bonne fête*. Aquí tienes cómo se pronuncia cada una, la canción y felicitaciones listas para tu pareja, un amigo, tu familia o un compañero de trabajo, cada una con su traducción, para que sepas exactamente lo que envías.",
      takeaways: [
        "*Joyeux anniversaire* y *bon anniversaire* significan feliz cumpleaños, y las dos son francés de todos los días.",
        "Une las palabras al hablar: la x de joyeux y la n de bon se pegan a anniversaire.",
        "En Francia *bonne fête* es para el santo; en Quebec es la felicitación normal de cumpleaños.",
        "Usa *te* con tu pareja, amigos o familia, y *vous* con un compañero de trabajo o alguien mayor con quien no tienes confianza.",
      ],
      body: [
        { type: "h2", text: "Cómo se dice feliz cumpleaños en francés" },
        {
          type: "p",
          text: "Se dice *joyeux anniversaire*, «alegre cumpleaños». Es la felicitación de siempre en cualquier sitio donde se hable francés, en una tarjeta o en un brindis. *Bon anniversaire* («buen cumpleaños») se usa igual de a menudo y significa lo mismo. En Quebec lo habitual es *bonne fête*, aunque *joyeux anniversaire* se entiende allí y es habitual en las tarjetas.",
        },
        {
          type: "table",
          head: ["Francés", "Suena más o menos", "Qué significa", "Cuándo usarla"],
          rows: [
            ["Joyeux anniversaire !", "yuayö-sa-ni-ver-SER", "¡Feliz cumpleaños!", "Con cualquiera, en cualquier sitio"],
            ["Bon anniversaire !", "bo-na-ni-ver-SER", "¡Feliz cumpleaños!", "Con cualquiera, en cualquier sitio"],
            ["Joyeux anniv ! / Bon anniv !", "yuayö-sa-NIV / bo-na-NIV", "¡Feliz cumple!", "Amigos, mensajes"],
            ["Bonne fête !", "bon FET", "¡Feliz cumpleaños! (Quebec)", "Canadá; en Francia, el santo"],
            ["Je te souhaite un joyeux anniversaire.", "yö tö SUET an yuayö-sa-ni-ver-SER", "Te deseo un feliz cumpleaños.", "Pareja, amigos, familia"],
            ["Je vous souhaite un joyeux anniversaire.", "yö vu SUET an yuayö-sa-ni-ver-SER", "Le deseo un feliz cumpleaños (a un grupo: os deseo).", "Un compañero, alguien mayor, un grupo"],
            ["Passe une belle journée.", "pas ün bel yur-NÉ", "Que pases un día precioso.", "Después de felicitar, con confianza"],
          ],
        },
        {
          type: "p",
          text: "Las formas cortas vienen de la web para aprender francés [Lawless French](https://www.lawlessfrench.com/expressions/joyeux-anniversaire/), que recoge *joyeux anniv* y *bon anniv* como las versiones coloquiales: bien para un mensaje a un amigo, demasiado sueltas para la tarjeta de la abuela de tu pareja.",
        },
        { type: "h2", text: "Joyeux anniversaire o bon anniversaire: ¿cuál es la diferencia?" },
        {
          type: "p",
          text: "No hay una diferencia real: las dos significan feliz cumpleaños y las dos son francés de todos los días, así que no puedes equivocarte. *Joyeux* es «alegre» y *bon* es «bueno», lo que da a *joyeux anniversaire* un aire algo más festivo y a *bon anniversaire* uno más sencillo. Cada uno dice la que le sale primero.",
        },
        {
          type: "list",
          items: [
            "**En una tarjeta o una tarta**, lo normal es *joyeux anniversaire*. También es la primera frase de la canción.",
            "**De palabra**, en la puerta o por teléfono, *bon anniversaire* es igual de probable.",
            "**Para darle más fuerza**, añade *très*: *un très joyeux anniversaire*, «un felicísimo cumpleaños».",
            "**Anniversaire a secas** es cumpleaños. El aniversario de boda es *un anniversaire de mariage*, así que «joyeux anniversaire» el día del cumpleaños de tu pareja no se leerá como vuestro aniversario.",
          ],
        },
        { type: "h2", text: "Cómo se pronuncia joyeux anniversaire y bon anniversaire" },
        {
          type: "p",
          text: "Dilo como si fuera una sola palabra larga: yuayö-sa-ni-ver-SER. La x final de *joyeux* normalmente no suena, pero aquí se une a la palabra siguiente con un sonido de s zumbante, como el de una abeja. En francés se llama *liaison*, y saltársela es el despiste más típico. *Bon anniversaire* se une igual: bo-na-ni-ver-SER.",
        },
        {
          type: "list",
          items: [
            "**La j** es suave, como la *y* de «yo» o la *ll* de «calle» dichas a la rioplatense, no como la jota de «jamón».",
            "**Joyeux** tiene dos golpes, yua-yö. El *eux* es una vocal corta entre la e y la o, dicha con los labios redondeados hacia delante.",
            "**La r** se hace al fondo de la garganta, casi como una gárgara suave. Si no te sale, una r suave se entiende.",
            "**El acento** va repartido, con un pequeño impulso en la última sílaba: -SER. La e final no suena.",
            "**Practícala despacio** tres veces con la s zumbante en medio y luego a velocidad normal. Son dos minutos, y la *liaison* es lo que notará un francés.",
          ],
        },
        {
          type: "p",
          text: "Las aproximaciones de arriba siguen las transcripciones de Lawless French, que da el AFI de cada una: /ʒwa jø za ni vɛʁ sɛʁ/ para *joyeux anniversaire*, /bɔ na ni vɛʁ sɛʁ/ para *bon anniversaire*.",
        },
        { type: "h2", text: "Bonne fête: cumpleaños en Quebec, el santo en Francia" },
        {
          type: "p",
          text: "*Bonne fête* es como se felicita el cumpleaños en el Canadá francófono, y es la frase de su canción de cumpleaños. En Francia significa otra cosa: se dice sobre todo el día del santo, el del santo que lleva tu nombre. Lawless French explica que *bonne fête* significa feliz cumpleaños en Canadá y en Luisiana.",
        },
        {
          type: "p",
          text: "Muchos calendarios franceses traen el nombre de un santo en cada día, y algunas familias todavía felicitan con una frase o un detalle el día que coincide con el nombre de alguien. Así que en el cumpleaños de un amigo francés, lo seguro es *joyeux anniversaire*. Si vive en Montreal, *bonne fête* es lo que le dirá todo el mundo a su alrededor, y usarlo demuestra que lo sabes.",
        },
        {
          type: "p",
          text: "El cumpleaños en sí te sonará: una tarta, velas que soplar (*souffler ses bougies*) y la canción. Suele ser algo pequeño, en casa con la familia o los amigos cercanos, con una fiesta más grande para los números redondos. Algunas personas en Francia celebran también su santo como una segunda fiesta, más discreta, aunque muchas ya no lo hacen. Hay una costumbre que conviene saber antes de enviar nada: algunos francófonos creen que felicitar por adelantado trae mala suerte, y a otros les da igual. Si no sabes cómo es esa persona, felicítala el mismo día. Un retraso se arregla fácil con *avec un peu de retard*, «con un poco de retraso».",
        },
        { type: "h2", text: "La canción de cumpleaños en francés, y la que se canta en Quebec" },
        {
          type: "p",
          text: "En Francia la canción de cumpleaños lleva la misma melodía que el «Cumpleaños feliz», con *joyeux anniversaire* en cada verso y el nombre de la persona metido en el tercero. En Quebec se canta *bonne fête à toi*. Las dos encajan en la melodía que ya conoces, así que puedes cantar cualquiera esta noche en la mesa.",
        },
        {
          type: "table",
          head: ["Verso", "Francia", "Quebec", "Significado"],
          rows: [
            ["1", "Joyeux anniversaire", "Bonne fête à toi", "Feliz cumpleaños (a ti)"],
            ["2", "Joyeux anniversaire", "Bonne fête à toi", "Feliz cumpleaños (a ti)"],
            ["3", "Joyeux anniversaire, Camille", "Bonne fête, chère Camille", "Feliz cumpleaños, (querida) Camille"],
            ["4", "Joyeux anniversaire", "Bonne fête à toi", "Feliz cumpleaños (a ti)"],
          ],
        },
        {
          type: "p",
          text: "Quebec tiene una segunda canción de cumpleaños, y con mejor historia. El poeta Gilles Vigneault escribió *Gens du pays* después de que los cantantes Louise Forestier e Yvon Deschamps le retaran a escribir algo que sustituyera al «Happy Birthday», y los tres la cantaron por primera vez en el monte Royal de Montreal en junio de 1975, [según su entrada en la Wikipedia en francés](https://fr.wikipedia.org/wiki/Gens_du_pays). Desde entonces se canta en la Fête nationale de Quebec. En los cumpleaños se mete el nombre de la persona en el estribillo:",
        },
        {
          type: "quote",
          text: "Mon cher Julien, c'est à ton tour de te laisser parler d'amour.",
          cite: "Mi querido Julien, ahora te toca a ti oír cuánto te queremos. (Para una mujer: Ma chère Julie.)",
        },
        {
          type: "p",
          text: "Si la persona a la que escribes se crio en Quebec, esa frase en una tarjeta le dirá más que cualquier traducción.",
        },
        { type: "h2", text: "Felicitaciones de cumpleaños en francés para copiar, con su traducción" },
        {
          type: "p",
          text: "Empieza con *joyeux anniversaire* y su nombre, añade una frase de abajo y despídete a la francesa. Todas son lo bastante cortas para escribirlas de memoria y lo bastante sencillas para estar seguro de lo que dicen. La traducción de debajo cuenta lo que dice, no palabra por palabra, para que sepas qué tono envías.",
        },
        { type: "h3", text: "Para tu pareja" },
        {
          type: "quote",
          text: "Joyeux anniversaire, mon amour. Je t'aime un peu plus chaque année.",
          cite: "Feliz cumpleaños, mi amor. Te quiero un poco más cada año.",
        },
        {
          type: "quote",
          text: "Encore une année à tes côtés. Bon anniversaire, mon cœur.",
          cite: "Un año más a tu lado. Feliz cumpleaños, cariño.",
        },
        {
          type: "list",
          items: [
            "*Bon anniversaire à l'homme de ma vie.* Feliz cumpleaños al hombre de mi vida. (Para ella: *à la femme de ma vie*.)",
            "*Je suis tellement heureuse de fêter ça avec toi.* Estoy tan feliz de celebrarlo contigo. (Si escribe un hombre: *heureux*.)",
          ],
        },
        {
          type: "p",
          text: "Para *je t'aime* a secas, cómo se dice y por qué *je t'aime bien* es menos, mira [te quiero en francés](/blog/i-love-you-in-french).",
        },
        { type: "h3", text: "Para un amigo o una amiga" },
        {
          type: "quote",
          text: "Joyeux anniv ! On fête ça samedi ?",
          cite: "¡Feliz cumple! ¿Lo celebramos el sábado?",
        },
        {
          type: "list",
          items: [
            "*Bon anniversaire ! Que tous tes vœux se réalisent.* ¡Feliz cumpleaños! Que se cumplan todos tus deseos.",
            "*Joyeux anniversaire à ma meilleure amie.* Feliz cumpleaños a mi mejor amiga. (A un mejor amigo: *mon meilleur ami*.)",
            "*Profite bien de ta journée.* Disfruta mucho de tu día.",
          ],
        },
        { type: "h3", text: "Para tu madre, tu padre o la familia" },
        {
          type: "quote",
          text: "Joyeux anniversaire, Maman. Merci pour tout. Je t'embrasse fort.",
          cite: "Feliz cumpleaños, mamá. Gracias por todo. Un abrazo muy fuerte.",
        },
        {
          type: "list",
          items: [
            "*Bon anniversaire, Papa. Je pense fort à toi aujourd'hui.* Feliz cumpleaños, papá. Hoy pienso mucho en ti.",
            "*Je te souhaite plein de bonheur et une très belle journée.* Te deseo mucha felicidad y un día precioso.",
          ],
        },
        { type: "h3", text: "Para un compañero de trabajo, con vous" },
        {
          type: "list",
          items: [
            "*Joyeux anniversaire ! Je vous souhaite une excellente journée.* ¡Feliz cumpleaños! Que tenga un día estupendo.",
            "*Toute l'équipe vous souhaite un très joyeux anniversaire.* Todo el equipo le desea un muy feliz cumpleaños.",
          ],
        },
        { type: "h3", text: "Graciosas, con retraso, y cómo despedirte" },
        {
          type: "list",
          items: [
            "*Tu ne vieillis pas, tu te bonifies.* No te haces mayor, mejoras con los años. En francés se dice del buen vino, y ahí está la gracia.",
            "*Bon anniversaire avec un peu de retard !* ¡Feliz cumpleaños, con un poco de retraso! El arreglo fácil si se te pasó el día.",
            "**Despedidas**: *Bisous* (besos, para amigos y familia), *Gros bisous* (muchos besos), *Je t'embrasse* (cariñoso, familia cercana), *Amitiés* (cordial, para un compañero).",
          ],
        },
        {
          type: "p",
          text: "Para lo que va alrededor del francés, en tu idioma, el artículo de [ideas para tarjetas de cumpleaños](/blog/birthday-card-ideas) tiene mensajes de tres frases que combinan bien con una felicitación en francés arriba.",
        },
        { type: "h2", text: "Escribirlo en una tarjeta: tu o vous, género y puntuación" },
        {
          type: "p",
          text: "Tres detalles hacen que el francés escrito quede bien. Usa *te* y *tu* con quien tienes confianza y *vous* con quien tratarías de usted. Haz concordar con el género las palabras que cambian, según a quién escribes o quién eres tú. Y en Francia, deja un espacio antes de los signos de exclamación y de interrogación, que solo van al final.",
        },
        {
          type: "list",
          items: [
            "**Tu o vous.** *Je te souhaite* a tu pareja, un amigo o un niño; *je vous souhaite* a un compañero de trabajo, a los abuelos de tu pareja la primera vez o a un grupo.",
            "**Género.** *Cher* Paul, *chère* Julie. *Heureux* si el que está feliz es un hombre, *heureuse* si es una mujer. *Mon meilleur ami*, *ma meilleure amie*.",
            "**La edad.** En francés la edad se «tiene», como en español: *tu as 30 ans*, «tienes 30 años». Nunca *tu es 30*.",
            "**Minúscula.** *Anniversaire* no lleva mayúscula en medio de la frase.",
            "**Espacio.** *Joyeux anniversaire !* con un espacio antes del signo, como se imprime en Francia. En Quebec a menudo se omite, y en una tarjeta a nadie le importará.",
            "**Palabras del día**: *un gâteau d'anniversaire* (tarta de cumpleaños), *un cadeau d'anniversaire* (regalo de cumpleaños), *souffler ses bougies* (soplar las velas).",
          ],
        },
        { type: "h2", text: "Una tarjeta de cumpleaños en francés que se abre en su móvil" },
        {
          type: "p",
          text: "Si está lejos o el correo no llega a tiempo, aún puedes enviar una tarjeta que llegue el mismo día. Un [regalo digital](/gifts) de Ethos se abre en su móvil desde un enlace, con tu mensaje en el idioma en que lo escribas. Los botones y rótulos de la tarjeta salen en inglés o en español, así que tu francés es lo que lee. En la Tarjeta pop-up puedes cambiar incluso los banderines de la tarta, que por defecto dicen «feliz cumple», por *joyeux anniversaire*: cabe en el límite de 20 caracteres.",
        },
        {
          type: "template",
          slug: "popup-card",
          note: "Una tarjeta de papel que se abre y una tarta de tres pisos que se levanta del pliegue con su edad en el topper. Toca las velas, pide un deseo y sopla al móvil (o desliza) para apagarlas. Escribe tu *joyeux anniversaire* en la carta de dentro, a mano, con hasta ocho fotos detrás.",
        },
        {
          type: "template",
          slug: "birthday-cinema",
          note: "Un telón rojo se abre sobre su nombre en luces. Sopla las velas, salta el confeti y rueda una tira de película con tus fotos. Para quien prefiere un estreno a una tarjeta.",
        },
        {
          type: "template",
          slug: "passport",
          note: "Para un cumpleaños entre países: un pasaporte con su nombre en la portada, una ruta que se dibuja de tu ciudad a la suya, de Lisboa a Montreal o desde donde estés, un sello por cada foto y tu mensaje en la página del visado.",
        },
        {
          type: "p",
          text: "Cada una se paga una sola vez ({price:single}) y tiene una demo gratis para probarla antes en las [páginas de las plantillas](/templates/popup-card). Un regalo de pago se puede programar para que se abra a una hora concreta en su zona horaria, que es como funciona una [sorpresa de cumpleaños a medianoche](/blog/midnight-birthday-surprise-ideas) desde otro país. Tienes más ideas en la [página de cumpleaños](/occasions/birthday).",
        },
      ],
      faq: [
        {
          q: "¿Bonne fête significa feliz cumpleaños?",
          a: "En Quebec y en el resto del Canadá francófono, sí: *bonne fête* es la forma habitual de felicitar el cumpleaños. En Francia significa sobre todo feliz santo, el día del santo de tu nombre, o felices fiestas en general. Para un cumpleaños en Francia, di *joyeux anniversaire*.",
        },
        {
          q: "¿Qué diferencia hay entre joyeux anniversaire y bon anniversaire?",
          a: "Casi ninguna. Las dos significan feliz cumpleaños y las dos son francés de todos los días. *Joyeux* significa alegre y *bon* significa bueno, así que *joyeux anniversaire* suena un poco más festivo. Es la de la canción y la de casi todas las tarjetas, pero ninguna es incorrecta.",
        },
        {
          q: "¿Cómo se felicita el cumpleaños en el Canadá francófono?",
          a: "Se dice *bonne fête* y se canta *bonne fête à toi* con la melodía de siempre. En Quebec mucha gente también canta el estribillo de *Gens du pays*, de Gilles Vigneault, con el nombre de la persona: *Mon cher Julien, c'est à ton tour de te laisser parler d'amour*.",
        },
        {
          q: "¿Cómo se pronuncia bon anniversaire?",
          a: "Se dice bo-na-ni-ver-SER, de un tirón. La n de *bon* se pega a *anniversaire*, la r sale del fondo de la garganta y la e final no suena. Practícala despacio tres veces y luego a velocidad normal.",
        },
        {
          q: "¿Cómo se escribe feliz cumpleaños en francés en una tarjeta?",
          a: "Escribe *Joyeux anniversaire* y su nombre, luego una frase y una despedida: *Joyeux anniversaire, Camille ! Que tous tes vœux se réalisent. Bisous.* Usa *te* con quien tienes confianza y *vous* con un compañero de trabajo, y en Francia deja un espacio antes del signo de exclamación.",
        },
      ],
    },
  },
};
