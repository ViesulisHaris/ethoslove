import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "how-to-make-a-family-cookbook",
  published: "2026-12-26",
  occasion: "mothers-day",
  templates: ["recipe-box", "the-letter"],
  content: {
    en: {
      title: "How to Make a Family Cookbook: A Recipe Book That Lasts",
      description: "How to make a family cookbook step by step: getting recipes from relatives who never measure, what to write beside each one, layout, print and the old cards.",
      keyword: "how to make a family cookbook",
      lead: "To make a family cookbook, collect the recipes first, while the people who cook them can still answer questions, then test each one, write a line of story beside it, and choose print, PDF or both. Start with ten dishes, not a hundred. Below: the steps, the message that gets relatives to reply, what to write on each page, and how to keep the original cards safe.",
      takeaways: [
        "Start with the ten dishes everyone asks for. A finished small book beats an unfinished big one.",
        "Cook beside the relatives who don't measure, and write down what they actually do.",
        "Each recipe gets two or three lines of story: who made it, when, and the quirk.",
        "Scan the handwritten cards and print them beside the typed version. Keep the originals flat and dry.",
      ],
      body: [
        { type: "h2", text: "How to make a family cookbook, step by step" },
        {
          type: "p",
          text: "Making a family cookbook takes eight steps: choose a small first list, ask relatives for their recipes, test them, cooking the vague ones with the person who makes them, write every recipe the same way, add a few lines of story, sort them into chapters, pick a format, and print or share it. Most of the time goes on collecting.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Pick the first ten.** Ask everyone which dishes they'd be sad never to eat again. The names that come up twice are your first chapter.",
            "**Set a deadline and a reason.** \"For Grandma's 80th\" or \"for Mother's Day\" gets replies. \"Someday\" gets none.",
            "**Ask in writing, then follow up by phone.** The message below gets more answers than \"send me your recipes\".",
            "**Test them, and cook the vague ones together.** Make each dish once from what you've written. Where nobody can write it down, cook with the person, in person or on a video call, noting every handful and pinch.",
            "**Write each recipe the same way.** Ingredients in the order they're used, one step per line, units that match.",
            "**Add the story.** Two or three lines per recipe: who, when, and the thing everyone remembers.",
            "**Sort, then design.** Chapters first, then a simple layout you can repeat on every page.",
            "**Print, share, or both.** A printed copy for the kitchen, a PDF for the cousins who live far away.",
          ],
        },
        {
          type: "p",
          text: "The habit is older than it looks. The [Library of Congress](https://blogs.loc.gov/loc/2015/11/lcm-trending-food-glorious-food/) traces American community cookbooks to the Civil War: the first known one, Maria J. Moss's \"The Poetical Cook-Book\", was sold at Philadelphia's Great Central Fair in June 1864, and by the end of the First World War more than 5,000 charitable cookbooks had been published. A family cookbook is the same idea, made for one family's table.",
        },
        { type: "h2", text: "How to collect recipes from relatives who never measure" },
        {
          type: "p",
          text: "Ask for specific dishes by name, give a date, and offer to do the writing yourself. Then, for the cooks who measure by eye, stand beside them while they cook and write down what they really do. A recipe dictated from memory usually loses the step the cook stopped noticing years ago.",
        },
        { type: "p", text: "A message you can send to the family group today:" },
        {
          type: "quote",
          text: "I'm making a family cookbook for Grandma's 80th in May. Could you each send me the one dish of yours you'd want in it, plus one line about when you make it? A photo of the card or a voice note is fine. I'll type everything up. By 1 March, please.",
        },
        { type: "p", text: "And for the person whose recipe nobody can copy:" },
        {
          type: "quote",
          text: "Can I come over on Sunday and watch you make the stew? I'll bring the meat and a notebook. I want to get it down properly this time.",
        },
        {
          type: "list",
          items: [
            "**Measure their handful.** Before it goes in the bowl, tip it into a measuring cup or onto a scale. Do the same with the pinch, the glug and \"until it looks right\".",
            "**Film their hands.** Ten seconds of how they fold the dough or test the sauce says more than a paragraph.",
            "**Ask what they leave out.** \"Is there anything you do that isn't in the recipe?\" is the question that finds the secret ingredient.",
            "**Record the voice.** A voice note of them talking through the dish is worth keeping even if you never print a word of it.",
          ],
        },
        {
          type: "p",
          text: "Don't wait for a reason. When Hurricane Katrina destroyed New Orleans homes in 2005, families lost their recipes along with everything else. The Times-Picayune became a clearing house where readers swapped the ones they'd lost, and the result became a book, \"Cooking Up a Storm\" (2008), which the Library of Congress article above describes.",
        },
        { type: "h2", text: "What to write beside each recipe" },
        {
          type: "p",
          text: "Beside each recipe, write who made it, when the family ate it, and one detail nobody outside the family would know: the pan with the broken handle, the cousin who always picks the raisins out. Two or three sentences are enough. They turn a list of ingredients into the page people read aloud at the table.",
        },
        { type: "quote", text: "Nana's lemon cake. Made for every birthday from 1971 until she stopped baking, always slightly sunk in the middle, which she insisted was on purpose." },
        { type: "quote", text: "Dad's Saturday pancakes. The first one is always ugly, and he always eats it standing up so nobody sees." },
        { type: "quote", text: "Aunt Rosa's rice. She never wrote it down. This is what I measured in her kitchen last spring, with her telling me I was using too much salt." },
        {
          type: "p",
          text: "Under the story, a short \"notes\" line helps the next cook: what to serve it with, what can be swapped, and what happens if you don't let it rest. Put a photo of the cook beside the dish, not only the food. In twenty years, the people will matter more than the plating.",
        },
        { type: "h2", text: "How to organise a family recipe book" },
        {
          type: "p",
          text: "Organise a family recipe book in the way your family talks about food. If people say \"Grandpa's curry\", sort by person. If they say \"what we have at Christmas\", sort by occasion. Sorting by course, starters to desserts, is easiest to search but loses the family feel. Many books mix two: people as chapters, courses inside.",
        },
        {
          type: "table",
          head: ["Sort by", "Works best when", "Watch out for"],
          rows: [
            ["Person", "A few cooks each have their signature dishes", "One relative ends up with half the book"],
            ["Occasion", "Food is tied to holidays and birthdays", "Everyday dishes with no occasion"],
            ["Course", "The book will be cooked from weekly", "It reads like any other cookbook"],
            ["Branch of the family", "Two families are joining, or a reunion", "Recipes both sides claim"],
          ],
        },
        {
          type: "p",
          text: "Whatever you choose, write every recipe in one format: ingredients in the order you use them, then numbered steps. If part of the family cooks in cups and part in grams, give both for the baking, where it matters most. Put three things at the top of every recipe: how many it feeds, the oven temperature and the pan size. An old card that says \"moderate oven\" is the one to test first. Add a contents page, and one page at the front with the family tree or a group photo.",
        },
        { type: "h2", text: "Printed, PDF or both: choosing the format" },
        {
          type: "p",
          text: "Most families do best with both: one printed copy for each kitchen, and a PDF that every relative can open on a phone in the supermarket. Print gives you the heirloom. The PDF means the recipe is never lost when the book is, and adding next year's recipes costs nothing.",
        },
        {
          type: "table",
          head: ["Format", "Good for", "Keep in mind"],
          rows: [
            ["Online cookbook printing service", "Relatives send recipes through a link, and you get a bound book", "Printing and delivery take time, so check the service's estimate before you promise a date"],
            ["Photo book service or a design tool such as Canva", "Full control of the look, lots of photos", "You type and lay out every page yourself"],
            ["Ring binder with sleeves", "A book that grows and wipes clean", "Less of a gift on the day"],
            ["Shared document or PDF", "Free, quick, on every phone", "Easy to forget unless someone prints it"],
          ],
        },
        {
          type: "p",
          text: "For the kitchen copy, choose a binding that lies flat, such as spiral or ring, so it stays open at the page while your hands are covered in flour. Print the scanned handwritten card next to the typed recipe: the typed one is for cooking, the handwriting is what people will look for.",
        },
        { type: "h2", text: "How to keep the original recipe cards safe" },
        {
          type: "p",
          text: "Keep the originals flat, dry and out of the kitchen. Scan or photograph every card, front and back, and cook from a copy. When you do want a card at the stove, slide it into a clear polyester sleeve. Never use self-stick \"magnetic\" photo albums: over time they discolour paper and tear it on removal.",
        },
        {
          type: "p",
          text: "Most of that advice comes from [Mary Lynn Ritzenthaler](https://www.archives.gov/publications/prologue/2016/fall/family-archives-recipes), who led the National Archives Conservation Laboratory. She also suggests storing recipes unfolded, adding no new folds, handling them with clean dry hands, and keeping a large collection in archival folders and boxes, with scans for everyday use. Newspaper clippings need extra care, because newsprint is usually poor-quality paper: handle them as little as you can and keep them in sleeves.",
        },
        {
          type: "tip",
          title: "Scan both sides",
          text: "The back of a recipe card is where the notes hide: \"double this for Easter\", a phone number, a date. Photograph both sides in daylight, flat on a table, and name each file after the dish and the cook.",
        },
        { type: "h2", text: "Family recipe book ideas and when to give it" },
        {
          type: "p",
          text: "A family recipe book works as a gift for a milestone birthday, a wedding, Mother's Day, a child leaving home or a family reunion. Give yourself about three months: a month for replies, a month for cooking and typing, and a month for design and printing. Mother's Day falls in March or early April in the UK and in May in the US and many other countries, so count back three months from yours.",
        },
        {
          type: "list",
          items: [
            "**The wedding book.** Both families send one recipe each, so the couple start with dishes from both sides.",
            "**The leaving-home book.** The twelve dinners they grew up on, written for one person and a small pan.",
            "**The grandparent book.** Their recipes plus answers to questions about their childhood kitchen. A grandparent making one for a grandchild can open it with a [letter to a granddaughter](/blog/letter-to-my-granddaughter) or grandson.",
            "**The holiday book.** Only what the family eats on its big days, in the order it's served.",
            "**The memorial book.** Someone's recipes gathered after they've gone, with a page from everyone who ate at their table.",
          ],
        },
        {
          type: "p",
          text: "If the book won't be ready for the day, send something on the day that says it's coming. One recipe, sent as a [digital gift](/gifts) with a note promising the rest, keeps the surprise and buys you time. For more on writing to the cook in question, see our guide to a [letter to your mother](/blog/letter-to-mom-from-daughter), the [Mother's Day page](/occasions/mothers-day) and these [birthday wishes for a grandma](/blog/happy-birthday-grandma). The two templates below each have a free demo.",
        },
        {
          type: "template",
          slug: "recipe-box",
          note: "One recipe for the cook who taught you, as a card on a kitchen counter. You write up to six ingredients, real ones or \"a whole Sunday of your time\". She tilts her phone to pour each into the bowl, shakes it to stir, and the card turns over into your letter with your photos clipped to it. There's no separate space for the method, so if it's a real recipe, put the steps in the letter. There are buttons for phones that can't feel a tilt. Premium ([prices](/pricing)).",
        },
        {
          type: "template",
          slug: "the-letter",
          note: "For the dedication that opens the book, sent on the day. She breaks a wax seal and your words appear in handwriting on a candle-lit desk. {note:The free version is a short note of up to 500 characters; photos and the full letter come with \"Make it special\", paid once.|It's free, photos included.}",
        },
      ],
      faq: [
        {
          q: "What is the best website to create a family cookbook?",
          a: "It depends on who does the work. If you want relatives to submit their own recipes through a link and receive a bound book, use an online cookbook printing service. If you want full control of the design, use a photo book service or a design tool such as Canva. For a free version, a shared document exported as a PDF works.",
        },
        {
          q: "Is there a difference between a recipe book and a cookbook?",
          a: "In everyday use, most people treat them as the same thing. \"Recipe book\" often means a personal collection, sometimes handwritten or kept in a binder, while \"cookbook\" is more often used for a printed, published book. A family cookbook is both: personal recipes, bound like a real book.",
        },
        {
          q: "What should I include in a family cookbook?",
          a: "Include the recipes everyone asks for, a short story beside each one, a photo of the cook, scans of the handwritten cards, a contents page and a page at the front about the family. Notes on swaps, serving and timing help whoever cooks from it next.",
        },
        {
          q: "How long does it take to make a family cookbook?",
          a: "Plan on about three months for a book of twenty to forty recipes: a month to collect recipes, a month to cook, test and type them, and a month to design and print. Collecting takes longest, so set relatives a firm date and follow up by phone.",
        },
        {
          q: "How do I get recipes from someone who doesn't measure?",
          a: "Cook beside them and measure what they do. Before each handful or pinch goes in, tip it into a measuring cup or onto a scale and write it down. Film their hands for the tricky steps, and ask what they do that isn't in the recipe.",
        },
      ],
    },
    es: {
      title: "Cómo hacer un recetario familiar con las recetas de casa",
      description: "Cómo hacer un recetario familiar paso a paso: sacar las recetas a quien nunca mide, qué escribir junto a cada una, el formato, imprimirlo y las fichas antiguas.",
      keyword: "cómo hacer un recetario familiar",
      lead: "Para hacer un recetario familiar, recoge primero las recetas, mientras quien las cocina pueda responder preguntas; luego prueba cada una, escribe al lado un par de líneas de historia y elige papel, PDF o los dos. Empieza con diez platos, no con cien. Abajo tienes los pasos, el mensaje que consigue respuestas, qué escribir en cada página y cómo guardar las fichas originales.",
      takeaways: [
        "Empieza por los diez platos que todos piden. Un recetario pequeño terminado vale más que uno grande a medias.",
        "Cocina al lado de quien no mide nada y apunta lo que hace de verdad.",
        "Cada receta lleva dos o tres líneas de historia: quién la hacía, cuándo y el detalle que todos recuerdan.",
        "Escanea las fichas escritas a mano e imprímelas junto a la versión pasada a limpio. Guarda los originales planos y secos.",
      ],
      body: [
        { type: "h2", text: "Cómo hacer un recetario familiar, paso a paso" },
        {
          type: "p",
          text: "Hacer un recetario familiar lleva ocho pasos: elegir una primera lista corta, pedir las recetas a la familia, probarlas, cocinando las que van a ojo con quien las prepara, escribirlas todas igual, añadir algo de historia, ordenarlas por capítulos, elegir el formato e imprimirlo o compartirlo. Casi todo el tiempo se va en recoger.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Elige las diez primeras.** Pregunta a todos qué platos les daría pena no volver a comer nunca. Los que salen dos veces son tu primer capítulo.",
            "**Pon fecha y motivo.** «Para los 80 de la abuela» o «para el Día de la Madre» consigue respuestas. «Algún día», ninguna.",
            "**Pídelo por escrito y luego llama.** El mensaje de abajo funciona mejor que «mandadme vuestras recetas».",
            "**Pruébalas y cocina en compañía las que van a ojo.** Haz cada plato una vez siguiendo lo que has apuntado. Las que nadie sabe escribir, cocínalas con quien las prepara, en persona o por videollamada, apuntando cada puñado y cada pizca.",
            "**Escribe todas las recetas igual.** Ingredientes en el orden en que se usan, un paso por línea, las mismas medidas.",
            "**Añade la historia.** Dos o tres líneas por receta: quién, cuándo y lo que todos recuerdan.",
            "**Ordena y luego diseña.** Primero los capítulos, después una maqueta sencilla que se repita en cada página.",
            "**Imprime, comparte o las dos cosas.** Un ejemplar en papel para la cocina y un PDF para los primos que viven lejos.",
          ],
        },
        {
          type: "p",
          text: "La costumbre es más antigua de lo que parece. La [Biblioteca del Congreso de Estados Unidos](https://blogs.loc.gov/loc/2015/11/lcm-trending-food-glorious-food/) sitúa los primeros recetarios comunitarios en la guerra de Secesión: el primero que se conoce, «The Poetical Cook-Book» de Maria J. Moss, se vendió en la Great Central Fair de Filadelfia en junio de 1864, y al acabar la Primera Guerra Mundial ya se habían publicado más de 5.000 recetarios benéficos. Un recetario familiar es la misma idea, hecha para la mesa de una sola familia.",
        },
        { type: "h2", text: "Cómo sacar las recetas a quien nunca mide" },
        {
          type: "p",
          text: "Pide platos concretos por su nombre, pon una fecha y ofrécete a escribirlo todo tú. Con quien cocina a ojo, quédate a su lado mientras cocina y apunta lo que hace de verdad. Una receta dictada de memoria suele perder justo el paso en el que quien cocina dejó de fijarse hace años.",
        },
        { type: "p", text: "Un mensaje que puedes mandar hoy al grupo de la familia:" },
        {
          type: "quote",
          text: "Estoy haciendo un recetario familiar para los 80 de la abuela en mayo. ¿Me mandáis cada uno el plato vuestro que querríais que estuviera, con una frase sobre cuándo lo hacéis? Vale una foto de la receta o un audio. Yo lo paso todo a limpio. Antes del 1 de marzo, porfa.",
        },
        { type: "p", text: "Y para la persona cuya receta nadie consigue copiar:" },
        {
          type: "quote",
          text: "¿Puedo ir el domingo a ver cómo haces el cocido? Llevo yo la carne y una libreta. Esta vez quiero apuntarlo bien.",
        },
        {
          type: "list",
          items: [
            "**Mide su puñado.** Antes de que caiga en el bol, échalo en un vaso medidor o en la báscula. Lo mismo con la pizca, el chorrito y el «hasta que tenga buena pinta».",
            "**Graba sus manos.** Diez segundos de cómo dobla la masa o prueba la salsa dicen más que un párrafo.",
            "**Pregunta qué se calla.** «¿Haces algo que no esté en la receta?» es la pregunta que encuentra el ingrediente secreto.",
            "**Graba su voz.** Un audio en el que te cuenta el plato merece la pena aunque nunca imprimas una palabra.",
          ],
        },
        {
          type: "p",
          text: "No esperes a tener un motivo. Cuando el huracán Katrina destrozó casas de Nueva Orleans en 2005, muchas familias perdieron sus recetas junto con todo lo demás. El periódico The Times-Picayune se convirtió en un punto de intercambio donde los lectores recuperaban las que habían perdido, y el resultado acabó en un libro, «Cooking Up a Storm» (2008), del que habla el artículo de la Biblioteca del Congreso citado arriba.",
        },
        { type: "h2", text: "Qué escribir junto a cada receta" },
        {
          type: "p",
          text: "Junto a cada receta, escribe quién la hacía, cuándo se comía en casa y un detalle que nadie de fuera conocería: la sartén con el mango roto, el primo que siempre aparta las pasas. Con dos o tres frases basta. Convierten una lista de ingredientes en la página que se lee en voz alta en la mesa.",
        },
        { type: "quote", text: "El bizcocho de limón de la abuela. Lo hizo en cada cumpleaños desde 1971 hasta que dejó de hornear, siempre un poco hundido por el centro, y ella juraba que era a propósito." },
        { type: "quote", text: "Las tortitas de los sábados de papá. La primera siempre sale fea, y él siempre se la come de pie para que nadie la vea." },
        { type: "quote", text: "El arroz de la tía Rosa. Nunca lo escribió. Esto es lo que medí en su cocina la primavera pasada, con ella diciéndome que le estaba echando demasiada sal." },
        {
          type: "p",
          text: "Debajo de la historia, una línea de «notas» ayuda a quien cocine después: con qué se sirve, qué se puede cambiar y qué pasa si no lo dejas reposar. Pon una foto de quien lo cocinaba junto al plato, no solo la comida. Dentro de veinte años importarán más las personas que la presentación.",
        },
        { type: "h2", text: "Cómo organizar un recetario familiar" },
        {
          type: "p",
          text: "Organiza el recetario como habla tu familia de la comida. Si decís «el curry del abuelo», ordénalo por personas. Si decís «lo que comemos en Navidad», por ocasiones. Ordenarlo por platos, de entrantes a postres, facilita buscar pero pierde el aire de familia. Muchos recetarios mezclan dos: personas como capítulos y platos dentro.",
        },
        {
          type: "table",
          head: ["Ordenar por", "Funciona mejor cuando", "Cuidado con"],
          rows: [
            ["Persona", "Unos pocos cocineros tienen sus platos estrella", "Que un pariente acabe ocupando medio libro"],
            ["Ocasión", "La comida va unida a fiestas y cumpleaños", "Los platos de diario, que no tienen ocasión"],
            ["Tipo de plato", "Se va a cocinar con él cada semana", "Que parezca un recetario cualquiera"],
            ["Rama de la familia", "Se unen dos familias o hay una reunión", "Las recetas que reclaman los dos lados"],
          ],
        },
        {
          type: "p",
          text: "Elijas lo que elijas, escribe cada receta con el mismo formato: ingredientes en el orden en que se usan y luego los pasos numerados. Si una parte de la familia mide en tazas y otra en gramos, pon las dos medidas en la repostería, que es donde más importa. Arriba de cada receta pon tres cosas: para cuántos es, la temperatura del horno y el tamaño del molde. La ficha antigua que dice «horno medio» es la primera que hay que probar. Añade un índice y, al principio, una página con el árbol familiar o una foto de grupo.",
        },
        { type: "h2", text: "En papel, en PDF o las dos cosas: cómo elegir el formato" },
        {
          type: "p",
          text: "A casi todas las familias les va mejor tener las dos cosas: un ejemplar impreso para cada cocina y un PDF que cualquiera pueda abrir en el móvil desde el súper. El papel es la herencia. El PDF hace que la receta no se pierda aunque se pierda el libro, y añadir las recetas del año que viene no cuesta nada.",
        },
        {
          type: "table",
          head: ["Formato", "Va bien para", "Ten en cuenta"],
          rows: [
            ["Servicio online de impresión de recetarios", "Que la familia mande sus recetas por un enlace y recibir un libro encuadernado", "Imprimir y enviar lleva tiempo: mira el plazo que da el servicio antes de prometer una fecha"],
            ["Servicio de fotolibros o una herramienta de diseño como Canva", "Control total del aspecto, muchas fotos", "Escribes y maquetas tú cada página"],
            ["Carpeta de anillas con fundas", "Un recetario que crece y se limpia con un trapo", "Luce menos como regalo el día que lo das"],
            ["Documento compartido o PDF", "Gratis, rápido, en todos los móviles", "Se olvida fácilmente si nadie lo imprime"],
          ],
        },
        {
          type: "p",
          text: "Para el ejemplar de la cocina, elige una encuadernación que se quede abierta sola, como la de espiral o la de anillas, para que no se cierre mientras tienes las manos llenas de harina. Imprime el escaneo de la ficha manuscrita junto a la receta pasada a limpio: la limpia es para cocinar; su letra es lo que la gente va a buscar.",
        },
        { type: "h2", text: "Cómo guardar las fichas de recetas originales" },
        {
          type: "p",
          text: "Guarda los originales planos, secos y fuera de la cocina. Escanea o fotografía cada ficha por las dos caras y cocina con una copia. Si quieres tener una ficha junto a los fogones, métela en una funda transparente de poliéster. Nunca uses álbumes adhesivos «magnéticos»: con el tiempo amarillean el papel y lo rompen al despegarlo.",
        },
        {
          type: "p",
          text: "Casi todo este consejo es de [Mary Lynn Ritzenthaler](https://www.archives.gov/publications/prologue/2016/fall/family-archives-recipes), que dirigió el laboratorio de conservación de los Archivos Nacionales de Estados Unidos. También recomienda guardar las recetas desplegadas, no hacerles dobleces nuevos, tocarlas con las manos limpias y secas, y conservar una colección grande en carpetas y cajas de archivo, con escaneos para el uso diario. Los recortes de periódico necesitan más cuidado, porque el papel de periódico suele ser de mala calidad: tócalos lo menos posible y guárdalos en fundas.",
        },
        {
          type: "tip",
          title: "Escanea las dos caras",
          text: "Detrás de la ficha es donde se esconden las notas: «el doble para Semana Santa», un teléfono, una fecha. Fotografía las dos caras con luz natural, sobre una mesa, y nombra cada archivo con el plato y quien lo cocinaba.",
        },
        { type: "h2", text: "Ideas de recetario familiar y cuándo regalarlo" },
        {
          type: "p",
          text: "Un recetario familiar es buen regalo para un cumpleaños redondo, una boda, el Día de la Madre, un hijo que se va de casa o una reunión familiar. Date unos tres meses: uno para las respuestas, otro para cocinar y pasar a limpio, y otro para el diseño y la impresión. Si el Día de la Madre cae en mayo donde vives, empieza como tarde a principios de febrero.",
        },
        {
          type: "list",
          items: [
            "**El de boda.** Cada familia manda una receta, para que la pareja empiece con platos de los dos lados.",
            "**El de irse de casa.** Las doce cenas con las que creció, escritas para una persona y una sartén pequeña.",
            "**El de los abuelos.** Sus recetas y sus respuestas sobre la cocina de su infancia. Si es una abuela o un abuelo quien lo hace para sus nietos, puede abrirlo con unas [frases para su nieta](/blog/letter-to-my-granddaughter) o su nieto.",
            "**El de las fiestas.** Solo lo que la familia come en sus días grandes, en el orden en que se sirve.",
            "**El de recuerdo.** Las recetas de alguien que ya no está, con una página de cada persona que comió en su mesa.",
          ],
        },
        {
          type: "p",
          text: "Si el recetario no va a estar listo para el día, manda algo ese día que diga que está en camino. Una receta, enviada como [regalo digital](/gifts) con una nota que promete el resto, mantiene la sorpresa y te da tiempo. Para escribirle a quien cocina, mira nuestra guía de [carta para tu madre](/blog/letter-to-mom-from-daughter), la [página del Día de la Madre](/occasions/mothers-day) y estas [felicitaciones para una abuela](/blog/happy-birthday-grandma). Las dos plantillas de abajo tienen una demo gratis.",
        },
        {
          type: "template",
          slug: "recipe-box",
          note: "Una receta para quien te enseñó a cocinar, en una ficha sobre la encimera. Escribes hasta seis ingredientes, de verdad o del tipo «un domingo entero de tu tiempo». Ella inclina el móvil para echar cada uno en el bol, lo agita para mezclar y la ficha se da la vuelta y se convierte en tu carta, con tus fotos sujetas con clip. No hay un apartado para la preparación, así que, si es una receta de verdad, pon los pasos en la carta. Hay botones para los móviles que no notan la inclinación. Premium ([precios](/pricing)).",
        },
        {
          type: "template",
          slug: "the-letter",
          note: "Para la dedicatoria que abre el recetario, enviada el mismo día. Rompe un sello de lacre y tus palabras aparecen escritas a mano sobre un escritorio a la luz de una vela. {note:La versión gratis es una nota corta de hasta 500 caracteres; las fotos y la carta completa vienen con «Hazlo especial», de pago único.|Es gratis, con fotos incluidas.}",
        },
      ],
      faq: [
        {
          q: "¿Cuál es la mejor web para hacer un recetario familiar?",
          a: "Depende de quién vaya a hacer el trabajo. Si quieres que la familia mande sus recetas por un enlace y recibir un libro encuadernado, usa un servicio online de impresión de recetarios. Si quieres controlar todo el diseño, un servicio de fotolibros o una herramienta como Canva. Para una versión gratis, sirve un documento compartido exportado en PDF.",
        },
        {
          q: "¿Hay diferencia entre un recetario y un libro de cocina?",
          a: "En el uso diario, casi todo el mundo los trata como lo mismo. «Recetario» suele referirse a una colección personal, a veces escrita a mano o en una carpeta, y «libro de cocina» se usa más para un libro impreso y publicado. Un recetario familiar es las dos cosas: recetas personales encuadernadas como un libro de verdad.",
        },
        {
          q: "¿Qué debe llevar un recetario familiar?",
          a: "Las recetas que todos piden, una historia corta junto a cada una, una foto de quien la cocinaba, las fichas escritas a mano escaneadas, un índice y una página al principio sobre la familia. Unas notas sobre sustituciones, cómo servirlo y tiempos ayudan a quien cocine después.",
        },
        {
          q: "¿Cuánto se tarda en hacer un recetario familiar?",
          a: "Calcula unos tres meses para un recetario de veinte a cuarenta recetas: un mes para recogerlas, otro para cocinarlas, probarlas y pasarlas a limpio, y otro para diseñarlo e imprimirlo. Lo que más tarda es recoger, así que pon una fecha firme y llama a quien no conteste.",
        },
        {
          q: "¿Cómo saco una receta a alguien que cocina a ojo?",
          a: "Cocina a su lado y mide lo que hace. Antes de que caiga cada puñado o cada pizca, échalo en un vaso medidor o en la báscula y apúntalo. Graba sus manos en los pasos difíciles y pregúntale qué hace que no esté en la receta.",
        },
      ],
    },
  },
};
