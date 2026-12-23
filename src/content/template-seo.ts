import type { GiftLocale } from "@/lib/gift/schema";
import { ADVENT_CALENDAR_LIVE, CELEBRATE_GIFTS_LIVE } from "@/templates/held";

/**
 * What each template page is found by: the words people type for the thing the template is, in
 * each language. A template's name ("Bouquet", "The Council") is ours; nobody searches for it. They
 * search "digital bouquet maker", "carta de amor digital gratis", "virtual birthday card", and the
 * pages that win those searches (24 Oct 2026) are small one-page sites whose title says exactly
 * that. So each template page leads with the phrase, from Google's own suggestions for it.
 *
 * - `keyword`: the phrase, shown above the template's name in the page's h1.
 * - `title`: the search result's headline, under 60 characters before " · Ethos".
 * - `description`: the snippet under it, under 160 characters, and true of the template: its
 *   photo counts, music and the rest come from its manifest.
 * - `howTo`: the heading over the page's three steps.
 *
 * A template without an entry falls back to "{name}: digital gift template", as before.
 */
export type TemplateSeo = { keyword: string; title: string; description: string; howTo: string };

export const TEMPLATE_SEO: Record<string, Record<GiftLocale, TemplateSeo>> = {
  "the-letter": {
    en: {
      keyword: "Digital love letter",
      title: "Digital Love Letter Template, Free to Send, with Music",
      description: "An online love letter they open like a real one: a wax seal, your words and your song, sent as a link. Free as a short note; photos are a one-time extra.",
      howTo: "How to send a digital love letter",
    },
    es: {
      keyword: "Carta de amor digital",
      title: "Carta de amor digital gratis, con música",
      description: "Una carta de amor digital que se abre como una de verdad: sello de lacre, tus palabras y vuestra canción, en un enlace. Gratis como nota corta; las fotos, un pago único.",
      howTo: "Cómo enviar una carta de amor digital",
    },
  },
  constellations: {
    en: {
      keyword: "Night sky gift",
      title: "Night Sky Gift: Your Photos as Stars",
      description: "A star map of the two of you: every photo is a star they find by moving the phone, then your song and a message. For anniversaries and long distance.",
      howTo: "How to make a night sky gift",
    },
    es: {
      keyword: "Regalo de cielo estrellado",
      title: "Cielo estrellado de regalo con vuestras fotos",
      description: "Un mapa de estrellas de los dos: cada foto es una estrella que encuentran moviendo el móvil, y al final vuestra canción y un mensaje.",
      howTo: "Cómo hacer un cielo estrellado de regalo",
    },
  },
  "birthday-cinema": {
    en: {
      keyword: "Virtual birthday card",
      title: "Virtual Birthday Card with Candles to Blow Out",
      description: "A birthday card that plays like a film: curtains, their photos and a video, then a cake whose candles they blow out into the phone. Set it to open at midnight.",
      howTo: "How to make a virtual birthday card",
    },
    es: {
      keyword: "Tarjeta de cumpleaños virtual",
      title: "Tarjeta de cumpleaños virtual con velas que se soplan",
      description: "Una tarjeta de cumpleaños como una película: telón, sus fotos y un vídeo, y una tarta cuyas velas se soplan al móvil. Programada para medianoche.",
      howTo: "Cómo hacer una tarjeta de cumpleaños virtual",
    },
  },
  "jar-of-reasons": {
    en: {
      keyword: "Reasons why I love you jar",
      title: "100 Reasons Why I Love You, in a Digital Jar",
      description: "Fill a jar with up to 100 reasons you love them, folded notes they shake out one at a time, with your photos and your song. Made online in minutes.",
      howTo: "How to make a reasons why I love you jar",
    },
    es: {
      keyword: "100 razones por las que te amo",
      title: "100 razones por las que te amo, en un frasco digital",
      description: "Llena un frasco con hasta 100 razones por las que le quieres, notas dobladas que salen al agitar el móvil, con vuestras fotos y vuestra canción.",
      howTo: "Cómo hacer un frasco de razones por las que te amo",
    },
  },
  "scratch-card": {
    en: {
      keyword: "Digital scratch card maker",
      title: "Digital Scratch Card Maker: Scratch to Reveal",
      description: "Make a digital scratch card: they scratch with a finger to reveal your photos and messages, and the last card hides the big one. For proposals, birthdays and news.",
      howTo: "How to make a digital scratch card",
    },
    es: {
      keyword: "Rasca y gana personalizado",
      title: "Rasca y gana digital personalizado, con tus fotos",
      description: "Crea un rasca y gana digital: rascan con el dedo para descubrir tus fotos y mensajes, y la última tarjeta guarda lo más grande. Para pedidas y anuncios.",
      howTo: "Cómo hacer un rasca y gana digital",
    },
  },
  "midnight-countdown": {
    en: {
      keyword: "Midnight countdown gift",
      title: "Midnight Countdown Gift: Fireworks on Their Time",
      description: "A countdown from dusk to fireworks that lands at midnight in their time zone, then shows your photos, your song and your message. For birthdays and long distance.",
      howTo: "How to make a midnight countdown",
    },
    es: {
      keyword: "Cuenta atrás de medianoche",
      title: "Cuenta atrás hasta medianoche, con fuegos artificiales",
      description: "Una cuenta atrás del atardecer a los fuegos artificiales que llega a medianoche en su zona horaria, y después vuestras fotos, la canción y tu mensaje.",
      howTo: "Cómo hacer una cuenta atrás de medianoche",
    },
  },
  "our-timeline": {
    en: {
      keyword: "Relationship timeline",
      title: "Our Story Timeline: A Relationship Timeline Gift",
      description: "Your relationship as a road that draws itself as they scroll: dates, places, up to 20 photos and a video, from the day you met to now. An anniversary gift online.",
      howTo: "How to make a relationship timeline",
    },
    es: {
      keyword: "Línea del tiempo de pareja",
      title: "Nuestra historia: línea del tiempo de pareja online",
      description: "Vuestra relación como un camino que se dibuja al bajar: fechas, lugares, hasta 20 fotos y un vídeo, del día en que os conocisteis a hoy.",
      howTo: "Cómo hacer una línea del tiempo de pareja",
    },
  },
  vinyl: {
    en: {
      keyword: "Song dedication gift",
      title: "Vinyl Record Gift: Dedicate a Song with Photos",
      description: "A vinyl record that spins their song: they drop the needle and your photos and message play along. A song dedication for anniversaries, Valentine’s and long distance.",
      howTo: "How to dedicate a song on a vinyl record",
    },
    es: {
      keyword: "Dedicar una canción",
      title: "Regalo de vinilo: dedica una canción con fotos",
      description: "Un vinilo que gira con su canción: bajan la aguja y aparecen tus fotos y tu mensaje. Para dedicar una canción en un aniversario, San Valentín o a distancia.",
      howTo: "Cómo dedicar una canción en un vinilo",
    },
  },
  museum: {
    en: {
      keyword: "Museum of us",
      title: "Museum of Us: A Digital Gallery of Your Photos",
      description: "Hang your photos in a quiet gallery with labels on the wall, a video and your song: the museum of the two of you, made online for an anniversary or a wedding.",
      howTo: "How to make a museum of us",
    },
    es: {
      keyword: "Museo de nosotros",
      title: "Museo de nosotros: galería digital de vuestras fotos",
      description: "Cuelga vuestras fotos en una galería con cartelas, un vídeo y vuestra canción: el museo de los dos, hecho online para un aniversario o una boda.",
      howTo: "Cómo hacer un museo de nosotros",
    },
  },
  "front-page": {
    en: {
      keyword: "Personalized newspaper front page",
      title: "Personalized Newspaper Front Page About Them",
      description: "Put them on the front page: your headline, their photos and the stories only you know, as a newspaper made online. For a birthday, a graduation or Father’s Day.",
      howTo: "How to make a personalized front page",
    },
    es: {
      keyword: "Portada de periódico personalizada",
      title: "Portada de periódico personalizada sobre esa persona",
      description: "Ponle en portada: tu titular, sus fotos y las historias que solo tú sabes, en un periódico hecho online. Para un cumpleaños, una graduación o el Día del Padre.",
      howTo: "Cómo hacer una portada de periódico personalizada",
    },
  },
  "fortune-cookie": {
    en: {
      keyword: "Digital fortune cookie",
      title: "Digital Fortune Cookie Maker: Send a Virtual Fortune Cookie",
      description: "Make a virtual fortune cookie: they tap to crack it open and find the fortunes you wrote, up to 20, with your photos and a song. A small, funny gift for any day.",
      howTo: "How to make a digital fortune cookie",
    },
    es: {
      keyword: "Galleta de la fortuna digital",
      title: "Galleta de la fortuna digital con tus mensajes",
      description: "Crea una galleta de la fortuna digital: la abren con un toque y encuentran las fortunas que escribiste, hasta 20, con tus fotos y una canción.",
      howTo: "Cómo hacer una galleta de la fortuna digital",
    },
  },
  "text-thread": {
    en: {
      keyword: "Love story in text messages",
      title: "Text Message Gift: Your Story in Chat Bubbles",
      description: "Tell it as a text thread that arrives one bubble at a time, with photos and your song. A digital gift for saying sorry, a birthday or a long-distance night.",
      howTo: "How to make a text message gift",
    },
    es: {
      keyword: "Vuestra historia en mensajes",
      title: "Regalo en mensajes de chat, burbuja a burbuja",
      description: "Cuéntalo como una conversación que llega burbuja a burbuja, con fotos y vuestra canción. Un regalo digital para pedir perdón, un cumpleaños o la distancia.",
      howTo: "Cómo hacer un regalo en mensajes de chat",
    },
  },
  arcade: {
    en: {
      keyword: "Personalized arcade game",
      title: "Arcade Game Gift: Catch Hearts, Unlock Photos",
      description: "A little arcade game made for them: catch the hearts to unlock your photos one by one, then read your message. A playful digital gift for a birthday or Valentine’s.",
      howTo: "How to make a personalized arcade game",
    },
    es: {
      keyword: "Videojuego personalizado",
      title: "Videojuego personalizado: atrapa corazones y fotos",
      description: "Un pequeño juego arcade hecho para esa persona: atrapa los corazones para desbloquear vuestras fotos una a una y leer tu mensaje.",
      howTo: "Cómo hacer un videojuego personalizado",
    },
  },
  passport: {
    en: {
      keyword: "Long-distance passport gift",
      title: "Long-Distance Gift: A Passport From You to Them",
      description: "A passport that flies from your city to theirs, stamped with your photos and places, and lands on your message. A digital gift for a long-distance relationship.",
      howTo: "How to make a long-distance passport",
    },
    es: {
      keyword: "Regalo para relación a distancia",
      title: "Pasaporte de regalo para una relación a distancia",
      description: "Un pasaporte que vuela de tu ciudad a la suya, sellado con vuestras fotos y lugares, hasta llegar a tu mensaje. Un regalo digital para una relación a distancia.",
      howTo: "Cómo hacer un pasaporte de regalo a distancia",
    },
  },
  bloom: {
    en: {
      keyword: "Digital flower",
      title: "Digital Flower That Blooms with Your Message",
      description: "They hold the screen and a flower opens petal by petal to show your photos and message. A digital flower for Valentine’s, Mother’s Day or an apology.",
      howTo: "How to send a digital flower",
    },
    es: {
      keyword: "Flor digital",
      title: "Flor digital que se abre con tu mensaje",
      description: "Mantienen pulsada la pantalla y una flor se abre pétalo a pétalo para mostrar tus fotos y tu mensaje. Para San Valentín, el Día de la Madre o pedir perdón.",
      howTo: "Cómo enviar una flor digital",
    },
  },
  bouquet: {
    en: {
      keyword: "Digital bouquet maker",
      title: "Digital Bouquet Maker: Virtual Flowers with a Note",
      description: "Build a digital bouquet stem by stem: roses, peonies, tulips or sunflowers in your colors, wrapped, with a card inside for your message. Flowers that never wilt.",
      howTo: "How to make a digital bouquet",
    },
    es: {
      keyword: "Ramo de flores virtual",
      title: "Ramo de flores virtual con tarjeta: créalo y envíalo",
      description: "Crea un ramo de flores virtual tallo a tallo: rosas, peonías, tulipanes o girasoles, también flores amarillas, con una tarjeta dentro para tu mensaje.",
      howTo: "Cómo hacer un ramo de flores virtual",
    },
  },
  kawaii: {
    en: {
      keyword: "Cute digital card",
      title: "Kawaii Gift: A Cute Digital Card with a Plushie",
      description: "Bows, blush and a plushie who’s happy to see them, holding your photos, your message and a song. A cute digital card for a birthday, Valentine’s or just because.",
      howTo: "How to make a cute kawaii card",
    },
    es: {
      keyword: "Tarjeta kawaii",
      title: "Tarjeta kawaii digital con un peluche y tus fotos",
      description: "Lazos, rubor y un peluche que se alegra de verle, con tus fotos, tu mensaje y una canción. Una tarjeta digital tierna para un cumpleaños o San Valentín.",
      howTo: "Cómo hacer una tarjeta kawaii",
    },
  },
  fireside: {
    en: {
      keyword: "Digital Christmas letter",
      title: "Fireside: A Cozy Digital Christmas Letter",
      description: "A candle, a blanket and a letter by the window, with your photos and a song: a warm digital Christmas gift for someone you won’t see this year.",
      howTo: "How to send a Christmas letter by the fire",
    },
    es: {
      keyword: "Carta de Navidad digital",
      title: "Carta de Navidad digital junto al fuego",
      description: "Una vela, una manta y una carta junto a la ventana, con tus fotos y una canción: un regalo de Navidad digital para quien no verás estas fiestas.",
      howTo: "Cómo enviar una carta de Navidad junto al fuego",
    },
  },
  "trick-or-treat": {
    en: {
      keyword: "Digital Halloween gift",
      title: "Trick or Treat: A Halloween Gift They Open Online",
      description: "They ring the doorbell and a small ghost answers with your photos, your message and a song. A digital Halloween gift you can send tonight.",
      howTo: "How to send a trick-or-treat gift",
    },
    es: {
      keyword: "Regalo de Halloween digital",
      title: "Truco o trato: un regalo de Halloween online",
      description: "Llaman al timbre y un pequeño fantasma abre con vuestras fotos, tu mensaje y una canción. Un regalo de Halloween digital que puedes enviar esta noche.",
      howTo: "Cómo enviar un truco o trato",
    },
  },
  scrapbook: {
    en: {
      keyword: "Digital scrapbook",
      title: "Digital Scrapbook for Couples, Made Online",
      description: "Polaroids, washi tape and a torn note, with your photos and your song: a digital scrapbook for your boyfriend, girlfriend or best friend, sent as a link.",
      howTo: "How to make a digital scrapbook",
    },
    es: {
      keyword: "Álbum de recortes digital",
      title: "Álbum de recortes digital para parejas, online",
      description: "Polaroids, cinta washi y una nota rasgada, con vuestras fotos y vuestra canción: un scrapbook digital para tu pareja o tu mejor amiga, en un enlace.",
      howTo: "Cómo hacer un álbum de recortes digital",
    },
  },
  halfway: {
    en: {
      keyword: "Long-distance relationship gift",
      title: "Halfway: A Long-Distance Gift That Flies to Them",
      description: "Blow a paper plane from your door to theirs across the map, and it lands on your photos and message. A digital gift for the miles between you.",
      howTo: "How to send a paper plane halfway",
    },
    es: {
      keyword: "Regalo a distancia",
      title: "A medio camino: un regalo a distancia que vuela",
      description: "Sopla un avión de papel de tu puerta a la suya sobre el mapa, y aterriza en vuestras fotos y tu mensaje. Un regalo digital para los kilómetros que os separan.",
      howTo: "Cómo enviar un avión de papel a medio camino",
    },
  },
  garden: {
    en: {
      keyword: "Digital garden gift",
      title: "Digital Garden Gift: Flowers That Bloom on Scroll",
      description: "A garden that blooms as they scroll, with your photos, a video and your words between the flowers. A digital gift for an anniversary, Valentine’s or Mother’s Day.",
      howTo: "How to grow a digital garden gift",
    },
    es: {
      keyword: "Jardín digital de regalo",
      title: "Jardín digital de regalo: florece al bajar",
      description: "Un jardín que florece al bajar, con tus fotos, un vídeo y tus palabras entre las flores. Un regalo digital para un aniversario o el Día de la Madre.",
      howTo: "Cómo hacer un jardín digital de regalo",
    },
  },
  "snow-globe": {
    en: {
      keyword: "Digital snow globe",
      title: "Digital Snow Globe with Your Photos Inside",
      description: "They shake it and it snows on the two of you: your photos inside a snow globe, with your message and a song. A digital Christmas gift that never melts.",
      howTo: "How to make a digital snow globe",
    },
    es: {
      keyword: "Bola de nieve digital",
      title: "Bola de nieve digital con vuestras fotos dentro",
      description: "La agitan y nieva sobre los dos: vuestras fotos dentro de una bola de nieve, con tu mensaje y una canción. Un regalo de Navidad digital que no se derrite.",
      howTo: "Cómo hacer una bola de nieve digital",
    },
  },
  "recipe-box": {
    en: {
      keyword: "Family recipe gift",
      title: "Recipe Box: Her Recipes as a Digital Gift",
      description: "Her recipes, card by card, in a recipe box with your photos and a note: a digital keepsake for Mother’s Day, her birthday or a family cookbook.",
      howTo: "How to make a family recipe box",
    },
    es: {
      keyword: "Recetario familiar de regalo",
      title: "Caja de recetas: su recetario como regalo digital",
      description: "Sus recetas, ficha a ficha, en una caja de recetas con vuestras fotos y una nota: un recuerdo digital para el Día de la Madre o su cumpleaños.",
      howTo: "Cómo hacer una caja de recetas familiar",
    },
  },
  "cap-toss": {
    en: {
      keyword: "Digital graduation card",
      title: "Digital Graduation Card: Cheer to Toss the Cap",
      description: "They cheer into the phone and the cap flies up, then their photos and your message. A digital graduation card to send on the big day.",
      howTo: "How to make a digital graduation card",
    },
    es: {
      keyword: "Tarjeta de graduación digital",
      title: "Tarjeta de graduación digital: grita y vuela el birrete",
      description: "Gritan al móvil y el birrete sale volando, y luego sus fotos y tu mensaje. Una tarjeta de graduación digital para enviar el gran día.",
      howTo: "Cómo hacer una tarjeta de graduación digital",
    },
  },
  "paper-crane": {
    en: {
      keyword: "Paper crane message",
      title: "Paper Crane: A Folded Note to Say Sorry",
      description: "Fold a paper crane together, one crease at a time, and the last fold opens on your message and photos. A gentle digital gift for an apology or a hard week.",
      howTo: "How to fold a paper crane message",
    },
    es: {
      keyword: "Grulla de papel con mensaje",
      title: "Grulla de papel: una nota doblada para pedir perdón",
      description: "Doblad juntos una grulla de papel, pliegue a pliegue, y el último pliegue abre tu mensaje y tus fotos. Un regalo digital para pedir perdón.",
      howTo: "Cómo doblar una grulla de papel con mensaje",
    },
  },
  "the-toast": {
    en: {
      keyword: "Wedding toast gift",
      title: "The Toast: A Digital Wedding Toast to Clink",
      description: "Tilt to pour, knock to clink, and your speech begins with your photos and a song: a digital toast for a wedding, an anniversary or Valentine’s.",
      howTo: "How to make a digital toast",
    },
    es: {
      keyword: "Brindis de boda digital",
      title: "El brindis: un brindis de boda digital",
      description: "Inclina para servir, golpea para brindar y empieza tu discurso con vuestras fotos y una canción: un brindis digital para una boda o un aniversario.",
      howTo: "Cómo hacer un brindis digital",
    },
  },
  balloons: {
    en: {
      keyword: "Virtual birthday balloons",
      title: "Virtual Birthday Balloons: Pop One, See a Photo",
      description: "A room full of balloons to pop, each one hiding a photo, and your message at the end. Virtual birthday balloons you send as a link.",
      howTo: "How to send virtual balloons",
    },
    es: {
      keyword: "Globos virtuales de cumpleaños",
      title: "Globos virtuales de cumpleaños: explota y mira",
      description: "Una habitación llena de globos que explotar, cada uno con una foto, y tu mensaje al final. Globos virtuales de cumpleaños que se envían en un enlace.",
      howTo: "Cómo enviar globos virtuales",
    },
  },
  "popup-card": {
    en: {
      keyword: "Digital pop-up card",
      title: "Digital Pop-Up Card: A Cake Stands Up as It Opens",
      description: "A paper card that opens and a cake stands up out of the fold, with your photos and message inside. A digital pop-up birthday card, made online.",
      howTo: "How to make a digital pop-up card",
    },
    es: {
      keyword: "Tarjeta pop-up digital",
      title: "Tarjeta pop-up digital: la tarta sale al abrirla",
      description: "Una tarjeta de papel que se abre y una tarta que se levanta del pliegue, con tus fotos y tu mensaje dentro. Una tarjeta pop-up de cumpleaños online.",
      howTo: "Cómo hacer una tarjeta pop-up digital",
    },
  },
  sketchbook: {
    en: {
      keyword: "Doodle sketchbook gift",
      title: "Sketchbook Gift: Doodles That Draw Themselves",
      description: "A notebook whose doodles draw themselves page by page around your photos and words. A hand-drawn digital gift for a birthday or just because.",
      howTo: "How to make a sketchbook gift",
    },
    es: {
      keyword: "Cuaderno de dibujos de regalo",
      title: "Cuaderno de regalo: dibujos que se dibujan solos",
      description: "Un cuaderno cuyos dibujos se trazan solos página a página alrededor de tus fotos y tus palabras. Un regalo digital dibujado a mano.",
      howTo: "Cómo hacer un cuaderno de dibujos de regalo",
    },
  },
  "party-animals": {
    en: {
      keyword: "Funny birthday card",
      title: "Funny Birthday Card: Hamsters in Party Hats",
      description: "A birthday collage crashed by hamsters in party hats: tap one and it yells your line. A funny digital birthday card with up to 7 photos.",
      howTo: "How to make a funny birthday card",
    },
    es: {
      keyword: "Tarjeta de cumpleaños divertida",
      title: "Tarjeta de cumpleaños divertida con hámsteres",
      description: "Un collage de cumpleaños invadido por hámsteres con gorro de fiesta: tocas uno y grita tu frase. Una tarjeta de cumpleaños divertida, con hasta 7 fotos.",
      howTo: "Cómo hacer una tarjeta de cumpleaños divertida",
    },
  },
  "the-council": {
    en: {
      keyword: "Funny cat gift",
      title: "The Council: Five Cats Judge Your Case",
      description: "Five cats review the evidence, read out your case and stamp a verdict. A funny digital gift for an anniversary, a birthday or a cat person.",
      howTo: "How to put your case to the council of cats",
    },
    es: {
      keyword: "Regalo divertido de gatos",
      title: "El Consejo: cinco gatos juzgan tu caso",
      description: "Cinco gatos revisan las pruebas, leen tu caso y sellan un veredicto. Un regalo digital divertido para un aniversario, un cumpleaños o alguien muy gatuno.",
      howTo: "Cómo presentar tu caso al consejo de gatos",
    },
  },
  "sticker-bomb": {
    en: {
      keyword: "Meme card",
      title: "Sticker Bomb: A Meme Card They Tap to Uncover",
      description: "Every tap slaps a meme sticker on the page, and twelve taps uncover your card. A funny digital card for a birthday, a sorry or no reason.",
      howTo: "How to make a sticker bomb card",
    },
    es: {
      keyword: "Tarjeta de memes",
      title: "Bomba de stickers: una tarjeta de memes",
      description: "Cada toque pega un sticker de meme en la página, y doce toques descubren tu tarjeta. Una tarjeta digital divertida para un cumpleaños o pedir perdón.",
      howTo: "Cómo hacer una tarjeta de stickers",
    },
  },
  coquette: {
    en: {
      keyword: "Coquette aesthetic gift",
      title: "Coquette Gift: Pink Bow and Polaroid Collage",
      description: "Untie the bow: a pink gingham collage of real lilies, polaroids of you two and your song. A coquette aesthetic digital gift for her.",
      howTo: "How to make a coquette gift",
    },
    es: {
      keyword: "Regalo estética coquette",
      title: "Regalo coquette: lazo rosa y collage de polaroids",
      description: "Desata el lazo: un collage de vichy rosa con lirios de verdad, polaroids de los dos y vuestra canción. Un regalo digital de estética coquette.",
      howTo: "Cómo hacer un regalo coquette",
    },
  },
  xoxo: {
    en: {
      keyword: "XOXO love card",
      title: "XOXO: A Love Card Sealed with Lipstick Kisses",
      description: "Lipstick prints, polaroids of the two of you and your song, and every tap leaves another kiss. A digital love card sealed with a kiss.",
      howTo: "How to make an XOXO love card",
    },
    es: {
      keyword: "Tarjeta de amor XOXO",
      title: "XOXO: una tarjeta de amor sellada con besos",
      description: "Marcas de pintalabios, polaroids de los dos y vuestra canción, y cada toque deja otro beso. Una tarjeta de amor digital sellada con un beso.",
      howTo: "Cómo hacer una tarjeta XOXO",
    },
  },
  keepsake: {
    en: {
      keyword: "Digital keepsake",
      title: "Digital Keepsake: Wax Seal, Locket and Letter",
      description: "Break the wax seal: pressed flowers, a gold locket that opens, your photos and a typed letter. A digital keepsake for an anniversary or someone far away.",
      howTo: "How to make a digital keepsake",
    },
    es: {
      keyword: "Recuerdo digital",
      title: "Recuerdo digital: lacre, medallón y una carta",
      description: "Rompe el lacre: flores prensadas, un medallón de oro que se abre, vuestras fotos y una carta mecanografiada. Un recuerdo digital para un aniversario.",
      howTo: "Cómo hacer un recuerdo digital",
    },
  },
  "pack-your-bags": {
    en: {
      keyword: "Surprise trip reveal",
      title: "Surprise Trip Reveal on a Departures Board",
      description: "Tell them where you’re going on an airport departures board that flips to your destination, with your photos and a song. A surprise trip reveal they’ll replay.",
      howTo: "How to reveal a surprise trip",
    },
    es: {
      keyword: "Revelar un viaje sorpresa",
      title: "Revela un viaje sorpresa en un panel de salidas",
      description: "Cuéntale adónde vais en un panel de salidas de aeropuerto que gira hasta tu destino, con vuestras fotos y una canción. Una sorpresa que querrá repetir.",
      howTo: "Cómo revelar un viaje sorpresa",
    },
  },
  digicam: {
    en: {
      keyword: "Digicam photo gift",
      title: "Digicam Gift: Your Photos on a 2006 Camera",
      description: "Press power: your photos on a little 2006 digital camera, date-stamped and ready to print, with your message and a song. A nostalgic digital gift.",
      howTo: "How to make a digicam gift",
    },
    es: {
      keyword: "Regalo de cámara digital retro",
      title: "Digicam: vuestras fotos en una cámara de 2006",
      description: "Pulsa encender: vuestras fotos en una pequeña cámara digital de 2006, con fecha y listas para imprimir, con tu mensaje y una canción.",
      howTo: "Cómo hacer un regalo digicam",
    },
  },
  "photo-booth": {
    en: {
      keyword: "Photo booth strip gift",
      title: "Photo Booth Strip of the Two of You, Online",
      description: "Pull the curtain, press the button: four flashes, and a photo booth strip of the two of you prints, with your message and a song.",
      howTo: "How to make a photo booth strip",
    },
    es: {
      keyword: "Tira de fotomatón",
      title: "Tira de fotomatón de los dos, online",
      description: "Corre la cortina, pulsa el botón: cuatro flashes y sale una tira de fotomatón de los dos, con tu mensaje y una canción.",
      howTo: "Cómo hacer una tira de fotomatón",
    },
  },
  picnic: {
    en: {
      keyword: "Picnic love notes",
      title: "Picnic Gift: A Basket Full of Love Notes",
      description: "A basket on a gingham blanket: every thing they take out carries a line from you, with your photos and a song. A sweet digital date gift.",
      howTo: "How to pack a picnic of love notes",
    },
    es: {
      keyword: "Pícnic con notas de amor",
      title: "Pícnic de regalo: una cesta de notas de amor",
      description: "Una cesta sobre un mantel de cuadros: cada cosa que sacan lleva una frase tuya, con vuestras fotos y una canción. Un regalo digital muy dulce.",
      howTo: "Cómo preparar un pícnic de notas de amor",
    },
  },
  "music-box": {
    en: {
      keyword: "Virtual music box",
      title: "Virtual Music Box with Your Song and Photos",
      description: "Wind the key: the lid opens, a ballerina turns to the tune and your photos appear in the mirror. A virtual music box for an anniversary or Mother’s Day.",
      howTo: "How to make a virtual music box",
    },
    es: {
      keyword: "Caja de música virtual",
      title: "Caja de música virtual con vuestra canción",
      description: "Da cuerda: se abre la tapa, una bailarina gira con la melodía y vuestras fotos aparecen en el espejo. Una caja de música virtual de regalo.",
      howTo: "Cómo hacer una caja de música virtual",
    },
  },
  "spooky-season": {
    en: {
      keyword: "Spooky season gift",
      title: "Spooky Season Gift: A Cozy Halloween Collage",
      description: "Blow the leaves away: a cozy Halloween collage of black cats, pumpkins, film and your photos, with your song. A spooky season gift for your person.",
      howTo: "How to make a Spooky Season collage",
    },
    es: {
      keyword: "Regalo spooky season",
      title: "Regalo spooky season: collage de Halloween",
      description: "Sopla las hojas: un collage de Halloween con gatos negros, calabazas, carrete y vuestras fotos, con vuestra canción. Un regalo spooky season.",
      howTo: "Cómo hacer un collage Spooky Season",
    },
  },
  "dark-romance": {
    en: {
      keyword: "Dark romance gift",
      title: "Dark Romance Gift: A Gothic Love Collage",
      description: "Turn the key: a gothic love collage of black roses, red velvet and your photos, with your song. A dark romance digital gift for Halloween or an anniversary.",
      howTo: "How to make a dark romance collage",
    },
    es: {
      keyword: "Regalo dark romance",
      title: "Regalo dark romance: un collage de amor gótico",
      description: "Gira la llave: un collage de amor gótico con rosas negras, terciopelo rojo y vuestras fotos, con vuestra canción. Para Halloween o un aniversario.",
      howTo: "Cómo hacer un collage dark romance",
    },
  },
  "favorite-person": {
    en: {
      keyword: "Favorite person gift",
      title: "Favorite Person Gift: A Watercolor Scrapbook",
      description: "Lift the tissue paper: a watercolor scrapbook of your photos, pearls and pressed flowers, for your favorite person. A digital gift for no reason at all.",
      howTo: "How to make a gift for your favorite person",
    },
    es: {
      keyword: "Regalo para mi persona favorita",
      title: "Para mi persona favorita: un álbum en acuarela",
      description: "Levanta el papel de seda: un álbum en acuarela con vuestras fotos, perlas y flores prensadas, para tu persona favorita. Un regalo sin motivo.",
      howTo: "Cómo hacer un regalo para tu persona favorita",
    },
  },
  "on-repeat": {
    en: {
      keyword: "Playlist gift",
      title: "Playlist Gift: Your Photo as the Album Cover",
      description: "Press play: your photo as the album cover, a pink sunset and a playlist of the two of you. A playlist gift for your boyfriend or girlfriend.",
      howTo: "How to make a playlist gift",
    },
    es: {
      keyword: "Regalo de playlist",
      title: "Regalo de playlist: vuestra foto como portada",
      description: "Dale al play: vuestra foto como portada del disco, un atardecer rosa y una playlist de los dos. Un regalo de playlist para tu pareja.",
      howTo: "Cómo hacer un regalo de playlist",
    },
  },
  evergreen: {
    en: {
      keyword: "Vintage collage gift",
      title: "Evergreen: A Vintage Collage Gift with Your Photos",
      description: "Unwrap the newspaper and butterflies fly out of a sage collage of old print, a record and your photos. A vintage digital gift for an anniversary.",
      howTo: "How to make a vintage collage gift",
    },
    es: {
      keyword: "Collage vintage de regalo",
      title: "Siempreverde: un collage vintage con tus fotos",
      description: "Desenvuelve el periódico y salen mariposas de un collage salvia de papel antiguo, un disco y vuestras fotos. Un regalo digital vintage.",
      howTo: "Cómo hacer un collage vintage de regalo",
    },
  },
  "be-my-boo": {
    en: {
      keyword: "Be my boo card",
      title: "Be My Boo: A Cute Halloween Card with Photos",
      description: "Tap the ghost: a cute Halloween collage of your photos, pumpkins, bats and a black cat, with your message. Ask them to be your boo.",
      howTo: "How to make a Be My Boo card",
    },
    es: {
      keyword: "Tarjeta be my boo",
      title: "Be My Boo: tarjeta de Halloween con tus fotos",
      description: "Toca el fantasma: un collage de Halloween con vuestras fotos, calabazas, murciélagos y un gato negro, con tu mensaje. Pídele que sea tu boo.",
      howTo: "Cómo hacer una tarjeta Be My Boo",
    },
  },
  "fall-for-you": {
    en: {
      keyword: "Autumn love gift",
      title: "Fall for You: A Cozy Autumn Love Collage",
      description: "Light the candle: a gingham collage of your photos, real leaves and their name in letter blocks, with your song. An autumn gift for the one you fell for.",
      howTo: "How to make a Fall for You collage",
    },
    es: {
      keyword: "Regalo de amor de otoño",
      title: "Otoño contigo: un collage de amor de otoño",
      description: "Enciende la vela: un collage de vichy con vuestras fotos, hojas de verdad y su nombre en bloques de letras, con vuestra canción.",
      howTo: "Cómo hacer un collage de otoño contigo",
    },
  },
  "autumn-reel": {
    en: {
      keyword: "Vintage film photo gift",
      title: "Autumn Reel: Your Photos on Vintage Film",
      description: "Develop the film: your photos on a vintage reel, an old book page with your names and pressed leaves, with your song. An autumn digital gift.",
      howTo: "How to develop an autumn reel",
    },
    es: {
      keyword: "Fotos en carrete vintage",
      title: "Carrete de otoño: vuestras fotos en película",
      description: "Revela el carrete: vuestras fotos en película antigua, una página de libro con vuestros nombres y hojas prensadas, con vuestra canción.",
      howTo: "Cómo revelar un carrete de otoño",
    },
  },
  seance: {
    en: {
      keyword: "Ouija message",
      title: "The Séance: A Spirit Spells Out Your Message",
      description: "Touch the planchette and a spirit spells out your message on the board, one letter at a time. A spooky Halloween gift with your photos.",
      howTo: "How to hold a séance for them",
    },
    es: {
      keyword: "Mensaje de ouija",
      title: "La sesión espiritista: un espíritu deletrea tu mensaje",
      description: "Toca la plancheta y un espíritu deletrea tu mensaje en el tablero, letra a letra. Un regalo de Halloween con vuestras fotos.",
      howTo: "Cómo hacer una sesión espiritista de regalo",
    },
  },
  "bat-swarm": {
    en: {
      keyword: "Halloween name reveal",
      title: "Bat Swarm: Bats Spell Their Name on the Moon",
      description: "Tap the moon and a swarm of bats spells out their name across it, then your photos and message. A Halloween gift that flies in.",
      howTo: "How to send a bat swarm",
    },
    es: {
      keyword: "Su nombre en Halloween",
      title: "Bandada de murciélagos: su nombre en la luna",
      description: "Toca la luna y una bandada de murciélagos escribe su nombre en ella, y luego tus fotos y tu mensaje. Un regalo de Halloween que llega volando.",
      howTo: "Cómo enviar una bandada de murciélagos",
    },
  },
  cauldron: {
    en: {
      keyword: "Halloween love potion",
      title: "Witch’s Brew: A Halloween Love Potion Gift",
      description: "Drop three things you love into the cauldron and the potion does the rest, with your photos and message. A playful Halloween gift for two.",
      howTo: "How to brew a Halloween love potion",
    },
    es: {
      keyword: "Poción de amor de Halloween",
      title: "La poción de la bruja: un filtro de amor de Halloween",
      description: "Echa tres cosas que te encantan al caldero y la poción hace el resto, con tus fotos y tu mensaje. Un regalo de Halloween divertido para dos.",
      howTo: "Cómo preparar una poción de amor de Halloween",
    },
  },
  "jack-o-lantern": {
    en: {
      keyword: "Pumpkin with their name",
      title: "Jack-o'-Lantern Carved with Their Name",
      description: "Watch a pumpkin get carved with their name, then light the candle to see your photos and message. A digital jack-o'-lantern for Halloween.",
      howTo: "How to carve their name in a pumpkin",
    },
    es: {
      keyword: "Calabaza con su nombre",
      title: "Calabaza de Halloween tallada con su nombre",
      description: "Mira cómo se talla una calabaza con su nombre y enciende la vela para ver tus fotos y tu mensaje. Una calabaza de Halloween digital.",
      howTo: "Cómo tallar su nombre en una calabaza",
    },
  },
  "haunted-house": {
    en: {
      keyword: "Haunted house gift",
      title: "Haunted House: A Spooky Gift with Your Photos",
      description: "Open the gate in the storm: your photos wait behind lit windows, and your letter behind the door. A haunted house Halloween gift they explore.",
      howTo: "How to build a haunted house gift",
    },
    es: {
      keyword: "Casa encantada de regalo",
      title: "La casa encantada: un regalo de Halloween con fotos",
      description: "Abre la verja en plena tormenta: tus fotos esperan tras ventanas encendidas y tu carta tras la puerta. Una casa encantada para Halloween.",
      howTo: "Cómo hacer una casa encantada de regalo",
    },
  },
  "nice-list": {
    en: {
      keyword: "Naughty or nice list",
      title: "The Nice List: Naughty or Nice, Stamped",
      description: "Unroll their naughty or nice list: every good deed and every crime gets a tick, then the verdict is stamped. A funny Christmas gift for them.",
      howTo: "How to make a naughty or nice list",
    },
    es: {
      keyword: "Lista de Papá Noel",
      title: "La lista de Papá Noel: carbón o sin carbón",
      description: "Desenrolla su lista de Papá Noel: cada buena obra y cada fechoría llevan su marca y al final cae el sello. Un regalo de Navidad divertido.",
      howTo: "Cómo hacer una lista de Papá Noel",
    },
  },
  unwrapped: {
    en: {
      keyword: "Year in review gift for couples",
      title: "Unwrapped: Your Year Together, in Numbers",
      description: "Your year together as presents to tear open: each holds a number that counts up, and the last prints the whole year as a receipt.",
      howTo: "How to make a year in review gift",
    },
    es: {
      keyword: "Resumen del año en pareja",
      title: "Nuestro año, desenvuelto: el año en números",
      description: "Vuestro año en regalos que se rompen: cada uno guarda un número que sube, y el último imprime el año entero como un tique.",
      howTo: "Cómo hacer un resumen del año en pareja",
    },
  },
  wishbone: {
    en: {
      keyword: "Thanksgiving gift for boyfriend or girlfriend",
      title: "Wishbone: A Thanksgiving Gift They Pull",
      description: "They pull the wishbone until it snaps, and your wish comes out with the big half, then your letter and photos. A digital Thanksgiving gift.",
      howTo: "How to make a wishbone gift",
    },
    es: {
      keyword: "Regalo de Acción de Gracias",
      title: "La espoleta: un regalo de Acción de Gracias",
      description: "Tira de la espoleta hasta que se parta y tu deseo sale con la mitad grande, seguido de tu carta y tus fotos. Acción de Gracias, digital.",
      howTo: "Cómo hacer un regalo con una espoleta",
    },
  },
  "frosted-window": {
    en: {
      keyword: "Interactive Christmas card",
      title: "Frosted Window: An Interactive Christmas Card",
      description: "A window frosted over on Christmas Eve: they wipe the frost away with a finger, and a snowman outside holds up your words. A digital Christmas card.",
      howTo: "How to make a frosted window Christmas card",
    },
    es: {
      keyword: "Tarjeta de Navidad interactiva",
      title: "La ventana helada: una tarjeta de Navidad interactiva",
      description: "Una ventana helada en Nochebuena: limpian la escarcha con el dedo y fuera un muñeco de nieve sujeta tus palabras. Una tarjeta de Navidad digital.",
      howTo: "Cómo hacer una tarjeta de Navidad con ventana helada",
    },
  },
  "light-the-candles": {
    en: {
      keyword: "Thanksgiving message for her or him",
      title: "Light the Candles: A Thanksgiving Message in Candlelight",
      description: "A Thanksgiving table at dusk: they light five candles with a match, and each lights up one thing you are thankful for. A digital Thanksgiving gift.",
      howTo: "How to make a candlelit Thanksgiving gift",
    },
    es: {
      keyword: "Mensaje de Acción de Gracias para mi pareja",
      title: "Enciende las velas: un mensaje de Acción de Gracias",
      description: "Una mesa de Acción de Gracias al anochecer: encienden cinco velas con una cerilla y cada una ilumina algo por lo que das las gracias.",
      howTo: "Cómo hacer un regalo de Acción de Gracias con velas",
    },
  },
  "string-the-lights": {
    en: {
      keyword: "Digital Christmas card for boyfriend or girlfriend",
      title: "String the Lights: A Digital Christmas Card They Light Up",
      description: "A dark house in the snow: they hang the Christmas lights with a finger, throw the switch, and your words come on in bulbs. A digital Christmas card.",
      howTo: "How to make a Christmas lights card",
    },
    es: {
      keyword: "Tarjeta de Navidad digital para mi pareja",
      title: "Cuelga las luces: una tarjeta de Navidad que se enciende",
      description: "Una casa a oscuras en la nieve: cuelgan las luces de Navidad con el dedo, dan al interruptor y tus palabras se encienden con bombillas.",
      howTo: "Cómo hacer una tarjeta de Navidad con luces",
    },
  },
  "gingerbread-house": {
    en: {
      keyword: "Virtual gingerbread house",
      title: "Gingerbread House: A Virtual One to Decorate",
      description: "A virtual gingerbread house they decorate themselves: sweets and piped icing with a finger, then the little door opens on your letter. A Christmas gift.",
      howTo: "How to send a virtual gingerbread house",
    },
    es: {
      keyword: "Casita de jengibre virtual",
      title: "La casita de jengibre: una virtual para decorar",
      description: "Una casita de jengibre virtual que decoran ellos: dulces y glaseado con el dedo, y luego la puertecita se abre con tu carta. Un regalo de Navidad.",
      howTo: "Cómo enviar una casita de jengibre virtual",
    },
  },
  "the-ornament": {
    en: {
      keyword: "Digital Christmas ornament",
      title: "The Ornament: A Digital Christmas Ornament With Photos",
      description: "A digital Christmas ornament with your words in gold. They hang it on the tree, the lights come on, and your photos are printed around the back.",
      howTo: "How to send a digital Christmas ornament",
    },
    es: {
      keyword: "Bola de Navidad virtual",
      title: "Bola de Navidad virtual con tus fotos y tu mensaje",
      description: "Una bola de Navidad virtual con tus palabras en dorado. La cuelga del árbol, se encienden las luces y tus fotos están impresas por detrás.",
      howTo: "Cómo enviar una bola de Navidad virtual",
    },
  },
  "the-stocking": {
    en: {
      keyword: "Virtual Christmas stocking",
      title: "The Stocking: A Virtual Christmas Stocking to Send",
      description: "A virtual Christmas stocking with their name on the cuff. They pull out five small things, each with a line from you, and a letter at the bottom.",
      howTo: "How to send a virtual Christmas stocking",
    },
    es: {
      keyword: "Calcetín de Navidad virtual",
      title: "El calcetín: un calcetín de Navidad virtual",
      description: "Un calcetín de Navidad virtual con su nombre. Saca cinco cositas, cada una con una frase tuya, y en el fondo hay una carta con un lazo rojo.",
      howTo: "Cómo enviar un calcetín de Navidad virtual",
    },
  },
  "northern-lights": {
    en: {
      keyword: "Northern lights ecard",
      title: "Northern Lights: A Romantic Ecard They Paint",
      description: "A northern lights ecard for two. They draw across the night sky with a finger, the lights come up where they touch, and your line appears.",
      howTo: "How to send a northern lights ecard",
    },
    es: {
      keyword: "Tarjeta virtual de auroras boreales",
      title: "Auroras boreales: una tarjeta virtual que se pinta",
      description: "Una tarjeta virtual de auroras boreales para dos. Pinta el cielo de noche con el dedo, las luces salen donde toca y aparece tu frase.",
      howTo: "Cómo enviar una tarjeta de auroras boreales",
    },
  },
  "christmas-cracker": {
    en: {
      keyword: "Virtual Christmas cracker",
      title: "Christmas Cracker: A Virtual Cracker With Your Joke",
      description: "A virtual Christmas cracker with your own joke inside. They pull until it bangs, put the paper crown on, read the joke, and find your letter.",
      howTo: "How to send a virtual Christmas cracker",
    },
    es: {
      keyword: "Cracker de Navidad virtual",
      title: "Cracker de Navidad virtual con tu propio chiste",
      description: "Un cracker de Navidad virtual con tu chiste dentro. Tira hasta que hace pum, se pone la corona de papel, lee el chiste y encuentra tu carta.",
      howTo: "Cómo enviar un cracker de Navidad virtual",
    },
  },
  "build-a-snowman": {
    en: {
      keyword: "Build a snowman ecard",
      title: "Build a Snowman: A Christmas Ecard They Play",
      description: "A build a snowman ecard for Christmas. They roll the snow with a finger, stack him, put his hat on, and your sign goes up beside him.",
      howTo: "How to send a snowman they can build",
    },
    es: {
      keyword: "Tarjeta de muñeco de nieve",
      title: "Haz un muñeco de nieve: tarjeta de Navidad",
      description: "Una tarjeta de Navidad para hacer un muñeco de nieve. Hace rodar la nieve con el dedo, lo monta, le pone el sombrero y aparece tu cartel.",
      howTo: "Cómo enviar un muñeco de nieve para montar",
    },
  },
  "box-of-chocolates": {
    en: {
      keyword: "Virtual box of chocolates",
      title: "Box of Chocolates: Virtual Chocolates With Your Words",
      description: "A virtual box of chocolates in a red heart. They lift the lid and try six, each with a line about them, then read your letter on the leaflet.",
      howTo: "How to send a virtual box of chocolates",
    },
    es: {
      keyword: "Caja de bombones virtual",
      title: "Caja de bombones virtual con tus palabras",
      description: "Una caja de bombones virtual en un corazón rojo. Levanta la tapa y prueba seis, cada uno con una frase tuya, y en el folleto está tu carta.",
      howTo: "Cómo enviar una caja de bombones virtual",
    },
  },
  "darkroom": {
    en: {
      keyword: "Digital photo gift",
      title: "Darkroom: A Digital Photo Gift They Develop",
      description: "A digital photo gift for an anniversary. They develop your photos one by one under a red light, hang them up, then switch on the light.",
      howTo: "How to send a photo gift they develop",
    },
    es: {
      keyword: "Regalo digital con fotos",
      title: "Cuarto oscuro: un regalo digital con fotos",
      description: "Un regalo digital con fotos. Las revela una a una bajo una luz roja, las cuelga en la cuerda y enciende la luz para verlas en color.",
      howTo: "Cómo enviar un regalo con fotos para revelar",
    },
  },
  "the-last-piece": {
    en: {
      keyword: "Digital photo puzzle gift",
      title: "The Last Piece: A Digital Photo Puzzle Gift",
      description: "A digital photo puzzle gift made from your own picture. They fit the pieces, find the last one in your little box, then turn it over to read.",
      howTo: "How to send a photo puzzle online",
    },
    es: {
      keyword: "Puzle con foto online",
      title: "La última pieza: un puzle con foto para regalar",
      description: "Un puzle con foto para regalar online, hecho con la tuya. Encaja las piezas, encuentra la última en tu cajita y le da la vuelta para leer.",
      howTo: "Cómo enviar un puzle con foto online",
    },
  },
  "fireflies": {
    en: {
      keyword: "Firefly jar gift",
      title: "Fireflies: A Digital Firefly Jar With Their Name",
      description: "A digital jar of fireflies at dusk. They catch six, each with a line from you, then let them go to write their name across the sky.",
      howTo: "How to send a jar of fireflies",
    },
    es: {
      keyword: "Tarro de luciérnagas",
      title: "Luciérnagas: un tarro digital con su nombre",
      description: "Un tarro de luciérnagas digital al anochecer. Atrapa seis, cada una con una frase tuya, y al soltarlas escriben su nombre en el cielo.",
      howTo: "Cómo enviar un tarro de luciérnagas",
    },
  },
  "the-fine-print": {
    en: {
      keyword: "Digital love coupons",
      title: "The Fine Print: Digital Love Coupons With a Catch",
      description: "Digital love coupons with funny small print. They lean in to read it, tear the coupon off, and it gets stamped. The last page is what you mean.",
      howTo: "How to send a digital coupon book",
    },
    es: {
      keyword: "Vales de amor digitales",
      title: "La letra pequeña: vales de amor digitales",
      description: "Vales de amor digitales con letra pequeña graciosa. Se acerca a leerla, arranca el vale y le cae el sello. La última página dice la verdad.",
      howTo: "Cómo enviar un talonario de vales digital",
    },
  },
  "rose-dome": {
    en: {
      keyword: "Digital rose for her",
      title: "Rose Under Glass: A Digital Rose for Her",
      description: "A digital rose under a glass dome, by candlelight. They light the candle, lift the glass and touch the rose. Your line comes up, then your letter.",
      howTo: "How to send a digital rose",
    },
    es: {
      keyword: "Rosa virtual para regalar",
      title: "Rosa bajo cristal: una rosa virtual para regalar",
      description: "Una rosa virtual bajo una campana de cristal, a la luz de una vela. Encienden la vela, levantan el cristal y tocan la rosa. Luego, tu frase y tu carta.",
      howTo: "Cómo enviar una rosa virtual",
    },
  },
  "do-not-press": {
    en: {
      keyword: "Funny anniversary ecard",
      title: "Do Not Press: A Funny Ecard With a Big Red Button",
      description: "A funny anniversary ecard: a big red button that says DO NOT PRESS. They press it anyway, the plate answers back in your words, then the lights go out.",
      howTo: "How to send a funny ecard with a red button",
    },
    es: {
      keyword: "Tarjeta de aniversario divertida",
      title: "No pulsar: una tarjeta divertida con un gran botón rojo",
      description: "Una tarjeta de aniversario divertida: un gran botón rojo que dice NO PULSAR. Lo pulsan igualmente, la placa contesta con tus palabras y se apaga la luz.",
      howTo: "Cómo enviar una tarjeta divertida con un botón rojo",
    },
  },
  "the-announcement": {
    en: {
      keyword: "Funny birthday ecard",
      title: "Funny Birthday Ecard With a Cat: The Announcement",
      description: "A funny birthday ecard: serious lines on a dark stage, a drum roll, then a white cat gives them the finger. Then your real message and photos.",
      howTo: "How to send a funny birthday ecard",
    },
    es: {
      keyword: "Tarjeta de cumpleaños divertida",
      title: "Tarjeta de cumpleaños divertida con gato: El anuncio",
      description: "Una tarjeta de cumpleaños divertida: frases serias en un escenario a oscuras, un redoble y un gato blanco que hace una peineta. Luego, tu mensaje y fotos.",
      howTo: "Cómo enviar una tarjeta de cumpleaños divertida",
    },
  },
  "the-award": {
    en: {
      keyword: "Funny award for boyfriend",
      title: "Funny Award for Your Boyfriend or Best Friend, Digital",
      description: "A funny award for your boyfriend or best friend: a drum roll, a gold trophy, and a dusty plaque they rub clean to read what it is for. Then your speech.",
      howTo: "How to give a funny award",
    },
    es: {
      keyword: "Premio divertido para tu pareja",
      title: "Un premio divertido para tu pareja o tu mejor amistad",
      description: "Un premio divertido para tu pareja o tu mejor amistad: redoble, trofeo de oro y una placa con polvo que frota para leer por qué es. Luego, tu discurso.",
      howTo: "Cómo dar un premio divertido",
    },
  },
  "doodle-note": {
    en: {
      keyword: "Will you be my Valentine card",
      title: "Will You Be My Valentine? A Note with Two Yes Boxes",
      description: "A digital Valentine card folded like a note from class: it asks “will you be my valentine?” and both boxes say yes. Then your letter and photos.",
      howTo: "How to make a be my Valentine card",
    },
    es: {
      keyword: "Tarjeta de San Valentín digital",
      title: "¿Quieres ser mi San Valentín? Una notita para marcar",
      description: "Una tarjeta de San Valentín digital como una notita de clase: «¿quieres ser mi San Valentín?», y las dos casillas dicen que sí. Después, tu carta y tus fotos.",
      howTo: "Cómo hacer una tarjeta de San Valentín digital",
    },
  },
  "paper-hearts": {
    en: {
      keyword: "Reasons why I love you card",
      title: "Reasons Why I Love You: A Card of Falling Paper Hearts",
      description: "A digital reasons why I love you card: paper hearts hang on strings, and each one they tap falls with a reason you wrote. Then your letter and photos.",
      howTo: "How to make a reasons why I love you card",
    },
    es: {
      keyword: "Tarjeta de razones por las que te quiero",
      title: "Razones por las que te quiero: corazones de papel",
      description: "Una tarjeta digital de razones por las que te quiero: corazones de papel colgando, y cada uno que tocan cae con un motivo tuyo. Luego, tu carta y tus fotos.",
      howTo: "Cómo hacer una tarjeta de razones por las que te quiero",
    },
  },
  "heart-popup": {
    en: {
      keyword: "Pop up valentine card",
      title: "Heart Pop-up: A Pop Up Valentine Card They Open",
      description: "A digital pop up Valentine card: they drag the card open, a red paper heart pops up, and your line is written above it. Then your letter and photos.",
      howTo: "How to send a pop up valentine card",
    },
    es: {
      keyword: "Tarjeta pop up de San Valentín",
      title: "Corazón desplegable: tarjeta pop up de San Valentín",
      description: "Una tarjeta pop up de San Valentín digital: la abren arrastrando, sale un corazón rojo de papel y tu frase aparece encima. Después, tu carta y tus fotos.",
      howTo: "Cómo enviar una tarjeta pop up de San Valentín",
    },
  },
  "paper-moon": {
    en: {
      keyword: "Paper cut valentine card",
      title: "Paper Moon: A Paper Cut Valentine Card That Moves",
      description: "A digital paper cut Valentine card: they pull a paper tab and the two of you meet on a hill under a paper moon. Then your letter and photos.",
      howTo: "How to send a paper cut valentine card",
    },
    es: {
      keyword: "Tarjeta de San Valentín de papel",
      title: "Luna de papel: tarjeta de San Valentín que se mueve",
      description: "Una tarjeta de San Valentín digital de papel recortado: tira de la pestaña y os encontráis en una colina bajo la luna. Después, tu carta y tus fotos.",
      howTo: "Cómo enviar una tarjeta de San Valentín de papel",
    },
  },
  // Held back with its template until group cards are on sale (src/templates/held.ts): an entry for a
  // template that is in no list would be an entry for a page that does not exist.
  ...(ADVENT_CALENDAR_LIVE
    ? {
        "advent-calendar": {
          en: {
            keyword: "Digital advent calendar",
            title: "Advent Calendar: A Digital One Signed by Everyone",
            description: "A digital advent calendar for one person, from all of you: 24 doors, a note or a sweet behind each, your own letter behind the star. A group Christmas card.",
            howTo: "How to send a digital advent calendar",
          },
          es: {
            keyword: "Calendario de Adviento digital",
            title: "Calendario de Adviento: uno digital firmado por todos",
            description: "Un calendario de Adviento digital para una persona, de parte de todos: 24 puertas, una nota o un dulce tras cada una y tu carta tras la estrella.",
            howTo: "Cómo enviar un calendario de Adviento digital",
          },
        },
      }
    : {}),
  // The three group gifts of December 2026, only while they are in the gallery (src/templates/held.ts). The phrases
  // were read on 7 Dec 2026 (US, a month): "group birthday card" 2,400, "memory jar" 2,400, "farewell card" 1,900.
  ...(CELEBRATE_GIFTS_LIVE
    ? {
        "wish-jar": {
          en: {
            keyword: "Digital memory jar",
            title: "The Wish Jar: A Digital Memory Jar From Everyone",
            description: "A digital memory jar for one person, from all of you: a rolled note from each person, pulled out one at a time by candlelight. A group card for any day.",
            howTo: "How to send a digital memory jar",
          },
          es: {
            keyword: "Tarro de recuerdos digital",
            title: "El tarro de deseos: un tarro de recuerdos de todos",
            description: "Un tarro de recuerdos digital para una persona, de parte de todos: una nota enrollada de cada uno, que saca una a una a la luz de una vela.",
            howTo: "Cómo enviar un tarro de recuerdos digital",
          },
        },
        "candle-each": {
          en: {
            keyword: "Group birthday card",
            title: "A Candle Each: A Group Birthday Card With Candles",
            description: "A group birthday card as a cake: one candle from each person, a wish behind each. They light them one by one, blow them out, then read your letter.",
            howTo: "How to send a group birthday card",
          },
          es: {
            keyword: "Tarjeta de cumpleaños en grupo",
            title: "Una vela cada uno: tarjeta de cumpleaños en grupo",
            description: "Una tarjeta de cumpleaños en grupo con forma de tarta: una vela de cada persona y un deseo en cada una. Las enciende, sopla y después lee tu carta.",
            howTo: "Cómo enviar una tarjeta de cumpleaños en grupo",
          },
        },
        "signed-book": {
          en: {
            keyword: "Group farewell card",
            title: "The Signed Book: A Farewell Card Everyone Signs",
            description: "A farewell or retirement card as a book: a page from each person, with a photo and a handwritten note. They turn the pages, then read your letter.",
            howTo: "How to send a group farewell card",
          },
          es: {
            keyword: "Tarjeta de despedida en grupo",
            title: "El libro de firmas: tarjeta de despedida en grupo",
            description: "Una tarjeta de despedida o de jubilación con forma de libro: una página de cada persona, con su foto y su nota a mano. Pasa las páginas y lee tu carta.",
            howTo: "Cómo enviar una tarjeta de despedida en grupo",
          },
        },
      }
    : {}),
};

export function templateSeo(slug: string, locale: GiftLocale): TemplateSeo | null {
  return TEMPLATE_SEO[slug]?.[locale] ?? null;
}
