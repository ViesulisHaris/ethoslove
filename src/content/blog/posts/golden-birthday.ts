import type { BlogPost } from "../types";

export const post: BlogPost = {
  slug: "golden-birthday",
  published: "2026-12-05",
  updated: "2026-12-20",
  occasion: "birthday",
  templates: ["balloons", "popup-card", "birthday-cinema"],
  content: {
    en: {
      title: "Golden birthday: what it is, how to find yours, ideas",
      description: "What a golden birthday is, a table to find yours from the 1st to the 31st, what double golden and diamond birthdays mean, and ideas and wishes for the day.",
      keyword: "golden birthday",
      lead: "A golden birthday is the birthday when you turn the same age as the day of the month you were born: born on the 25th, it's your 25th birthday. Everyone gets exactly one, somewhere between 1 and 31, and it isn't your 50th. Below is a table to find yours and see who has one in 2027, what double golden and the newer names mean, and ideas and wishes built around the number.",
      takeaways: [
        "Your golden birthday is the year your age matches your birth date: 25 on the 25th. You get one, between 1 and 31.",
        "Missed it? A double golden birthday is twice your date: 50 for someone born on the 25th.",
        "Someone born on 29 February never turns 29 on a real 29 February: that year can't be a leap year.",
        "Build the day around the number: 25 notes, 25 songs, 25 photos, and a message at the minute they turn.",
      ],
      body: [
        { type: "h2", text: "What is a golden birthday?" },
        {
          type: "p",
          text: "A golden birthday is the birthday when your age matches the day of the month you were born: 25 on the 25th, 7 on the 7th. Some people call it a champagne birthday or a lucky birthday. Everyone gets exactly one, at an age between 1 and 31, and that is what makes it worth a fuss.",
        },
        {
          type: "p",
          text: "The number on the cake and the number on the calendar agree. [Wiktionary](https://en.wiktionary.org/wiki/golden_birthday) files it as slang for \"a birthday on which the date matches the number of one's age\", with the example \"I'm turning 25 on the 25th so it's my golden birthday.\" The \"lucky\" part is tradition, not a promise. Some people also call a 50th a golden birthday, after the golden jubilee and the golden wedding anniversary, the way a 25th can be a silver birthday. That's a different day; this post is about the one where the age matches the date.",
        },
        {
          type: "list",
          items: [
            "Born on 3 April: your golden birthday was your 3rd, on 3 April.",
            "Born on 16 August: it's your 16th, which makes it a sweet sixteen and a golden birthday at once.",
            "Born on 30 November: you wait until you turn 30.",
            "Born on the 1st of any month: you had it at 1, and nobody asked your opinion.",
          ],
        },
        {
          type: "p",
          text: "Because no month has more than 31 days, nobody has a golden birthday after 31.",
        },
        {
          type: "p",
          text: "Two quirks of the calendar. Someone born on 29 February has their golden birthday at 29, but it never lands on a real 29 February. They were born in a leap year, which is always an even year, so 29 years later it's an odd year, and odd years are never leap years. They celebrate on 28 February or 1 March, as in most years. And golden birthdays at 13 are a little rarer than most: [Mental Floss](https://www.mentalfloss.com/culture/most-least-common-birthdays-america), reporting a Visual Capitalist analysis of US birth data from the National Center for Health Statistics for 1989 to 2024, says the 13th is the least common birthday of the month in several months, so fewer people are born on it.",
        },
        { type: "h2", text: "How to find your golden birthday: a table from the 1st to the 31st" },
        {
          type: "p",
          text: "Take the day of the month you were born: that's the age. Add it to the year you were born and you have the year. Born on 22 June 2005: 2005 plus 22 is 2027, so the golden birthday is 22 June 2027, a Tuesday.",
        },
        {
          type: "p",
          text: "The last column below is who's having one in 2027, handy if you're planning for a child, a friend or a partner.",
        },
        {
          type: "table",
          head: ["Born on the", "Golden birthday at", "Double golden at", "Golden in 2027 if born in"],
          rows: [
["1st", "1", "2", "2026"],
            ["2nd", "2", "4", "2025"],
            ["3rd", "3", "6", "2024"],
            ["4th", "4", "8", "2023"],
            ["5th", "5", "10", "2022"],
            ["6th", "6", "12", "2021"],
            ["7th", "7", "14", "2020"],
            ["8th", "8", "16", "2019"],
            ["9th", "9", "18", "2018"],
            ["10th", "10", "20", "2017"],
            ["11th", "11", "22", "2016"],
            ["12th", "12", "24", "2015"],
            ["13th", "13", "26", "2014"],
            ["14th", "14", "28", "2013"],
            ["15th", "15", "30", "2012"],
            ["16th", "16", "32", "2011"],
            ["17th", "17", "34", "2010"],
            ["18th", "18", "36", "2009"],
            ["19th", "19", "38", "2008"],
            ["20th", "20", "40", "2007"],
            ["21st", "21", "42", "2006"],
            ["22nd", "22", "44", "2005"],
            ["23rd", "23", "46", "2004"],
            ["24th", "24", "48", "2003"],
            ["25th", "25", "50", "2002"],
            ["26th", "26", "52", "2001"],
            ["27th", "27", "54", "2000"],
            ["28th", "28", "56", "1999"],
            ["29th", "29", "58", "1998"],
            ["30th", "30", "60", "1997"],
            ["31st", "31", "62", "1996"],
          ],
        },
        { type: "h2", text: "Double golden, emerald, platinum, diamond and crown birthdays" },
        {
          type: "p",
          text: "A double golden birthday is twice your birth date: 28 for someone born on the 14th. Emerald, platinum, diamond and crown birthdays play the same game with your birth month, your birth year or the digits reversed. The golden birthday picked up these relatives mostly on TikTok, and [The Daily Dot](https://dailydot.com/emerald-birthday) rounded them up in 2024.",
        },
        {
          type: "p",
          text: "The names aren't fixed, so check which version someone means before you plan around it:",
        },
        {
          type: "list",
          items: [
            "**Double golden:** twice your birth date. Born on the 14th, you're double golden at 28. It's the one people use when they missed the first.",
            "**Triple golden:** three times the date, so 42 for someone born on the 14th. A third chance for anyone born early in the month.",
            "**Emerald:** your age matches your birth month. Born in May, it was your 5th. Everyone has had it by 12.",
            "**Platinum:** the golden number with its digits swapped, so 52 for someone born on the 25th. Other lists use platinum for the birth-year version below.",
            "**Diamond:** your age matches the last two digits of your birth year. Born in 1960, it was your 60th, in 2020. This is the answer to \"what's it called when you turn the age of your birth year\", though some say platinum.",
            "**Crown:** golden and diamond at once. Born on the 15th in 2015: on the 15th birthday, in 2030, your age, your birth date and the last two digits of your birth year all read 15.",
          ],
        },
        { type: "h2", text: "Golden birthday ideas built around the number" },
        {
          type: "p",
          text: "The best golden birthday ideas use the number, because that's the part that only works this year: 25 songs, 25 notes or 25 photos for a 25th, a treasure hunt with seven clues for a 7th, and a message at the minute they turn. The gold theme comes free, so keep it to one or two things.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**One song from every year they've been alive.** For a 25th, 25 songs, from the year they were born to now. It takes an evening with a list of each year's hits, and they'll hear their own life in order.",
            "**The number in notes.** Ask 25 people for one line each, or write 25 yourself. Our [reasons why I love you](/blog/reasons-why-i-love-you) post has a way in if you're writing all of them.",
            "**A photo from every year.** One per birthday since the first. Parents and grandparents usually have the early ones in a drawer.",
            "**Book the golden hour.** Dinner, a picnic or a walk timed for the hour before sunset. Check the sunset time for the day and arrive 45 minutes earlier.",
            "**Gold, but one thing.** Gold number balloons, or a cake with gold candles. A whole room of gold looks like a shop window.",
            "**A treasure hunt with the right number of clues.** For a 7-year-old, seven clues and a pile of gold chocolate coins at the end.",
            "**Start at the minute they turn.** A message at midnight on the day, or a gift timed to open then. Our [midnight birthday surprise ideas](/blog/midnight-birthday-surprise-ideas) have a timeline.",
          ],
        },
        {
          type: "tip",
          title: "If the number is small",
          text: "A golden birthday at 2 or 3 is really for the photos and the grandparents. Do the cake, a gold balloon with the number, and one picture of them next to it. You can show it to them at their double golden.",
        },
        { type: "h2", text: "Golden birthday ideas by age" },
        {
          type: "p",
          text: "What fits a golden birthday depends mostly on the age, since it can fall anywhere from 1 to 31. Under 7 it's a family party and a photo with the number; from 7 to 12, friends and a theme; teenagers want a say in the plan; from 20 to 31, a dinner or a trip.",
        },
        {
          type: "table",
          head: ["Age", "What fits", "Something to try"],
          rows: [
            ["1 to 6", "A small party for the family", "Their age in gold balloons and a photo with the number"],
            ["7 to 12", "A party with friends and a theme", "A treasure hunt with as many clues as their age"],
            ["13 to 19", "Something with friends, often their first say in the plan", "A \"golden ticket\" in a chocolate bar that reveals the real present"],
            ["20 to 31", "A dinner or a trip; the last golden birthdays anyone gets", "One song from each year of their life, played on the way there"],
          ],
        },
        {
          type: "p",
          text: "Thirty-one on the 31st is the last golden birthday anyone can have, and it only exists for people born in January, March, May, July, August, October and December. If you know one, it deserves a toast.",
        },
        { type: "h2", text: "Golden birthday wishes and what to write" },
        {
          type: "p",
          text: "A good golden birthday message says the number and the date, then one thing from their year or their life, then what you hope for next. Three sentences are enough: \"Twenty-five on the 25th\" does the joke, and the line about them is the one they keep. A few to borrow:",
        },
        {
          type: "quote",
          text: "Happy golden birthday. Twenty-five on the 25th, and you only get one, so I'm making a fuss whether you like it or not.",
        },
        {
          type: "quote",
          text: "Thirty on the 30th. I've been at eight of your birthdays, and this is the one the calendar saved for you. Happy golden birthday, love.",
        },
        {
          type: "quote",
          text: "Seven on the 7th. Seven candles, seven balloons and one very happy you. Happy golden birthday.",
        },
        {
          type: "quote",
          text: "You were 14 on the 14th and nobody told you. So this is your double golden: 28 on the 14th. Happy birthday, take two.",
        },
        {
          type: "list",
          items: [
            "\"Happy golden birthday. The number and the date finally agree on something.\"",
            "\"18 on the 18th. Officially an adult and officially golden. Happy birthday.\"",
            "\"Thirty-one on the 31st: the last golden birthday there is, and it's yours.\"",
            "\"Happy golden birthday. I'd say you're as good as gold, but you'd groan, so I'll just say I love you.\"",
          ],
        },
        {
          type: "p",
          text: "For a card, add a line about the person rather than the date: what they did this year, or what you noticed about them. Our guide to [what to write in his birthday card](/blog/what-to-write-in-boyfriends-birthday-card) has more on that. Writing to a niece instead? Our [happy birthday niece wishes](/blog/happy-birthday-niece) are sorted by her age.",
        },
        { type: "h2", text: "A golden birthday gift that opens on their phone" },
        {
          type: "p",
          text: "If they're far away, or you want something they open the second they turn, a [digital gift](/gifts) can carry the number for you. On Ethos, a premium gift can be set to open at a set time in the time zone you choose, so it unlocks at midnight where they are, on the right day.",
        },
        {
          type: "p",
          text: "These three put their age front and centre. More for the day on the [birthday page](/occasions/birthday).",
        },
        {
          type: "template",
          slug: "balloons",
          note: "Good for a golden birthday. Their age floats in as gold foil number balloons, the bunting spells a line you choose (up to 24 characters, so \"golden birthday\" fits), and the cream and gold palette does the theme. The balloons they pop drop your photos as polaroids, and the last and biggest one holds your letter. Premium ([pricing](/pricing)).",
        },
        {
          type: "template",
          slug: "popup-card",
          note: "A paper card that opens like a real one: a three-tier cake stands up out of the fold with their age on the topper. They tap the candles to light them, make a wish and blow into the phone (or swipe) to put them out, and your letter is inside the lid in handwriting. Also premium.",
        },
        {
          type: "template",
          slug: "birthday-cinema",
          note: "Their name in lights on a cinema marquee (by default it reads \"Now showing: Sam turns 25\"). Write the marquee line yourself, up to 40 characters: \"Now showing: Sam, 25 on the 25th\". Then a cake whose candles they blow out, confetti and a film strip of your photos. Also premium.",
        },
      ],
      faq: [
        {
          q: "What's so special about a golden birthday?",
          a: "It happens once. Your age matches the day of the month you were born only one time, somewhere between 1 and 31, so it's a natural reason for a bigger party, a gold theme or a gift built around the number, like 25 notes for a 25th.",
        },
        {
          q: "Can you use golden jubilee for a birthday?",
          a: "Yes, for a 50th. A golden jubilee marks 50 years, so some people call a 50th birthday a golden jubilee or a golden birthday, and a 25th a silver birthday, after the silver jubilee. The golden birthday in this post is different: the one time your age matches the day you were born. Ask which one someone means before you plan.",
        },
        {
          q: "What's it called when you turn the age of your birth year?",
          a: "Most lists call it a diamond birthday: your age matches the last two digits of the year you were born, such as 60 for someone born in 1960. Some call it a platinum birthday. These names come from social media, so they aren't fixed.",
        },
        {
          q: "What is an emerald birthday?",
          a: "An emerald birthday is when your age matches your birth month: 5 for someone born in May, 12 for someone born in December. Everyone has had theirs by 12. The name spread on TikTok, alongside diamond and crown birthdays.",
        },
        {
          q: "What are the top 3 rarest birthdays?",
          a: "In US birth data from 1989 to 2024, 29 February is the rarest because it only exists in leap years, followed by 25 December and 1 January. People born on 29 February never get their golden birthday on a real 29 February.",
        },
      ],
    },
    es: {
      title: "Cumpleaños de oro: qué es, cómo calcularlo e ideas",
      description: "Qué es el cumpleaños de oro (o dorado), por qué no son los 50, una tabla para calcular el tuyo del día 1 al 31, qué es el de diamante, e ideas y felicitaciones.",
      keyword: "cumpleaños de oro",
      lead: "El cumpleaños de oro, o cumpleaños dorado, es aquel en el que cumples los mismos años que el día del mes en que naciste: si naciste el 25, es cuando cumples 25. Todo el mundo tiene uno solo, entre el 1 y el 31. No tiene nada que ver con los 50 años de las bodas de oro. Aquí tienes una tabla para calcular el tuyo y quién lo tiene en 2027, qué significan el doble cumpleaños de oro y los nombres nuevos, e ideas y felicitaciones con el número.",
      takeaways: [
        "Tu cumpleaños de oro es el año en que tu edad coincide con tu día de nacimiento: 25 años el día 25. Solo hay uno, entre 1 y 31.",
        "¿Se te pasó? El doble cumpleaños de oro llega cuando cumples el doble de tu día: 50 años si naciste el 25.",
        "Quien nació un 29 de febrero nunca cumple 29 en un 29 de febrero de verdad: ese año no puede ser bisiesto.",
        "Monta el día alrededor del número: 25 notas, 25 canciones, 25 fotos y un mensaje en el minuto exacto en que los cumple.",
      ],
      body: [
        { type: "h2", text: "¿Qué es el cumpleaños de oro?" },
        {
          type: "p",
          text: "El cumpleaños de oro es aquel en el que tu edad coincide con el día del mes en que naciste: 25 años el día 25, 7 años el día 7. También se le llama cumpleaños dorado, y viene del inglés *golden birthday*. Solo hay uno en la vida, entre 1 y 31 años, y por eso se celebra.",
        },
        {
          type: "p",
          text: "El número de la tarta y el del calendario coinciden. [Wiktionary](https://en.wiktionary.org/wiki/golden_birthday) recoge *golden birthday* como expresión coloquial para «un cumpleaños en el que la fecha coincide con el número de años que se cumplen», con el ejemplo «cumplo 25 el día 25, así que es mi cumpleaños de oro». En inglés también lo llaman *champagne birthday* o *lucky birthday*, cumpleaños de la suerte. Es el mismo día. Lo de «de la suerte» es tradición, no una promesa.",
        },
        {
          type: "p",
          text: "¿Y los 50? Mucha gente oye «de oro» y piensa en los 50, por las bodas de oro (50 años de casados) y el jubileo de oro, igual que a los 25 se les llama de plata. Hay quien llama cumpleaños de oro a los 50, pero es otro día y otra costumbre; este artículo va del cumpleaños en que la edad coincide con el día.",
        },
        {
          type: "list",
          items: [
            "Naciste el 3 de abril: tu cumpleaños de oro fue el 3 de abril en que cumpliste 3.",
            "Naciste el 16 de agosto: es cuando cumples 16, así que tus dieciséis son también tu cumpleaños de oro.",
            "Naciste el 30 de noviembre: te toca esperar hasta los 30.",
            "Naciste el día 1 de cualquier mes: lo tuviste al cumplir 1, y nadie te pidió opinión.",
          ],
        },
        {
          type: "p",
          text: "Como ningún mes tiene más de 31 días, nadie tiene un cumpleaños de oro después de los 31.",
        },
        {
          type: "p",
          text: "Dos rarezas del calendario. Quien nació un 29 de febrero tiene su cumpleaños de oro a los 29, pero nunca cae en un 29 de febrero de verdad. Nació en un año bisiesto, que siempre es par, así que 29 años después es un año impar, y los impares nunca son bisiestos. Lo celebra el 28 de febrero o el 1 de marzo, como casi todos los años. Y los cumpleaños de oro a los 13 son algo más raros que los demás: [Mental Floss](https://www.mentalfloss.com/culture/most-least-common-birthdays-america), que recoge un análisis de Visual Capitalist de los datos de nacimientos de Estados Unidos del National Center for Health Statistics entre 1989 y 2024, cuenta que en varios meses el 13 es el día con menos nacimientos, así que nace menos gente ese día.",
        },
        { type: "h2", text: "Cómo calcular tu cumpleaños de oro: tabla del día 1 al 31" },
        {
          type: "p",
          text: "Mira el día del mes en que naciste: esa es la edad. Súmaselo al año en que naciste y tienes el año. Si naciste el 22 de junio de 2005, 2005 más 22 da 2027, así que tu cumpleaños de oro es el martes 22 de junio de 2027.",
        },
        {
          type: "p",
          text: "La última columna dice quién lo tiene en 2027, por si lo estás preparando para un niño, un amigo o tu pareja.",
        },
        {
          type: "table",
          head: ["Naciste el día", "Cumpleaños de oro", "Doble de oro", "De oro en 2027 si naciste en"],
          rows: [
["1", "1 año", "2 años", "2026"],
            ["2", "2 años", "4 años", "2025"],
            ["3", "3 años", "6 años", "2024"],
            ["4", "4 años", "8 años", "2023"],
            ["5", "5 años", "10 años", "2022"],
            ["6", "6 años", "12 años", "2021"],
            ["7", "7 años", "14 años", "2020"],
            ["8", "8 años", "16 años", "2019"],
            ["9", "9 años", "18 años", "2018"],
            ["10", "10 años", "20 años", "2017"],
            ["11", "11 años", "22 años", "2016"],
            ["12", "12 años", "24 años", "2015"],
            ["13", "13 años", "26 años", "2014"],
            ["14", "14 años", "28 años", "2013"],
            ["15", "15 años", "30 años", "2012"],
            ["16", "16 años", "32 años", "2011"],
            ["17", "17 años", "34 años", "2010"],
            ["18", "18 años", "36 años", "2009"],
            ["19", "19 años", "38 años", "2008"],
            ["20", "20 años", "40 años", "2007"],
            ["21", "21 años", "42 años", "2006"],
            ["22", "22 años", "44 años", "2005"],
            ["23", "23 años", "46 años", "2004"],
            ["24", "24 años", "48 años", "2003"],
            ["25", "25 años", "50 años", "2002"],
            ["26", "26 años", "52 años", "2001"],
            ["27", "27 años", "54 años", "2000"],
            ["28", "28 años", "56 años", "1999"],
            ["29", "29 años", "58 años", "1998"],
            ["30", "30 años", "60 años", "1997"],
            ["31", "31 años", "62 años", "1996"],
          ],
        },
        { type: "h2", text: "Doble de oro, esmeralda, platino, diamante y corona" },
        {
          type: "p",
          text: "El doble cumpleaños de oro es cuando cumples el doble de tu día de nacimiento: 28 años si naciste el 14. Los de esmeralda, platino, diamante y corona juegan a lo mismo con tu mes o tu año de nacimiento, o con las cifras al revés. Casi todos salieron de TikTok, y [The Daily Dot](https://dailydot.com/emerald-birthday) los reunió en 2024.",
        },
        {
          type: "p",
          text: "Los nombres no están fijados, así que pregunta a qué versión se refiere cada uno antes de organizar nada:",
        },
        {
          type: "list",
          items: [
            "**Doble de oro:** el doble de tu día de nacimiento. Si naciste el 14, tu doble de oro es a los 28. Es el que se usa cuando el primero se pasó sin celebrar.",
            "**Triple de oro:** tres veces el día, así que 42 si naciste el 14. Una tercera oportunidad para quien nació a principios de mes.",
            "**Esmeralda:** tu edad coincide con tu mes de nacimiento. Si naciste en mayo, fue a los 5. Todo el mundo lo tiene a los 12 como muy tarde.",
            "**Platino:** el número de oro con las cifras al revés, así que 52 si naciste el 25. Otras listas llaman platino a la versión del año de nacimiento, la de abajo.",
            "**Diamante:** tu edad coincide con las dos últimas cifras del año en que naciste. Si naciste en 1960, fue a los 60, en 2020. Es la respuesta a «cómo se llama cuando cumples los años de tu año de nacimiento», aunque hay quien dice platino.",
            "**Corona:** de oro y de diamante a la vez. Si naciste el 15 en 2015, el día que cumplas 15, en 2030, tu edad, tu día y las dos últimas cifras de tu año de nacimiento serán 15.",
          ],
        },
        { type: "h2", text: "Ideas para un cumpleaños de oro con su número" },
        {
          type: "p",
          text: "Las mejores ideas para un cumpleaños de oro usan el número, porque es lo que solo funciona este año: 25 canciones, 25 notas o 25 fotos para quien cumple 25, siete pistas en una búsqueda del tesoro para quien cumple 7 y un mensaje en el minuto exacto. El color dorado viene solo: basta con una o dos cosas.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Una canción de cada año que ha vivido.** Si cumple 25, 25 canciones, desde el año en que nació hasta hoy. Te lleva una tarde con la lista de éxitos de cada año, y escuchará su propia vida en orden.",
            "**El número en notas.** Pide una línea a 25 personas, o escribe tú las 25. Nuestro artículo de [razones por las que te quiero](/blog/reasons-why-i-love-you) te ayuda a empezar si las escribes todas.",
            "**Una foto de cada año.** Una por cumpleaños desde el primero. Los padres y los abuelos suelen tener las primeras en un cajón.",
            "**Reserva la hora dorada.** Una cena, un pícnic o un paseo en la hora previa a la puesta de sol. Mira a qué hora se pone el sol ese día y llega 45 minutos antes.",
            "**Dorado, pero en una sola cosa.** Globos dorados con el número, o una tarta con velas doradas. Una habitación entera en dorado parece un escaparate.",
            "**Una búsqueda del tesoro con tantas pistas como años.** Para un niño de 7, siete pistas y un montón de monedas de chocolate al final.",
            "**Empieza en el minuto en que los cumple.** Un mensaje a medianoche ese día, o un regalo que se abra a esa hora. Nuestras [ideas de sorpresa de cumpleaños a medianoche](/blog/midnight-birthday-surprise-ideas) tienen un plan hora a hora.",
          ],
        },
        {
          type: "tip",
          title: "Si el número es pequeño",
          text: "Un cumpleaños de oro a los 2 o 3 años es, en realidad, para las fotos y los abuelos. Tarta, un globo dorado con el número y una foto a su lado. Se la puedes enseñar en su doble de oro.",
        },
        { type: "h2", text: "Ideas para un cumpleaños de oro según la edad" },
        {
          type: "p",
          text: "Lo que encaja en un cumpleaños de oro depende sobre todo de la edad, porque puede caer en cualquiera entre 1 y 31. Antes de los 7, una fiesta en familia y una foto con el número; de 7 a 12, amigos y un tema; los adolescentes quieren decidir el plan, y pasados los 20, una cena o un viaje.",
        },
        {
          type: "table",
          head: ["Edad", "Qué encaja", "Algo que probar"],
          rows: [
            ["De 1 a 6", "Una fiesta pequeña en familia", "Su edad en globos dorados y una foto con el número"],
            ["De 7 a 12", "Una fiesta con amigos y un tema", "Una búsqueda del tesoro con tantas pistas como años"],
            ["De 13 a 19", "Algo con amigos, a menudo la primera vez que deciden el plan", "Un «billete dorado» dentro de una tableta de chocolate que desvela el regalo de verdad"],
            ["De 20 a 31", "Una cena o un viaje; los últimos cumpleaños de oro que existen", "Una canción de cada año de su vida, sonando de camino"],
          ],
        },
        {
          type: "p",
          text: "Treinta y uno el día 31 es el último cumpleaños de oro posible, y solo existe para quien nació en enero, marzo, mayo, julio, agosto, octubre o diciembre. Si conoces a alguien así, merece un brindis.",
        },
        { type: "h2", text: "Felicitaciones de cumpleaños de oro y qué escribir" },
        {
          type: "p",
          text: "Una buena felicitación de cumpleaños de oro dice el número y el día, luego algo de su año o de su vida, y luego lo que le deseas para lo que viene. Con tres frases basta: «veinticinco el día 25» ya hace la broma, y la frase sobre la persona es la que guardará. Algunas para copiar:",
        },
        {
          type: "quote",
          text: "Feliz cumpleaños de oro. Veinticinco el día 25, y solo hay uno, así que lo voy a celebrar te guste o no.",
        },
        {
          type: "quote",
          text: "Treinta el día 30. He estado en ocho de tus cumpleaños, y este es el que el calendario te guardaba. Feliz cumpleaños de oro, amor.",
        },
        {
          type: "quote",
          text: "Siete el día 7. Siete velas, siete globos y tú, más feliz que nadie. Feliz cumpleaños de oro.",
        },
        {
          type: "quote",
          text: "Cumpliste 14 el día 14 y nadie te lo dijo. Así que este es tu doble de oro: 28 el día 14. Feliz cumpleaños, segunda parte.",
        },
        {
          type: "list",
          items: [
            "«Feliz cumpleaños de oro. Por fin tu edad y tu fecha están de acuerdo en algo».",
            "«18 el día 18. Mayoría de edad y cumpleaños de oro el mismo día. Feliz cumpleaños».",
            "«Treinta y uno el día 31: el último cumpleaños de oro que existe, y es tuyo».",
            "«Feliz cumpleaños de oro. Diría que vales tu peso en oro, pero pondrías los ojos en blanco, así que solo te digo que te quiero».",
          ],
        },
        {
          type: "p",
          text: "En una tarjeta, añade una línea sobre la persona, no sobre la fecha: algo que hizo este año, o algo en lo que te has fijado. Nuestra guía sobre [qué escribir en su tarjeta de cumpleaños](/blog/what-to-write-in-boyfriends-birthday-card) tiene más. ¿Le escribes a una sobrina? Nuestras [frases de feliz cumpleaños para una sobrina](/blog/happy-birthday-niece) están ordenadas por edad.",
        },
        { type: "h2", text: "Un regalo de cumpleaños de oro que se abre en su móvil" },
        {
          type: "p",
          text: "Si vive lejos, o quieres algo que abra en el momento en que los cumple, un [regalo digital](/gifts) puede llevar el número por ti. En Ethos, un regalo premium se puede programar para que se abra a una hora fija en la zona horaria que elijas, así que se desbloquea a medianoche donde esté, el día exacto.",
        },
        {
          type: "p",
          text: "Estas tres plantillas ponen su edad en primer plano. Más ideas para ese día en la [página de cumpleaños](/occasions/birthday).",
        },
        {
          type: "template",
          slug: "balloons",
          note: "Encaja con un cumpleaños de oro. Su edad entra flotando en globos de números de foil dorado, la guirnalda deletrea la frase que elijas (hasta 24 caracteres, así que «cumpleaños de oro» cabe) y la paleta crema y oro pone el tema. Los globos que explota dejan caer tus fotos como polaroids, y el último, el más grande, guarda tu carta. Premium ([precios](/pricing)).",
        },
        {
          type: "template",
          slug: "popup-card",
          note: "Una tarjeta de papel que se abre como una de verdad: del pliegue se levanta una tarta de tres pisos con su edad en el topper. Tocan las velas para encenderlas, piden un deseo y soplan al móvil (o deslizan) para apagarlas, y dentro de la tapa está tu carta a mano. También premium.",
        },
        {
          type: "template",
          slug: "birthday-cinema",
          note: "Su nombre en luces en la marquesina de un cine (por defecto dice «Hoy: Sara cumple 25»). El texto de la marquesina lo escribes tú, hasta 40 caracteres: «Hoy en cartel: Sara, 25 el día 25». Luego una tarta cuyas velas apaga soplando, confeti y una tira de película con tus fotos. También premium.",
        },
      ],
      faq: [
        {
          q: "¿Qué tiene de especial un cumpleaños de oro?",
          a: "Que solo pasa una vez. Tu edad coincide con el día del mes en que naciste una sola vez, a una edad entre 1 y 31 años, así que es la excusa natural para una fiesta más grande, un tema dorado o un regalo con el número, como 25 notas para quien cumple 25.",
        },
        {
          q: "¿El cumpleaños de oro es a los 50?",
          a: "No, aunque es una confusión frecuente. El cumpleaños de oro es la única vez que tu edad coincide con el día del mes en que naciste, entre 1 y 31 años. Los 50 se asocian al oro por las bodas de oro y el jubileo de oro, así que hay quien llama de oro a los 50 y de plata a los 25. Pregunta a cuál se refiere cada uno antes de organizar nada.",
        },
        {
          q: "¿Qué son los cumpleaños de oro y de diamante?",
          a: "El de oro es cuando tu edad coincide con el día del mes en que naciste, como 25 años el día 25. El de diamante, cuando coincide con las dos últimas cifras del año en que naciste, como 60 años para quien nació en 1960: es el nombre más común para cuando cumples los años de tu año de nacimiento, aunque hay quien dice platino. Son nombres de redes sociales, así que no están fijados.",
        },
        {
          q: "¿Qué es un cumpleaños esmeralda?",
          a: "Un cumpleaños esmeralda es cuando tu edad coincide con tu mes de nacimiento: 5 años si naciste en mayo, 12 si naciste en diciembre. Todo el mundo lo tiene a los 12 como muy tarde. El nombre se extendió en TikTok, junto a los de diamante y corona.",
        },
        {
          q: "¿Cuáles son los tres cumpleaños más raros?",
          a: "En los datos de nacimientos de Estados Unidos de 1989 a 2024, el 29 de febrero es el más raro porque solo existe en los años bisiestos, seguido del 25 de diciembre y el 1 de enero. Quien nace un 29 de febrero nunca tiene su cumpleaños de oro en un 29 de febrero de verdad.",
        },
      ],
    },
  },
};
