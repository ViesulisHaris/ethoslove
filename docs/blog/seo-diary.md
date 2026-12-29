# SEO decision diary

One entry a day from the daily SEO routine (`docs/blog/SEO-AGENT.md`), newest first: what changed,
the data behind it, what it cost, and when to check whether it worked.

## 2026-12-29: happy-birthday-niece's Spanish title says "23 mensajes y frases"
- **Page:** /es/blog/happy-birthday-niece
- **Why:** First run of a Tuesday, no weekly job (the rank check ran 28 Dec). No comparison post is 60 days old. The
  first open backlog item still has no page free (anniversary-letter-to-boyfriend waits until 6 Jan), so the data list,
  item 1, seen but not clicked: Search Console (28 days to 27 Dec, brand left out) gives the Spanish page 672 impressions
  at 9.1 with 8 clicks (1.2%), mostly Colombia, Venezuela, Mexico and Ecuador, rising since 22 Dec: "mensaje de
  cumpleaños para mi sobrina" 127 at 8.3, "palabras de cumpleaños para mi sobrina" 51 at 9.8, "frases de cumpleaños para
  una sobrina" 46 at 9.2, "mensajes de cumpleaños para mi sobrina" 29, "frases cortas de cumpleaños para una sobrina" 17.
  The old title said "frases" and never "mensaje". Colombia mobile page one: an images block, counts in the titles ("100
  frases", "102 frases ... con mucho amor"), "frases cortas y para WhatsApp", a dedication "a la distancia". People also
  ask: "¿Qué le puedo decir a mi sobrina por su cumpleaños?", "¿Qué frases motivadoras puedo dedicar a mi sobrina?".
  /gifft-me-alternatives has more impressions at 1% but they are people looking for Gifft itself; the other
  seen-but-not-clicked pages were touched inside 14 days. Last touched by this routine 15 Dec (links only).
- **What changed:** Spanish title "Feliz cumpleaños, sobrina: 23 mensajes y frases de tía o tío" and description "23
  mensajes y frases de cumpleaños para tu sobrina..."; the lead says "mensajes y frases"; the first Spanish FAQ asks the
  People-also-ask question; Spanish headings now say "Mensajes de cumpleaños para una sobrina adulta", "Un mensaje largo:
  palabras de cumpleaños para tu sobrina", "Frases cortas de cumpleaños para tu sobrina, para WhatsApp y redes". In both
  languages a line for a niece far away and a last FAQ on a motivational line. `updated` left as it was (not every h2
  has its 40 to 60 word opening yet).
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/happy-birthday-niece-2026-12-29.json`). Round 1: the
  Spanish FAQ's tense read Latin American; no heading said "mensaje", "palabras" or "frases cortas de cumpleaños"; no
  line for a niece far away. Left for later: a plain clause on what sending a template costs, "her age in reasons", a
  "Que Dios te bendiga" short line. Blog tests, lint, type check and the full tests pass; `next build --webpack` (with
  `NODE_USE_ENV_PROXY=1`) passes and prerenders the new Spanish title.
- **Cost:** $0.004 (one top 10); balance $1.02
- **Check on:** 2027-01-12 whether /es/blog/happy-birthday-niece's click rate rises from 1.2% at about 9, and whether
  "mensaje de cumpleaños para mi sobrina" and "palabras de cumpleaños para mi sobrina" get clicks (Search Console, the 14
  days before against the latest 14). **Balance:** $1.02, so the next runs can make almost no paid calls until a top-up.

## 2026-12-28 (second run): happy-belated-birthday's Spanish title says "pero con mucho cariño: 29 frases"
- **Page:** /es/blog/happy-belated-birthday
- **Why:** Second run of a Monday; the weekly jobs ran this morning. No comparison post is 60 days old. The first open
  backlog item still has no page free (anniversary-letter-to-boyfriend waits until 6 Jan), so the data list, item 1,
  seen but not clicked: Search Console (28 days to 26 Dec, brand left out) gives the Spanish page 258 impressions at 8.2
  with no clicks: "feliz cumpleaños atrasado pero con mucho cariño" 49 at 8.3, the keyword 44 at 7.8, "felicidades con
  retraso" 32 at 8.4, "felicidades atrasadas" 20 at 9.6, "como se dice cuando felicitas a alguien despues de su
  cumpleaños" 9. The old title ("...: felicitaciones que sí llegan") said none of it. Spain and Mexico mobile page one:
  image boards, articles with a count and "con cariño" in the title ("43 formas de felicitar con cariño", "100 frases"),
  a video. People also ask: "¿Cómo se dice feliz cumpleaños si ya pasó?" and "¿Qué significa decir feliz cumpleaños
  atrasado?" had no answer. The other seen-but-not-clicked pages were touched inside 14 days (golden-birthday 20 Dec,
  happy-birthday-cousin and happy-heavenly-birthday 24 Dec, happy-birthday-sister 26 Dec) or are Christmas pages, now
  past. Never touched by this routine.
- **What changed:** Spanish title "Feliz cumpleaños atrasado, pero con mucho cariño: 29 frases" (the post holds 29 lines);
  description "Felicidades con retraso, pero con mucho cariño: 29 frases..."; one short line in each language now "pero
  con mucho cariño" / "with a lot of love"; the first FAQ says what the phrase means; a new last FAQ in both languages,
  "¿Cómo se dice feliz cumpleaños si ya pasó?". `updated` today (every h2 already had its opening).
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/happy-belated-birthday-2026-12-28.json`). Round 1: the
  English last FAQ lacked the Spanish answer's softening line. Left for later: "con mucho cariño" in the short-messages
  h2 and the Spanish lead, a shareable image for the images block. Blog tests, lint, type check and the full tests pass;
  `next build --webpack` (with `NODE_USE_ENV_PROXY=1`) passes and prerenders the new Spanish title.
- **Cost:** $0.008 (two top 10s); balance $1.06
- **Check on:** 2027-01-11 whether /es/blog/happy-belated-birthday gets its first clicks for "feliz cumpleaños atrasado
  pero con mucho cariño" and "felicidades con retraso" (Search Console, the 14 days before against the latest 14).
  **Balance:** $1.06, so the next runs can make almost no paid calls and Thursday's rank check can't run without a top-up.

## 2026-12-28: how-to-ask-her-to-be-your-girlfriend's Spanish title says "también por chat", the page says "declararte"
- **Page:** /es/blog/how-to-ask-her-to-be-your-girlfriend
- **Why:** First run of a Monday: the rank check and link prospects ran (below). No comparison post is 60 days old (the
  oldest check is 16 Nov, due 15 Jan). The first open backlog item has no page free (anniversary-letter-to-boyfriend
  waits until 6 Jan, `/digital-cards` waits for a person), so the data list, item 1, seen but not clicked: Search Console
  (28 days to 26 Dec, brand left out) gives the Spanish page 438 impressions at 8.3 with 2 clicks (0.46%), rising to
  about 550 a day at 6 since 22 Dec, mostly Latin America: "como declararse a una chica para que sea tu novia" 72 at
  7.6, "como pedirle que sea mi novia por chat" 44 at 6.8, the keyword 39 at 10.6, "...a una mujer..." 20, "texto para
  pedirle que sea mi novia por whatsapp" 12. The page never said "declararte" or "por chat". Mexico (all KD 0): "como
  declararse" 170 a month, the keyword 110, "...por chat" 90, "como declararse a una chica" 70. Mexico's mobile page
  one: idea lists ("23 ideas originales", "16 formas románticas", "3 ideas románticas"), a letter, a forum and a Reddit
  thread, a video block. People also ask: "¿Qué ideas hay para pedirle a una chica que sea mi novia?", "¿Cómo se dice
  quieres ser mi novia?". 19th on Spain mobile in today's rank check. Never touched by this routine.
- **What changed:** Spanish title "Cómo pedirle a una chica que sea tu novia, también por chat"; description "Cómo
  declararte y pedirle a una chica que sea tu novia: frases en persona o por chat, ideas bonitas, señales de que está
  lista y qué hacer si duda."; the lead says "dónde declararte" and "por WhatsApp o por chat"; h2s "...por WhatsApp o por
  chat" and "Ideas bonitas para pedirle que sea tu novia" (with a new opening); the last FAQ asks "¿Cómo declararse a una
  chica para que sea tu novia?". `updated` left as it was (not every h2 has its 40 to 60 word opening yet). The English
  is unchanged.
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/how-to-ask-her-to-be-your-girlfriend-2026-12-28.json`).
  Round 1: "frases y por chat" read as a cut-off title; the new ideas opening repeated the list below it. Left for later:
  a third chat message in both languages, "frases" in the what-to-say h2, a short sample letter. Blog tests, lint, type
  check and the full tests pass; `next build --webpack` (with `NODE_USE_ENV_PROXY=1`) passes and prerenders the new
  Spanish title.
- **Rank check:** narrowed to the 74 phrases in the top 30 on 24 Dec, to keep the balance over $1 (seo-ranks.md): top 10
  for 25 of 72 with results, top 30 for 62. New on page one: "digital christmas gift" 9 (17), "frases para galletas de
  la fortuna" 5 (12), "ideas de fotos de san valentín en pareja" 5 (22), "carta de san valentín para mi novia" 10 (17).
  "virtual valentine" fell to 12 (9). Ten phrases out of the top 30, among them "ideas para pedir matrimonio en san
  valentín" (3).
- **Link prospects:** 2 new (link-prospects.md): Bonobology's English anniversary-ideas article (the Spanish one is
  listed from 21 Dec) and a long-distance digital gift list that links 2luv. The rest were directories and automatic
  profiles.
- **Cost:** $0.90 (rank check $0.57, link prospects $0.31, this change $0.02); balance $1.25
- **Check on:** 2027-01-11 whether /es/blog/how-to-ask-her-to-be-your-girlfriend's click rate rises from 0.46% at about 8,
  and whether "como declararse a una chica para que sea tu novia" and "...por chat" get clicks (Search Console, the 14
  days before against the latest 14). **Balance:** at $1.25, Thursday's full rank check ($3.70) can't run without a
  top-up; the next runs make few or no paid calls.

## 2026-12-27 (second run): birthday-card-ideas links /templates/scratch-card with "digital scratch card"
- **Page:** /templates/scratch-card (link from /blog/birthday-card-ideas, both languages)
- **Why:** Second run of a Sunday, no weekly job (the rank check ran 24 Dec). No comparison post is 60 days old. First
  open backlog item, "push the pages that sit just off page one": its named next page, /es/blog/anniversary-letter-to-boyfriend,
  waits until 6 Jan, so the item's "meanwhile" page, `/templates/scratch-card`. Search Console (28 days to 25 Dec, brand
  left out): the page 605 impressions at 23.3 with 3 clicks; "scratch card maker" 85 at 11.2, "digital scratch cards" 129
  at 16.8, "digital scratch card" 175 at 30.4. On US mobile today it is out of the top 20 for both "scratch card maker"
  and "digital scratch card" (12 for the first on 3 Dec). Page one: Scraaatch, Send a Scratch, embeddable.co, Gifft.me,
  Common Ninja, InteractiveWish, Puzzel.org, two Reddit threads, YouTube. People also ask: "How can I make my own scratch
  card?", "Can I create scratch cards online?", "Is there a free app for creating digital scratch cards?". Linked inside
  a sentence before from five posts only. birthday-card-ideas has a DIY scratch-off card section and was never touched
  by this routine.
- **What changed:** at the end of birthday-card-ideas' "The scratch-off card" section: "Short on drying time? A digital
  scratch card puts a photo and a line under foil they clear with a finger." / "¿No da tiempo a que seque? Un rasca y gana
  digital esconde una foto y una frase bajo un metalizado que se quita con el dedo." `updated` today. Also tried the same
  link on the "With a reveal" item of how-to-ask-someone-to-be-your-valentine: the reader counted it as a third product
  mention in the text (VOICE.md allows two), with the template block a paragraph below, so that post was left unchanged.
- **Panel:** 10/10/10 after 1 round (`docs/blog/reviews/refresh/birthday-card-ideas-2026-12-27.json`). Left for later:
  "paid once" and "on their phone" in the new sentence, the "greeting card trends for 2026" FAQ at the next refresh. Blog
  tests, lint, type check and the full tests pass; `next build --webpack` (with `NODE_USE_ENV_PROXY=1`) passes and
  prerenders both languages with the link.
- **Cost:** $0.012 (two top 20s); balance $2.20
- **Check on:** 2027-01-10 whether /templates/scratch-card moves from 11.2 for "scratch card maker" and 16.8 for "digital
  scratch cards" toward page one (Search Console, the 14 days before against the latest 14).

## 2026-12-27: i-love-you-in-french's Spanish title says "qué significa je t'aime"
- **Page:** /es/blog/i-love-you-in-french (FAQ and table in both languages)
- **Why:** First run of a Sunday, no weekly job (the rank check ran 24 Dec). No comparison post is 60 days old. First open
  backlog item, "push the pages that sit just off page one": its named next page, /es/blog/anniversary-letter-to-boyfriend,
  took a link on 23 Dec and waits until 6 Jan; `/templates/jar-of-reasons` (8.4, sells to searchers) is already linked
  from 15 posts. So the next page at 11 to 20 with the most impressions, never touched by this routine: Search Console
  (28 days to 25 Dec, brand left out) gives /es/blog/i-love-you-in-french 419 impressions at 13.6 with 1 click; "te
  quiero en frances" 125 at 9.9, "je t'aime significado" 79 at 11.2, "je t'aime que significa" 26, "te quiero mucho en
  frances" 18 at 14.4, "que significa je t'aime" 16, no clicks (Mexico 117, Spain 77). The title answered only half of
  that: people ask what *je t'aime* means. Mexico mobile page one: j'aime vs je t'aime, je t'aime vs je t'aime bien,
  Reverso-type translations, two r/French threads, a song. People also ask: "¿Qué dice je t'aime?", how to reply and
  pronounce it, "¿Cómo se dice te quiero mucho en francés?", "...no te quiero...", "...mi amor te quiero...".
- **What changed:** Spanish title "Te quiero en francés: qué significa je t'aime y cómo decirlo" and a description that
  opens "Je t'aime significa te quiero y te amo en francés". In both languages: a first FAQ on what *je t'aime* means
  (word for word, and *j'aime* = me gusta), a te quiero mucho FAQ (tellement, fort, not beaucoup) in place of the FAQ
  that repeated the h2 "Do French people say je t'aime?", table rows for *je t'aime tellement / fort* and *je ne t'aime
  pas / plus*, "bien or beaucoup" where the rule said "an adverb", and *je t'aime, mon amour*. `updated` today (every h2
  already had its opening answer).
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/i-love-you-in-french-2026-12-27.json`). Round 1: the
  "adding a word makes it weaker" rule contradicted the new tellement/fort row; a Spanish FAQ line read like a
  translation; the search reviewer wanted j'aime and the PAA questions answered. Left for later: *je te kiffe* as slang,
  "I love you so much" in the English description. Blog tests, lint, type check and the full tests pass; `next build
  --webpack` (with `NODE_USE_ENV_PROXY=1`) passes and prerenders the new Spanish title.
- **Cost:** $0.01 (two top 10s); balance $2.53
- **Check on:** 2027-01-10 whether /es/blog/i-love-you-in-french gets clicks for "te quiero en francés" and "je t'aime
  significado" and moves from 13.6 toward page one (Search Console, the 14 days before against the latest 14).

## 2026-12-26 (second run): happy-birthday-sister's Spanish title counts its 29 lines
- **Page:** /es/blog/happy-birthday-sister
- **Why:** Second run of a Saturday, no weekly job (the rank check ran 24 Dec). No comparison post is 60 days old. First
  open backlog item, "push the pages that sit just off page one", named this page next. It is already linked from four
  posts (happy-birthday-brother, -cousin, -message, maid-of-honor-speech), so this run did the item's other half, the
  page's own title. Search Console (28 days to 24 Dec, brand left out): "feliz cumpleaños hermana" 98 impressions at 8.2
  with no clicks (USA 39 at 7.1, Mexico 28 at 9.5, Spain 10 at 8.4); the Spanish page 289 at 12.3, no clicks. Seen but
  not clicked. Spain and Mexico mobile top 10 today: nearly every title puts a count in it ("56 frases para copiar", "60
  frases y felicitaciones", "62 mensajes bonitos", "89 frases", "23 cartas"), next to Cumple Genial, Canva, image sites,
  Pinterest and a YouTube song. Ours had none. The AI overview groups ready lines as short, moving, far away and funny.
  People also ask: "¿Qué le puedo decir a mi hermana en su cumpleaños?", "¿Qué frase bonita puedo dedicar a mi
  hermana?". The sales report shows no blog landing page yet, so it didn't decide between candidates.
- **What changed:** Spanish title "Feliz cumpleaños, hermana: 29 frases para copiar y mandar" (16 quotes, 6 funny and 7
  short lines in the Spanish body). Spanish description "29 frases de feliz cumpleaños para tu hermana: emotivas,
  graciosas y cortas, para la mayor, la pequeña o tu gemela. Frases de hermano y cómo escribir la tuya." `updated` today
  (every h2 already had its opening answer). The English is unchanged.
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/happy-birthday-sister-2026-12-26.json`). Round 1: the
  description mixed "que emocionan" with two adjectives and "de un hermano" broke the "para…" list; now three adjectives
  and the brother in his own sentence. Left for later: a short "carta de cumpleaños para mi hermana" (Search Console
  shows "…que la haga llorar") and lines for a sister far away. Blog tests, lint, type check and the full tests pass;
  `next build --webpack` (with `NODE_USE_ENV_PROXY=1`) passes and prerenders the new Spanish title and description.
- **Cost:** $0.01 (two top 10s); balance $2.58
- **Check on:** 2027-01-09 whether "feliz cumpleaños hermana" gets clicks at about 8 (Search Console, the 14 days before
  against the latest 14). If not, try counting every ready line in the title, as the search reviewer suggested.

## 2026-12-26: christmas-message-for-boyfriend links /occasions/valentines with "virtual Valentine's gift"
- **Page:** /blog/christmas-message-for-boyfriend (for /occasions/valentines), both languages
- **Why:** First run of a Saturday, no weekly job (the rank check ran 24 Dec). No comparison post is 60 days old (the
  oldest was checked 16 Nov). First open backlog item, "push the pages that sit just off page one": its next step was
  `/occasions/valentines` from christmas-message-for-boyfriend once 14 days had passed since its 12 Dec refresh, which is
  today. The page is not yet safely on page one: Search Console (28 days to 24 Dec, brand left out) has it at 16.6 for
  "virtual valentines gifts" (33 impressions), 20.6 for "virtual valentine's day gifts" (27) and 12.3 for "virtual
  valentine" (12), no clicks; US mobile today puts it 9th for "virtual valentines gifts" and outside the top 10 for
  "virtual valentine" (9 on 24 Dec; 2,900 a month, 33,100 in February, KD 12). Both top 10s are free ecard sites, a
  Canva how-to, r/LongDistance and The Strategist's gift list; People also ask: "Can I send a virtual Valentine's card?",
  "What do long distance couples do on Valentine's Day?". The host post had 32 impressions in the same 28 days
  ("christmas eve message to my boyfriend" 12 at 4.9). The sales report shows no blog landing page yet, so it didn't
  decide between candidates.
- **What changed:** The post's Valentine sentence (about a quarter of the way in) is now its own paragraph, ending "Apart
  on Valentine's Day? A virtual Valentine's gift carries the card's two lines to his phone instead." Spanish: "¿El 14
  de febrero estaréis lejos? Un regalo digital de San Valentín le lleva las dos frases de la tarjeta al móvil."
  `updated` today (the h2 openings were done 12 Dec).
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/christmas-message-for-boyfriend-2026-12-26.json`).
  Round 1: the reader found the sentence a fourth link in a row with an unclear "those two lines", and asked to cut it
  or move it to the closing line; it got its own paragraph and a clear antecedent instead (the closing line is outside
  the first third), and the editor counted the text's product mentions at two. Blog tests, lint, type check and the
  full tests pass; `next build --webpack` (with `NODE_USE_ENV_PROXY=1`) passes and prerenders both languages with the
  link.
- **Cost:** $0.01 (two top 10s); balance $2.71
- **Check on:** 2027-01-09 whether /occasions/valentines moves from 16.6 for "virtual valentines gifts" and 12.3 for
  "virtual valentine" toward page one's top half (Search Console, the 14 days before against the latest 14).

## 2026-12-25 (second run): /templates/bouquet linked from two posts with "ramo de flores virtual" and "digital bouquet"
- **Page:** /templates/bouquet (links from /blog/last-minute-valentines-gifts and /blog/long-distance-anniversary-ideas,
  both languages)
- **Why:** Second run of a Friday, no weekly job. No comparison post is 60 days old. First open backlog item, "push the
  pages that sit just off page one": its named next pages wait (christmas-message-for-boyfriend from 26 Dec,
  `/digital-cards` still unknown to the test), so the page nearest page one with the most searches. The fortune cookie
  template was checked first ("digital fortune cookie" 11 on 24 Dec, "fortune cookie virtual" 14) but is 8 and 6 on US
  mobile today, already page one. The bouquet template sells to searchers and is linked inside a sentence from only
  two posts with its words. Search Console (28 days to 23 Dec, brand left out): /es/templates/bouquet 553 impressions
  at 17.3, 28 clicks; "ramo de flores virtual" 105 at 10.3, "ramo virtual" 59 at 12.0, "flores virtuales" 71 at 28.8;
  /templates/bouquet 119 at 40.4 ("digital bouquet" 14 at 28.9). Measured today: Spain "ramo de flores virtual" and
  "flores virtuales" 70 a month each (KD 42 to 45); Mexico "flores virtuales" 320, "ramo de flores virtual" 90, "ramo
  virtual" 70 (KD 0 to 2). Spain's mobile page one: DigiBouquet, free virtual-flower and WhatsApp-rose sites, florists'
  build-a-bouquet pages, ours 10th; People also ask includes "¿Cómo mandar flores a distancia?". Neither host was
  touched by this routine since 11 Dec. The page's Spanish title is "Ramo de flores virtual con tarjeta" and its
  English "Digital Bouquet Maker", so nothing for a person.
- **What changed:** last-minute-valentines-gifts (12% of the post): the bouquet joins the existing "If it's down to
  hours" sentence beside the virtual valentine and ecard links, "digital bouquet you build stem by stem ({free:bouquet})"
  / "ramo de flores virtual que montas tallo a tallo"; `updated` today (its h2 openings were done 11 Dec).
  long-distance-anniversary-ideas (28%): after "Left it too late to send anything?", "If no florist there delivers, a
  digital bouquet you build stem by stem ({free:bouquet}) can be on their phone today instead, set to open at the hour
  you choose." `updated` left as it was (not every h2 has its 40 to 60 word opening yet).
- **Panel:** 10/10/10 after 3 rounds for each host
  (`docs/blog/reviews/refresh/<slug>-2026-12-25.json`). Round 1: a sentence in the Valentine post's flowers item made a
  third product mention (VOICE.md allows two), so the link joined the first-section mention instead of moving to the
  digital section at 56% (the first-third rule); "at their midnight" misled a reader ordering on the day; both had to
  say the bouquet is paid. Round 2: "paid once" and "premium" written as the `{free:bouquet}` token in both posts. Left for later: "In 2027" for
  "This year" in the Valentine post; "twenty-nine hours" holds only five hours apart, a monthly-anniversary line and a
  title naming the plan in the anniversary post. Blog tests, lint, type check and the full tests pass; `next build --webpack`
  (with `NODE_USE_ENV_PROXY=1`) passes and prerenders all four pages with the link and "(paid once)" / "(de pago único)".
- **Cost:** $0.05 (four top 10s, two keyword overviews); balance $2.76
- **Check on:** 2027-01-08 whether /es/templates/bouquet moves from about 10 to page one's top half for "ramo de flores
  virtual" and from 12 for "ramo virtual" (Search Console, the 14 days before against the latest 14).

## 2026-12-25: christmas-proposal-ideas links /occasions/valentines with "virtual valentine"
- **Page:** /blog/christmas-proposal-ideas (for /occasions/valentines), both languages
- **Why:** First run of a Friday, no weekly job (the rank check ran yesterday). No comparison post is 60 days old. First
  open backlog item, "push the pages that sit just off page one": its next step was `/occasions/valentines` from
  christmas-proposal-ideas once 14 days had passed since its 11 Dec refresh, which is today. "virtual valentine" (2,900 a
  month, 33,100 in February, KD 12) was 9 on US mobile on 24 Dec (16 on 21 Dec); Search Console (28 days to 23 Dec, brand
  left out) has the page at 17.2 for "virtual valentines gifts" (28 impressions), 21.2 for "virtual valentine's day
  gifts" (25) and 12.3 for "virtual valentine" (12), no clicks. Today's US mobile top 10 for "virtual valentine" is free
  ecard sites and a Canva how-to (DataForSEO showed Google redirect links instead of domains today); its People also ask
  includes "What do long distance couples do on Valentine's Day?". The host post itself is small (29 impressions,
  "christmas proposal ideas" about 45), but after today its readers are the ones moving the question to the 14th.
- **What changed:** One sentence at the end of the tip "Will a Christmas engagement take over Christmas?", in the first
  fifth of the post, after its Valentine's proposal link: "Apart on the 14th? A virtual valentine, such as a sealed
  letter they open with a tap, can ask the question, and \"When you can't be in the same room\" below shows how to do it
  on a call." Spanish anchor "regalo digital de San Valentín". `updated` today (the h2 openings were done 11 Dec).
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/christmas-proposal-ideas-2026-12-25.json`). Round 1:
  `updated` had to move; the sentence repeated the far section's video-call advice (now a pointer to it). The search
  reviewer's ask to move the link into that section was turned down under the first-third rule. Left for a later change:
  a counted title (page one leads with 40, 25, 200, 15 ideas) and the PAA "What is the best way to propose at
  Christmas?". Blog tests, lint, type check and the full tests pass; `next build --webpack` (with
  `NODE_USE_ENV_PROXY=1`) passes and prerenders both languages with the link.
- **Cost:** $0.01 (two top 10s); balance $2.96
- **Check on:** 2027-01-08 whether /occasions/valentines holds page one for "virtual valentine" and moves from 17 to 21 for
  "virtual valentines gifts" (Search Console, the 14 days before against the latest 14).

## 2026-12-24 (second run): happy-heavenly-birthday's Spanish title says "29 frases para mamá, papá…"
- **Page:** /es/blog/happy-heavenly-birthday
- **Why:** Second run of a Thursday; the weekly jobs ran this morning. No comparison post is 60 days old. The first open
  backlog item waits for its named pages (the Christmas twins from 25 and 26 Dec, `/digital-cards` on the test), and the
  pages at 11 to 20 with real searches were all touched since 16 Dec. So the data list, item 1, seen but not clicked:
  Search Console (28 days to 22 Dec, brand left out) gives /es/blog/happy-heavenly-birthday 470 impressions at 9.1 with
  1 click (0.2%); "feliz cumpleaños hasta el cielo" 187 at 9.2, no clicks; Mexico 129, Venezuela 62, the US 61, Spain
  43. Measured today (Mexico, all KD 0): the keyword 2,900 a month, "...papá" 1,000, "...mamá" 720, "...hermano" 320,
  "...abuela" 260. Mexico's mobile page one: images, Pinterest boards, two YouTube songs and lists promising "46
  mensajes" and "160 mensajes"; ours 9th as "mensajes para recordar". People also ask: "¿Cómo decirle feliz cumpleaños
  a una persona que está en el cielo?". Never touched by this routine.
- **What changed:** Spanish title "Feliz cumpleaños hasta el cielo: 29 frases para mamá, papá…" (the exact count of lines
  to the person who died, the same 29 in English); a description naming who they are for and "qué decirle a quien está
  de duelo"; the count in the lead; the other-relatives h2 now "Feliz cumpleaños hasta el cielo para un hermano, una
  abuela, tu pareja y más"; FAQ 3 asks the People-also-ask question. `updated` left as it was (not every h2 has its 40
  to 60 word opening yet). The English is unchanged.
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/happy-heavenly-birthday-2026-12-24.json`). Round 1: the
  title said all 29 were for a parent (15 are), "y qué decir" hung loose, the relatives h2 lacked the searched phrase.
  Left for a later refresh: "felicidades hasta el cielo" and "hoy el cielo está de cumpleaños" on the page, the h2
  openings. Blog tests, lint, type check and the full tests pass; `next build --webpack` (with `NODE_USE_ENV_PROXY=1`)
  passes and prerenders the new title.
- **Cost:** $0.02 (two top 10s, one keyword overview); balance $3.01
- **Check on:** 2027-01-08 whether /es/blog/happy-heavenly-birthday's click rate rises from 0.2% at about 9 (Search
  Console, the 14 days before against the latest 14). If not, try a title without the number (search reviewer: rivals
  promise 46 and 160).

## 2026-12-24: happy-birthday-cousin's Spanish title and description say "prima o primo" and the 29 lines
- **Page:** /es/blog/happy-birthday-cousin
- **Why:** First run of a Thursday: the rank check and AI answers ran (below). No comparison post is 60 days old (the
  oldest check is 16 Nov). The first open backlog item, "push the pages that sit just off page one", waits for its named
  pages (the Christmas twins linking `/occasions/valentines` from 25 and 26 Dec, `/digital-cards` on the test), and no
  page at 11 to 20 with real searches is free to touch (deep-questions and sentimental-gifts were refreshed 16 and 19
  Dec, birthday-letter-to-best-friend 21 Dec). So the data list, item 1, seen but not clicked: Search Console (28 days
  to 22 Dec, brand left out) gives /es/blog/happy-birthday-cousin 1,332 impressions at 7.6 with 6 clicks (0.45%):
  "feliz cumpleaños prima" 263 at 7.4, "feliz cumpleaños primo frases" 50 at 8.5, "mensaje de cumpleaños para una
  prima" 38 at 8.9; Venezuela, the US, Mexico and Peru ahead of Spain. Measured today: Mexico "feliz cumpleaños prima"
  and "feliz cumpleaños primo" 22,200 a month each, KD 0 ("... frases" 1,900 each); Spain 3,600 each. Mexico's mobile
  page one is images, Pinterest boards and numbered lists ("62 frases...", "77 bonitas frases...", "Feliz Cumpleaños
  Prima Dios Te Bendiga"); People also ask: "¿Qué palabras bonitas puedo decirle a mi prima?". The old title named
  only "prima" up front and promised no lines. Published 16 Dec and never touched by this routine.
- **What changed:** Spanish title "Feliz cumpleaños, prima o primo: 29 frases bonitas" (the exact count: 17 quoted
  lines, 6 funny, 6 short) and a description naming the kinds (bonitas, emotivas, graciosas, cortas para redes, con
  bendición, by how close you are); the Spanish lead now ends "Si es para un primo, cambia el género: casi todas valen
  igual" (reader fix); one h2 says "Frases bonitas y emotivas". `updated` today (every h2 already opens with a 40 to 60
  word answer). The English is unchanged (140 impressions at 6.2).
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/happy-birthday-cousin-2026-12-24.json`). Round 1: the
  page promised lines for a primo while most are written to a woman. Left for a later refresh: one or two more primo
  lines, a "Dios te bendiga" blessing, the etymology paragraph before the first lines. Blog tests, lint and type check
  pass; the full tests and the build (`next build --webpack` with `NODE_USE_ENV_PROXY=1`) pass.
- **Rank check:** 478 phrases, saved as it ran (seo-ranks.md): top 10 for 24 of 467 with results, top 30 for 74 (17 Dec:
  10 and 16 of 423). "virtual valentine" 9 for /occasions/valentines (16 on 21 Dec), "virtual christmas gift" 8, the
  Spanish gifft.me and LovePaper comparisons at 1. Out: "virtual flowers for girlfriend" (1), "notas de amor para mi
  novio" (5), "carta de navidad para mi novio" (6). "feliz cumpleaños prima" is not in Spain's top 30: its impressions
  come from Latin America.
- **AI answers:** of the ten buyer questions, 3 cite a page of ours, 3 name Ethos, 1 names it first (17 Dec: 1, 1, 0):
  the anniversary answer lists Ethos first among gift websites from /occasions/anniversary, the boyfriend-birthday
  answer links /gifts/for-boyfriend twice, gifft.me alternatives still 7th. Two Christmas roundups to link-prospects.md.
- **Cost:** $3.86 (rank check $3.76, AI answers $0.06, this change $0.04); balance $3.17
- **Check on:** 2027-01-08 whether /es/blog/happy-birthday-cousin's click rate rises from 0.45% at about 7.6 (Search
  Console, the 14 days before against the latest 14). If not, test "frases bonitas y graciosas" without the number
  (search reviewer).

## 2026-12-23: monthiversary-ideas linked from three anniversary and gift posts ("monthiversary", "cumplemes")
- **Page:** /blog/monthiversary-ideas (links from /blog/anniversary-letter-to-boyfriend,
  /blog/first-anniversary-ideas-for-boyfriend and /blog/sentimental-gifts-for-boyfriend, both languages)
- **Why:** Second run of a Wednesday, no weekly job. No comparison post is 60 days old. First open backlog item, "push the
  pages that sit just off page one": its next pages wait (the Christmas twins from 25 Dec, `/digital-cards` on the
  test), so the page nearest page one with the most searches. Search Console (28 days to 21 Dec, brand left out; note
  the 5,000-row default cuts the query list, so pull with `limit=25000`) gives /blog/monthiversary-ideas 1,368
  impressions at 11.4 with 1 click: "monthiversary" 498 at 9.4, "month anniversary" 179 at 9.9, "monthaversary" 89 at
  6.8, "1 month anniversary" 41 at 11.3. Its daily position slipped from about 9 to 12 to 19 after 17 Dec (the 18 Dec
  retitle, or the holidays), and it is not in today's US mobile top 30 for "monthiversary" (Wiktionary, Reddit,
  Facebook, Urban Dictionary, Pinterest). Measured today (US): "monthiversary" 1,300 a month, "1 month anniversary"
  1,000, "happy monthiversary" 590, "month anniversary" 480, all KD 0. Only two posts linked it; the monthiversary post
  already links the anniversary letter and the first-anniversary posts, so this links them back. None of the three
  hosts was touched by this routine since 26 Nov.
- **What changed:** One sentence in each, at 18 to 29% of the post: after the six-month link ("If you mark the other
  months too, our monthiversary ideas go through the first year month by month"), in the first-anniversary photo step
  ("If you've marked your monthiversaries along the way, the photos from those dates are a head start") and after the
  four-month line ("a plan for each of the first twelve, most of them ten minutes to one evening, no presents
  needed"); Spanish anchors with "cumplemes". The sentimental post's description and lead no longer promise a line
  with every idea (a search-reviewer fix). `updated` left as it was (not every h2 has its 40 to 60 word opening yet).
  The page's title, H1 and lead already say "monthiversary" and "month anniversary".
- **Panel:** 10/10/10 after 2 rounds for each host (`docs/blog/reviews/refresh/<slug>-2026-12-23.json`). Round 1: an
  unclear "the dates in between" and a self-repeating anchor; two sentences on when to stop counting months that broke
  the first-anniversary photo step; "small things like that" implied the page lists small gifts, and "one for each
  month" overstated their size. Blog tests, lint and type check pass; the full tests had the ad-catalog image check time out at 5 s under load (it passes alone); `npm run build` and `next build --webpack` fail here fetching Google fonts unless run with `NODE_USE_ENV_PROXY=1`, and with it `next build --webpack` passes and prerenders all six pages with the links.
- **Cost:** $0.04 (one keyword overview, three top 30s); balance $7.08
- **Check on:** 2027-01-08 whether /blog/monthiversary-ideas is back to 9 or better for "monthiversary" and "month
  anniversary" in Search Console (the 14 days before against the latest 14), and whether it enters the mobile top 30.

## 2026-12-23: /occasions/valentines linked from qr-code-gift-ideas with "virtual valentine"
- **Page:** /occasions/valentines (link from /blog/qr-code-gift-ideas, both languages)
- **Why:** A Wednesday, so no weekly job (the newest ranks section is 21 Dec). No comparison post is 60 days old (the
  oldest check is 16 Nov). First open backlog item, "push the pages that sit just off page one", named
  `/occasions/valentines` next: "virtual valentine" was 16 on US mobile on 21 Dec. Measured today (US): "virtual
  valentine" and "virtual valentines" 2,900 a month each (KD 12), "virtual valentine card" 720 (KD 19). Search Console
  (28 days to 21 Dec, brand left out) shows the page barely seen yet (a handful of "digital / electronic valentines gifts"
  impressions at 13 to 43), so links are the nudge. Few posts outside the Valentine set mention the 14th in their first
  third, and most of those are Christmas posts this routine touched 11 to 15 Dec. qr-code-gift-ideas (published 18 Dec,
  never touched by this routine) ends its treasure-hunt idea on the 14th at about 28% of the post.
- **What changed:** "On the 14th, that code can open a virtual valentine: a letter under a wax seal, a bouquet or a sky
  of your photos" (Spanish "regalo digital de San Valentín"). `updated` left as it was (links only). The page's H1 already
  says "Virtual valentines", so nothing for a person. Also tried valentine-for-best-friend (5,400 a month; it links
  neither the occasion page nor the valentine ecards): all three reviewers said a sentence in its first section sends a
  friend reader to a couples page before any message, and wanted it at about 55%, past the owner's first-third rule. I
  undid it and left the choice to the owner in the backlog.
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/qr-code-gift-ideas-2026-12-23.json`). Round 1: "the
  last code" read as if there were several codes. Blog tests, lint, type check and the build pass; the full tests
  had two image checks time out at 5 s under load, and both pass on their own.
- **Cost:** $0.01 (one keyword overview); balance $7.25
- **Check on:** 2027-01-08 whether "virtual valentine" moves from 16 toward page one (rank checks) and
  /occasions/valentines starts getting impressions for it. Search Console, the 14 days before against the latest 14.

## 2026-12-22: valentines-letter-to-girlfriend linked from the Valentine card and messages posts with the searched words
- **Page:** /blog/valentines-letter-to-girlfriend (links from /blog/what-to-write-in-a-valentines-card and
  /blog/valentines-day-messages-for-her)
- **Why:** A Tuesday, so no weekly job (the newest ranks section is 21 Dec). No comparison post is 60 days old (the
  oldest check is gifft-me-alternatives, 16 Nov). First open backlog item, "push the pages that sit just off page one",
  named this page from today: "carta de san valentín para mi novia" was 14 on Spain mobile on 17 Dec and outside the
  top 30 on 21 Dec, and the page was linked from only four posts. Measured today: US "valentine letter for girlfriend"
  210 a month (1,900 in February 2026), "valentines letter to girlfriend" 70 (720), both KD 0 to 2; Spain "carta de san
  valentín para mi novia" 30 (320 in February), KD 0. Search Console (28 days to 20 Dec, brand left out) shows the
  page barely seen yet (the boyfriend twin gets the Spanish letter searches at 5 to 13), so links are the nudge. Both
  hosts were last touched by this routine on 8 Dec.
- **What changed:** what-to-write-in-a-valentines-card, at about a fifth of the post: "If it's for the 14th, our
  Valentine's letter for your girlfriend has three whole letters to borrow from, and our Valentine's letter for your
  boyfriend has four" (Spanish "en nuestra guía carta de San Valentín para mi novia ..."), and its poems link corrected
  to "start with short four-line ones". valentines-day-messages-for-her, at about a third: the write-her-a-page
  paragraph now sends readers to the Valentine letter guide first, the love letter post for any other day. Both
  languages; `updated` left as it was (links only).
- **Panel:** 10/10/10 after 2 rounds for each host (`docs/blog/reviews/refresh/<slug>-2026-12-22.json`). Round 1: my
  first sentence said the boyfriend letter post has three letters (it has four), a dealbreaker; the Spanish anchors
  read as bare titles with a calque ("de las que tomar prestado"); the poems line said "four lines each" though the
  page also prints longer classics. Blog tests, lint, type check, the full tests (one ad-catalog image check timed out
  at 5 s under load and passes on its own) and the build pass.
- **Cost:** $0.03 (two keyword overviews); balance $7.30
- **Check on:** 2027-01-08 whether "carta de san valentín para mi novia" is back in the Spain top 30 and
  /blog/valentines-letter-to-girlfriend starts getting impressions for "valentine letter for girlfriend". Search
  Console, the 14 days before against the latest 14.

## 2026-12-21: birthday-letter-to-best-friend gets what page one has, answer-first openings and two sources
- **Page:** /blog/birthday-letter-to-best-friend (and /es)
- **Why:** First run of a Monday: the rank check and link prospects ran (below). No comparison post is 60 days old. The
  Valentine item was already done (the blog routine linked valentines-letter-to-girlfriend from love-letter-for-girlfriend
  when it published it), so it is ticked. Next, "push the pages that sit just off page one": "carta de san valentín para
  mi novia" fell out of today's mobile top 30, and every post that would link it was touched 8 to 16 Dec. So the page
  nearest page one with real searches that is free to touch: Search Console (28 days to 19 Dec, brand left out) gives
  /blog/birthday-letter-to-best-friend 463 impressions at 15.3 and no clicks ("birthday letter for friend" 73 at 9.4,
  "birthday letter for best friend" 61 at 12.6, "short birthday letter for best friend" 10), and the Spanish page 287 at
  8.7. Measured today (US): "birthday letter to best friend", "for best friend" and "for friend" 880 a month each (KD 0
  to 2), "emotional birthday letter for best friend" 70; Mexico "carta para mi mejor amiga" 4,400, "carta de cumpleaños
  para una amiga" 1,900. Page one is Pinterest and "50 touching" / "emotional" letter lists; the AI overview gives
  ready-to-use letters; People also ask includes "What is the best heart touching message for a best friend?".
- **What changed:** Both languages: a 40 to 60 word opening answer under every h2 (the first names the five parts), so
  `updated` moved to today; two sources read today through DataForSEO's page reader (UChicago News on Kumar and Epley,
  2018: letter writers underestimate how surprised and happy the reader will be; KU News on Jeffrey Hall, 2018: more
  than 200 hours together to become close friends); an emotional sample for a friend who had a hard year and a short
  one for a best friend (eight in all, title "8 examples"); the Gen Z FAQ replaced by the heart-touching question.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/birthday-letter-to-best-friend-2026-12-21.json`).
  Round 1: "your mum" and "realised" (VOICE.md), no short letter for a best friend, Spanish "para cuando" and "nada sobre
  ex", the Spanish Hall sentence read as women-only. Round 2: the new short letter's "you know what you did" broke the
  post's own one-specific-day rule; the giving section's opening repeated its bullets; two Spanish grammar slips.
  Blog tests, lint, type check, the full tests and the build pass.
- **Rank check:** lost, my mistake: the full 466-phrase check ran but was stopped at its time limit before it wrote
  anything ($2.65 gone). A re-check of 74 phrases (the 17 Dec top 30 plus Search Console's at 30 or better) is in
  seo-ranks.md: top 10 for 4, top 30 for 8; "virtual valentine" 16 for /occasions/valentines (2,900 a month, 33,100 in
  February). Thursday's check will save as it goes.
- **Link prospects:** 14 makers, followed links first seen since 7 Dec: one new page worth asking, bonobology.com's
  Spanish anniversary article recommending 2Luv for a digital love letter.
- **Cost:** $3.48 (rank check $3.10, of it $2.65 lost; link prospects $0.37; this change $0.05); balance $7.64
- **Check on:** 2027-01-07 whether /blog/birthday-letter-to-best-friend moves from 15.3 onto page one and gets its
  first clicks for "birthday letter for friend" (73 at 9.4) and "birthday letter for best friend" (61 at 12.6). Search
  Console, the 14 days before against the latest 14.

## 2026-12-20 (second run): outside sources for fortune-cookie-messages, on where the cookie comes from
- **Page:** /blog/fortune-cookie-messages (and /es)
- **Why:** Second run of a Sunday (no weekly jobs; ranks checked 17 Dec, next 21 Dec). No comparison post is 60 days
  old. The Valentine item and "push the pages that sit just off page one" both wait until 21 Dec, and this morning's run
  was data-led, so the sources item may take this one. Ranked by Search Console impressions (28 days to 18 Dec, brand
  left out), fortune-cookie-messages is the most visited post with no outside source that wasn't touched in the last 14
  days (last 1 Dec): 924 impressions, almost all on the Spanish page ("frases para galletas de la fortuna" 104 at 7.4,
  "frases de galletas de la fortuna" 52 at 7.6, 13 clicks in all). Its origin section said "historians trace it" with no
  source, and a line ("In China it's still rare") that no source read today supports. For "fortune cookie history" page
  one is small sites, and People also ask has "Are fortune cookies a Chinese or American thing?". The post sends readers
  to the Fortune Cookie template.
- **What changed:** Both languages: the origin section opens with a 40 to 60 word answer (most likely Japanese, through
  Japanese-run bakeries in California, a fixture at Chinese restaurants from the Second World War), then a paragraph on
  Kyoto's tsujiura senbei and the 1878 woodblock print (Smithsonian magazine, on Jennifer 8. Lee and Yasuko Nakamachi)
  and one on Makoto Hagiwara, Benkyodo, Fugetsu-Do's rival story and the 1942 internment (KQED), both read today through
  DataForSEO's page reader. The unsourced line is gone. `updated` left at 1 Dec: most h2s still open with a short intro,
  not a 40 to 60 word answer (backlog rule). A seventh FAQ for the People-also-ask question was cut: the test caps FAQs at 6.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/fortune-cookie-messages-2026-12-20.json`). Round 1:
  "Chinese bakers took the cookie over for good" overstated the sources (Benkyodo reopened after the camps); "part of the
  bill" read as a charge; the long paragraph split; Spain's "confitería" and "estadounidenses de origen japonés". Round 2:
  "started coming with the bill" contradicted KQED's 1910s restaurants, so "became a fixture"; «» quotes in the Spanish.
  Blog tests, lint, type check, the full tests and the build pass.
- **Cost:** $0.01 (two top 10s, eight page reads, five of them empty); balance $11.16
- **Check on:** 2027-01-07 whether /es/blog/fortune-cookie-messages moves from 7.4 for "frases para galletas de la
  fortuna" and gains clicks. Search Console, the 14 days before against the latest 14.

## 2026-12-20: golden-birthday's Spanish says "cumpleaños de oro", the words people search
- **Page:** /es/blog/golden-birthday (and the English page's h2 openings)
- **Why:** First run of a Sunday (no weekly jobs; ranks checked 17 Dec, next 21 Dec). No comparison post is 60 days old.
  The Valentine item's last step and "push the pages that sit just off page one" both wait until 21 Dec, and yesterday's
  second run took the sources item, so this run is data-led: the next open item that can run is "The Spanish side of every
  post", and Search Console points at the same page as "seen but not clicked". Search Console (28 days to 18 Dec, brand left
  out): /es/blog/golden-birthday 201 impressions at 7.8, no clicks; "cumpleaños de oro" 112 at 7.9, "año de oro cumpleaños"
  12, "que es el cumpleaños de oro" 8, "golden birthday in spanish" 8, "como se llama cuando cumples la edad de tu fecha de
  nacimiento" 7 (Mexico 61, Spain 34, Argentina 28, Colombia 25). The Spanish title said "Cumpleaños dorado". Measured today:
  "cumpleaños de oro" 320 a month in Mexico (KD 0) against 110 for "dorado"; Spain 140 against 50; Argentina 140 against 70;
  Colombia 90 against none. Page one in Mexico and Spain is English Pinterest pins, Etsy and images, with no Spanish guide;
  the AI overview defines it and adds that people confuse it with the 50th; People also ask: "¿Cuál es el cumpleaños de
  oro?", "¿Qué significa?", "¿Qué son los cumpleaños de oro y diamante?". The birthday occasion page sells to searchers,
  and this post links it.
- **What changed:** Spanish title "Cumpleaños de oro: qué es, cómo calcularlo e ideas", keyword "cumpleaños de oro",
  "dorado" kept as the other name in the lead and first section; the lead and a "¿Y los 50?" paragraph separate it from
  the 50th (bodas de oro); FAQs "¿El cumpleaños de oro es a los 50?" and "¿Qué son los cumpleaños de oro y de diamante?".
  Every h2 in both languages now opens with a 40 to 60 word answer, so `updated` moved to today.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/golden-birthday-2026-12-20.json`). Round 1: repeated
  "you only get one" lines cut, "doble cumpleaños de oro" named in full, the Crown line names its three numbers, the
  not-the-50th line moved into the Spanish lead. Round 2: that line no longer equates a 50th with a golden wedding; one more
  repeat cut. Blog tests, lint, type check, the full tests and the build pass.
- **Cost:** $0.06 (four keyword overviews, two top 10s); balance $11.27
- **Check on:** 2027-01-07 whether /es/blog/golden-birthday gets clicks for "cumpleaños de oro" (112 impressions at 7.9,
  none clicked) and moves up from 7.9. Search Console, the 14 days before against the latest 14.

## 2026-12-19 (second run): outside sources for sentimental-gifts-for-girlfriend and birthday-message-for-girlfriend
- **Page:** /blog/sentimental-gifts-for-girlfriend and /blog/birthday-message-for-girlfriend (and /es)
- **Why:** Second run of a Saturday (no weekly jobs; ranks checked 17 Dec, next 21 Dec). No comparison post is 60 days
  old (gifft-me-alternatives checked 16 Nov is the oldest). The Valentine item waits for love-letter-for-girlfriend (21
  Dec), and "push the pages that sit just off page one" has nothing doable at 11 to 20 before then. This morning's run
  took the Valentine item, so the next open item, "Posts with no outside source", may take this one. Its next posts by
  impressions: birthday-letter-to-best-friend is inside 14 days (7 Dec), so sentimental-gifts-for-girlfriend and
  birthday-message-for-girlfriend. Search Console (28 days to 17 Dec, brand left out): /blog/sentimental-gifts-for-girlfriend
  182 impressions, no clicks ("sentimental gifts for girlfriend" 124 at 11.1); /es/blog/birthday-message-for-girlfriend 208
  at 13.1, 1 click ("mensaje de cumpleaños para mi novia que lo haga llorar" 67 at 9.2), the English page 173 at 56.
  Measured today (US): "sentimental gifts for girlfriend" 880 a month (KD 2), "birthday message for girlfriend" 720 (KD
  5), "birthday wishes for girlfriend" 1,900 (KD 2). The birthday top 10 is lists of 40 to 200 "wishes", several titled
  "touching" or "melt her heart"; People also ask includes "How can I wish my girlfriend happy birthday with prayers?".
  The birthday occasion page sells to searchers, and the birthday post links it.
- **What changed:** Both posts, both languages, two sources each, read today through DataForSEO's page reader:
  ScienceDaily on Givi and Galak (Carnegie Mellon, 2017: couples chose a gift card over a sentimental gift such as a
  framed photo of the two of them more often than the receivers wanted) and Stanford GSB on Flynn and Adams (2008:
  givers expect pricier gifts, engagement rings included, to be appreciated more; receivers don't). Sentimental: one
  paragraph in its first section. Birthday: one paragraph in "make her feel special" ("Skipping the expensive present has
  research behind it"), a prayer FAQ (People also ask), "wishes" in the description and the romantic h2, and a new
  "Touching birthday messages that might make her cry" / "Mensajes de cumpleaños emotivos que pueden hacerla llorar"
  section with four lines, so the titles say 46 lines. `updated` left as it was in both: not every h2 has its 40 to 60
  word opening yet (backlog rule).
- **Panel:** sentimental 10/10/10 after 2 rounds, birthday 10/10/10 after 3 rounds
  (`docs/blog/reviews/refresh/<slug>-2026-12-19.json`). Round 1: the photo is ScienceDaily's example of a sentimental
  gift, not the only option; "the safer bet than"; neither study tests "plan one thing she mentioned", so the birthday
  paragraph is framed on price; the Spanish page's top query wanted an emotivos section. Round 2: "Some mornings... on
  your birthday" didn't hold together; the Spanish description lacked "emotivos". Blog tests, lint, type check, the full
  tests and the build pass.
- **Cost:** $0.02 (three top 10s, a keyword overview, four page reads); balance $11.36
- **Check on:** 2027-01-09 whether /es/blog/birthday-message-for-girlfriend gets clicks for "mensaje de cumpleaños para mi
  novia que lo haga llorar" (67 impressions at 9.2, none clicked) now that a section answers it, and whether
  /blog/sentimental-gifts-for-girlfriend moves from 11.1 onto page one. Search Console, the 14 days before against the
  latest 14. Next on the sources item: anniversary-message-for-parents
  and what-to-write-in-an-anniversary-card, then birthday-letter-to-best-friend (from 21 Dec).

## 2026-12-19: virtual-flowers-for-girlfriend gets its Valentine refresh, the People-also-ask answers and two sources
- **Page:** /blog/virtual-flowers-for-girlfriend (and /es)
- **Why:** First run of a Saturday (no weekly jobs; ranks checked 17 Dec, next 21 Dec). No comparison post is 60 days old.
  The first open item is the owner's Valentine item, part (2): this post was due from 19 Dec. Measured today (US): "virtual
  flowers for girlfriend" 30 a month (50 in February), "virtual flowers" 1,300 (2,900 in February, KD 21), "digital
  bouquet" 1,000 (3,600, KD 8), "virtual bouquet" 390 (KD 11); Mexico "flores virtuales" 320 (KD 0). US mobile top 30:
  /templates/bouquet is first for the keyword; the post isn't in the top 30. Page one is maker tools, an Etsy listing and
  short videos, with no guide. People also ask: "What can I get my girlfriend instead of flowers?", "What is the 3:5:8 rule
  for flowers?", "Can I send a digital flower bouquet online?", "Where can I send virtual flowers for free?"; for
  "valentine flowers for girlfriend" (florists' delivery pages), "What does 12 roses mean on Valentine's Day?". Search
  Console (28 days to 17 Dec, brand left out): the post 15 impressions, no clicks ("flores virtuales" at 73.5). The bouquet
  pages sell to searchers, and this post links the template in its lead.
- **What changed:** A "Virtual flowers for Valentine's Day" section (a dozen red roses, which the bouquet makes as a single
  choice, set to open at midnight her time; red tulips as the swap; real flowers if you're together), linking
  /occasions/valentines, /gifts/valentines-ecards, valentines-day-ideas-for-girlfriend and valentines-letter-to-girlfriend.
  A 40 to 60 word answer-first opening under every h2, the 3:5:8 rule tied to the bouquet's 24 stems, a dozen roses in
  the "I love you" FAQ, a new FAQ "instead of flowers", and two sources read today through DataForSEO's page reader
  (University of Iowa special collections: two Victorian dictionaries give the bachelor's button different meanings, one
  "celibacy"; Cornell's library exhibit: Grandville's Les Fleurs animées and the wrong flower sent as an invitation). The
  description says Valentine's Day; `updated` 2026-12-19, since every h2 now has its opening. Both languages.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/virtual-flowers-for-girlfriend-2026-12-19.json`). Round
  1: Bouquet has red only in rose, tulip and poppy, so "her own flower in red" became "a dozen red roses"; "till" became
  "checkout". Round 2: a circular Spanish link line ("tarjeta… tarjetas"). Blog tests, lint, type check, the full tests and
  the build pass.
- **Cost:** $0.07 (seven top 10s or 30s, two keyword overviews, a page-one check, twelve page reads); balance $11.67
- **Check on:** 2027-01-09 whether /blog/virtual-flowers-for-girlfriend shows for "virtual flowers" and "digital bouquet"
  (Search Console, the 14 days before against the latest 14), and whether it enters the top 30 at the rank checks. If it
  stays unseen, the next step is a heading with "digital bouquet" (panel polish). Next on the Valentine item: part (3)'s
  last link, love-letter-for-girlfriend → valentines-letter-to-girlfriend (from 21 Dec).

## 2026-12-18 (second run): outside sources for graduation-message-for-daughter and christmas-letter-to-mom
- **Page:** /blog/graduation-message-for-daughter and /blog/christmas-letter-to-mom (and /es)
- **Why:** Second run of a Friday (no weekly jobs; ranks checked 17 Dec). No comparison post is 60 days old. The
  Valentine item waits (virtual-flowers-for-girlfriend 19 Dec, love-letter-for-girlfriend 21 Dec), as does "push the
  pages that sit just off page one" (21 Dec). The next open item is "Posts with no outside source", which may take
  every second run, and this morning's run was data-led. The two most-seen posts with no outside link and no change in
  14 days, Search Console 28 days to 16 Dec, brand left out: /es/blog/christmas-letter-to-mom 625 impressions at 7.5
  (4 clicks) and /es/blog/graduation-message-for-daughter 546 at 9.7 (2 clicks; "palabras para mi hija graduada de
  bachiller" 38 at 9.8, "palabras de graduación para mi hija" 34 at 7.6, "dedicatoria para mi hija en su graduación"
  21 at 10.0, mostly Chile, Bolivia, Mexico and Panama). Measured today: "graduation message for daughter" 590 a month
  (US, KD 1), "mensaje de graduación para mi hija" 210 (Mexico, KD 0); "christmas letter to mom" 140 (KD 0), "carta de
  navidad para mi mamá" 90 (Mexico). Mexico's page one for the graduation phrase leads with "Palabras para tu hija".
- **What changed:** Two sources a post, in both languages, read today through DataForSEO's page reader (the cloud
  can't fetch these hosts). Graduation: Pew Research Center (2024: of US parents with children 18 to 34, 54% talk by
  phone or video and 73% text at least a few times a week) in the degree section, and National Geographic (the cap
  toss began with the US Naval Academy's class of 1912) in the captions. At the search reviewer's request the Spanish
  title is now "Palabras y mensajes de graduación para tu hija", with "palabras" and "dedicatorias" in the description
  and "palabras" or "dedicatoria" in three h2s. Christmas letter: University of Chicago research (letter writers
  underestimate how surprised and happy the people they thank feel) in its own paragraph after the four specifics,
  and the V&A on Henry Cole's first Christmas card (1843) in the card section. `updated` left as it was in both: not
  every h2 has its 40 to 60 word opening yet (backlog rule).
- **Panel:** 10/10/10 after 3 rounds each (`docs/blog/reviews/refresh/<slug>-2026-12-18.json`). Graduation: round 1
  the Pew line said "heard" over a texting figure and didn't say US (now the phone figure first), "guardiamarina", and
  the Spanish "palabras"; round 2 shorter sentences and two more Spanish h2s. Christmas: round 1 the research clause
  made the opening 80 words (moved), "began as a shortcut" is what the V&A supports; round 2 asked to move `updated`,
  rejected under the owner's 6 Dec rule, which round 3's editor confirmed. Blog tests, lint, type check and the build
  pass; `npm run test` had the same ad-catalog.test.ts timeout under load as this morning, which passes alone.
- **Cost:** $0.03 (seven page reads, four top 10s, two keyword overviews); balance $11.77
- **Check on:** 2027-01-08 whether /es/blog/graduation-message-for-daughter gets clicks for the "palabras" searches
  (2 clicks from 546 impressions at 9.7) with its new Spanish title. Search Console for both pages: the 14 days before
  against the latest 14. Next run: virtual-flowers-for-girlfriend (Valentine item, from 19 Dec).
- **Earlier checks due today** (Search Console, the 14 days before each change against 3 to 16 Dec, brand left out):
  /templates/scratch-card 617 impressions at 23.0 → 576 at 22.6, clicks 1 → 3; "scratch card maker" now 8.9 (2
  clicks), "digital scratch card" 16.2 → 18.8, "digital scratch cards" 14.6 → 16.0: one phrase onto page one, the
  others flat. /es/blog/christmas-letter-to-mom 61 at 8.1 → 577 at 7.5, clicks 1 → 4: the season arrived and it holds
  about 8 ("carta de feliz navidad para mi mamá" 47 at 6.0), not yet the top five. /es/blog/questions-to-ask-your-crush
  46 at 11.8 → 50 at 18.8: down, "temas de conversación con mi crush" only at 38; the English page doubled (96 → 195)
  but at 36.6. /es/blog/questions-for-couples 21 → 121 impressions, but at 65.6: "preguntas para parejas" shows, at 72,
  not the top 30. /es/blog/truth-or-dare-questions-for-couples 51 at 28.4 → 90 at 26.7, first click; "verdad o reto en
  pareja" still at 73. /es/blog/cute-things-to-say-to-your-girlfriend 18 at 24.8 → 107 at 28.1; "cosas bonitas para
  decirle a tu novia" at 32. The Spanish retargets widened what the pages show for but moved none into the top 10;
  they need links from other Spanish posts more than more words.

## 2026-12-18: monthiversary-ideas retitled for what people type, with the spelling question answered
- **Page:** /blog/monthiversary-ideas (and /es)
- **Why:** First run of a Friday (no weekly jobs; ranks checked 17 Dec). No comparison post is 60 days old (the oldest
  was checked 16 Nov). The Valentine item waits (virtual-flowers-for-girlfriend 19 Dec, love-letter-for-girlfriend 21
  Dec), as does "push the pages that sit just off page one" (21 Dec). The next open item, monthiversary-ideas seen but
  not clicked, is the routine's best Search Console case: 28 days to 16 Dec, brand left out, 1,571 impressions at 10.3
  with 2 clicks; "monthiversary" 693 at 9.0, "month anniversary" 194 at 9.3, "monthaversary" 105 at 6.6, "monthly
  anniversary" 84 at 8.9, "monthiversary meaning" 48 at 7.0, and about 70 for spelling questions ("monthversary or
  monthsary", "monthiversary or monthsary"), all unclicked. US mobile page one for the four phrases (18 Dec) opens with
  an AI overview that defines the word, then forums, a dictionary, a calculator and social posts; People also ask: "Is
  it monthversary or monthiversary?", "What is a 3 month anniversary called?", "Are monthly anniversaries a thing?",
  "What do you say for a monthly anniversary?". The old title ("Monthiversary meaning, 12 date ideas and what to say")
  said only the meaning, which the overview already gives.
- **What changed:** English title "Monthiversary or month anniversary? Meaning and 12 ideas" and a description that
  promises the spelling, the 31st rule, 12 ideas and lines to send; a lead sentence and first h2 with "month
  anniversary", "monthly anniversary", "monthaversary" and "monthsary"; the off-intent "1 month rule" FAQ became "Is it
  monthiversary, monthversary or monthsary?" (Spanish: "¿Se dice cumplemes o mesiversario?"), FAQ 1 names the
  three-month case, and "Are monthly anniversaries a thing?" is answered. `updated` left at 27 Nov: not every h2 has
  its 40 to 60 word opening yet (backlog rule).
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/monthiversary-ideas-2026-12-18.json`): round 1 the
  searched words in the lead and first h2, and two FAQ wordings; round 2 an FAQ answer that said "No" to "are they a
  thing?". Blog tests, lint and type check pass; `npm run build` fails here on Turbopack fetching Google fonts (as on 7
  Dec), so the check used `next build --webpack`; `npm run test` had one timeout in ad-catalog.test.ts under load,
  which passes alone.
- **Cost:** $0.008 (four top 10s); balance $11.95
- **Check on:** 2027-01-05 whether "monthiversary" and "month anniversary" get clicks at about position 9 (0 of 693 and
  194). Search Console for /blog/monthiversary-ideas: the 14 days before against the latest 14. Next run: the Spanish
  side's next post (anniversary-letter-to-boyfriend, "carta de aniversario" 19 impressions at 9.5) or a post from
  "Posts with no outside source"; virtual-flowers-for-girlfriend from 19 Dec.

## 2026-12-17 (second run): a Christmas post for a daughter, measured and put first in the queue
- **Page:** the queue (`christmas-wishes-for-daughter`, top of `docs/blog/queue.json`)
- **Why:** No comparison post is 60 days old. The Valentine item waits (virtual-flowers-for-girlfriend 19 Dec,
  love-letter-for-girlfriend 21 Dec), and "push the pages that sit just off page one" has no free page at 11 to 20
  today (its next, "carta de san valentín para mi novia", waits for the 21 Dec link; "digital wedding gift" at 13 is a
  site page). The backlog's "A Christmas letter to a daughter, before 20 Dec" is the open item with a deadline: today
  is the last run that can hand it to the blog routine with a few days before the peak. Measured today: US "christmas
  wishes for daughter" 590 a month (5,400 in December, KD 0), "christmas message for daughter" 390 (4,400), "merry
  christmas daughter" 1,000 (12,100), while "christmas letter to (my) daughter" is 10 to 20 (140 to 210); Spanish
  "carta de navidad para mi hija" 260 in Mexico (2,900 in December) and 140 in Colombia (1,600), KD 0, "feliz navidad
  hija" 590 in Mexico (6,600). US page one is message and quote lists (People also ask: what to write in her card, the
  sweetest message, short ones for a child or granddaughter); Mexico's is card shops, Etsy and images, with "¿Qué
  palabras puedo dedicarle a mi hija en Navidad?". No post answers either; Search Console shows no such searches yet.
  Its twin, christmas-letter-to-mom, went from 12 to 3 in Spain for its phrase in a week, so a Spanish Christmas
  letter can still reach page one in time.
- **What changed:** A queue entry at the top: English keyword "christmas wishes for daughter" (the biggest of the
  three, with the other two answered in the post), Spanish "carta de navidad para mi hija", templates The Letter, The
  Nice List and Snow Globe, the angle and the numbers, and a link to and from christmas-letter-to-mom. The blog
  routine's 18:17 run takes it.
- **Panel:** no post's words changed, so no panel; the queue test, blog tests, lint, type check, `npm run test` and
  the build pass.
- **Cost:** $0.05 (four keyword overviews, two top 10s); balance $11.99
- **Check on:** 2026-12-23 whether the post is out and in the Spanish top 30 for "carta de navidad para mi hija"
  (Mexico); 2027-01-07 Search Console for /blog/christmas-wishes-for-daughter and /es. Next run: monthiversary-ideas,
  seen but not clicked (1,614 impressions at 10.5, 2 clicks; "monthiversary" 704 at 9.0, 28 days to 15 Dec).

## 2026-12-17: quality-time-love-language linked from three posts with the searched words
- **Page:** /blog/quality-time-love-language (links from /blog/words-of-affirmation, /blog/date-night-questions,
  /blog/anniversary-ideas-at-home)
- **Why:** First run of a Thursday: rank check (429 phrases; top 10 10, top 30 16, from 7 and 14 on 14 Dec; see
  seo-ranks.md) and AI answers (Ethos named in 1 of 10, now 7th for gifft.me alternatives; our gift-websites
  comparison no longer cited for "best sites to make a digital gift"; no new link prospects). No comparison post is
  60 days old. The Valentine item waits (virtual-flowers-for-girlfriend until 19 Dec, love-letter-for-girlfriend until
  21 Dec). On "push the pages that sit just off page one", happy-heavenly-birthday (17 in Spain) is already linked
  from six posts with the Spanish phrase and its page one is Pinterest and images, so this run took the next page at 11
  to 20 that few posts link: "tiempo de calidad en pareja" (70 a month, Spain, KD 0) at 19 today, linked before only
  from the-5-love-languages, acts-of-service and physical-touch. The English side has more to gain: "quality time love
  language" 3,600 a month (US, KD 9), 93 impressions at 28.9 in Search Console (28 days to 15 Dec, brand left out);
  "quality time love language examples" 390 at 22 in DataForSEO's database. The target's title, H1 and lead already
  say both phrases. Hosts are three posts on time together, none touched by this routine in the last 14 days.
- **What changed:** One or two sentences in the first third of each host, both languages, with "quality time love
  language" / "tiempo de calidad en pareja" as the link text: the quiz paragraph of words-of-affirmation, the
  phones-away rule in date-night-questions' night-in section, the phones-in-a-drawer step at the top of
  anniversary-ideas-at-home. At the panel's request date-night-questions also answers the People-also-ask "What are
  the 36 dating questions?" (in place of an FAQ that repeated its table), and anniversary-ideas-at-home answers "with
  family" and has two more swap-in ideas. `updated` left as it was: the h2 sections don't all have their 40 to 60 word
  openings yet (backlog rule), so those refreshes are for another day.
- **Panel:** 10/10/10 (`docs/blog/reviews/refresh/<slug>-2026-12-17.json` for each host). words-of-affirmation in round
  1. date-night-questions after 3 rounds (round 1: the 36-questions FAQ; round 2: the answer said questions-for-couples
  prints the 36, it links to them). anniversary-ideas-at-home after 4 rounds (round 1: a translated-sounding Spanish line and a link sentence split in two; round 2: the family People-also-ask and more swap-ins; round 3: the new swaps said what they replace). Blog tests, lint, type check, `npm run
  test` and the build pass.
- **Cost:** $2.67 (rank check $2.57 with two keyword overviews and ranked keywords; AI answers $0.06; two keyword
  overviews and three top 10s for the change $0.03); balance $12.14
- **Check on:** 2026-12-21 (rank check) for a baseline, and 2027-01-07 whether "tiempo de calidad en pareja" reaches the
  top 10 and "quality time love language" climbs from 28.9. Search Console for /blog/quality-time-love-language: the 14
  days before against the latest 14.
- **Earlier checks due:** deep-questions-to-ask-your-boyfriend and valentines-proposal-ideas (baselines for today) are
  both out of the mobile top 30 this morning, as is happy-birthday-niece (11 on 14 Dec); past tenth place the results
  are noisy today (see seo-ranks.md), so their dated checks (29 Dec to 5 Jan) will use Search Console.

## 2026-12-16 (second run): valentines-proposal-ideas linked from three new Valentine posts with the searched words
- **Page:** /blog/valentines-proposal-ideas (links from /blog/valentines-day-ideas-for-girlfriend,
  /blog/valentines-day-ideas-for-him, /blog/romantic-gestures-for-valentines-day)
- **Why:** Second run of a Wednesday (no weekly jobs; ranks checked 14 Dec, next on 17 Dec). No comparison post is 60
  days old. The Valentine item waits (love-letter-for-girlfriend until 21 Dec, virtual-flowers-for-girlfriend until 19
  Dec). On "push the pages that sit just off page one", how-to-make-a-digital-scrapbook is far off (Search Console, 28
  days to 14 Dec, brand left out: 66 impressions, its keyword at 53), so this run took the page from the 14 Dec check at
  11 to 20 with the most searches not yet pushed: "valentines day proposal ideas" (390 a month, US), 16 on 14 Dec and
  out of the top 30 on US mobile today, linked only from christmas-proposal-ideas and what-to-say-when-you-propose.
  Search Console has a handful of impressions so far (8 to 22 for proposal phrasings); its season is February. Today's
  page one is jewellers, event planners, Pinterest and Etsy; People also ask: top 5 proposal ideas, how many get engaged
  on Valentine's Day, do's and don'ts, a unique way to propose. Hosts are the three Valentine idea posts published 14
  Dec, none touched by this routine.
- **What changed:** One sentence after each post's first-section table (about a fifth of the post), both languages,
  with "Valentine's Day proposal ideas" / "ideas para pedir matrimonio en San Valentín" as the link text. The target's
  title, H1 and lead already say the phrase. No `updated` change (link sentences only).
- **Panel:** 10/10/10 (`docs/blog/reviews/refresh/<slug>-2026-12-16.json` for each host).
  romantic-gestures-for-valentines-day passed in round 1. valentines-day-ideas-for-girlfriend after 2 rounds (round 1:
  "with the words to say for each" promised more than the target's one what-to-say section). valentines-day-ideas-for-him
  after 3 rounds (round 1: "that weekend" pointed at nothing; round 2: a clumsy Spanish "con qué decir"). Blog tests,
  lint, type check, `npm run test` and the build pass.
- **Cost:** $0.006 (one top 30 with People also ask); balance $14.87
- **Check on:** 2026-12-17 (rank check) for a baseline, and 2027-01-05 whether "valentines day proposal ideas" is back in
  the top 30 and climbing. Search Console for /blog/valentines-proposal-ideas: the 14 days before against the latest 14.

## 2026-12-16: deep-questions-to-ask-your-boyfriend gets intimate questions and answers all four People-also-ask
- **Page:** /blog/deep-questions-to-ask-your-boyfriend (and the count in /blog/questions-to-ask-your-boyfriend)
- **Why:** First run of a Wednesday (no weekly jobs; ranks checked 14 Dec, next on 17 Dec). No comparison post is 60 days
  old. The Valentine item's last step (love-letter-for-girlfriend) waits until 21 Dec. Next on "push the pages that sit
  just off page one" was this post: Search Console (28 days to 14 Dec, brand left out) has "deep questions to ask your
  boyfriend" (4,400 a month, US) at 299 impressions, 12.7, 2 clicks, and about 670 impressions for the page across 125
  searches ("deep questions to ask boyfriend" 33 at 16.2, "...your bf" 30 at 16.4, "serious questions to ask your
  boyfriend" 12 at 38.7). 19 on US mobile today. It is already linked from six posts with the searched words, so another
  round of links would add little: this run gave the post what page one gives instead. Page one is lists of 76 to 299
  questions, the second result built on emotional intimacy; the AI overview groups inner world, past and fears, and the
  relationship. People also ask: the deepest question (answered), 21 juicy questions to ask a guy, deep intimate
  questions and 5 flirty questions (none answered).
- **What changed:** A section of eight intimate questions ("close, not sexual"), so 56 questions in the title, lead and
  description; "serious" in the level 5 heading; FAQs for intimate, 21 juicy and 5 flirty questions, linking the flirty
  and 21-questions posts, in place of the 7 7 7 rule and "make a man blush" FAQs (the blush idea is kept in the flirty
  answer). Both languages. questions-to-ask-your-boyfriend's link now says "56 more". `updated` 2026-12-16.
- **Panel:** 10/10/10 after 4 rounds (`docs/blog/reviews/refresh/deep-questions-to-ask-your-boyfriend-2026-12-16.json`);
  round 1 asked for the 5 flirty questions answer and three Spanish lines, round 2 for a Spanish line that repeated the
  main list, round 3 for the stale "48 more" in the main list. Blog tests, lint, type check, `npm run test` and the build
  pass.
- **Cost:** $0.006 (one top 30 with the AI overview and People also ask); balance $14.98
- **Check on:** 2026-12-17 (rank check) for a baseline, and 2026-12-30 whether "deep questions to ask your boyfriend"
  reaches the top 10. Search Console for /blog/deep-questions-to-ask-your-boyfriend: the 14 days before against the
  latest 14.

## 2026-12-15 (second run): happy-birthday-niece linked from three birthday posts with the searched words
- **Page:** /blog/happy-birthday-niece (links from /blog/happy-birthday-message, /blog/happy-birthday-sister,
  /blog/happy-birthday-daughter)
- **Why:** Second run of a Tuesday (no weekly jobs). No comparison post is 60 days old. The first open backlog item, the
  Valentine plan, has one step left, love-letter-for-girlfriend → valentines-letter-to-girlfriend, but that post was
  touched on 7 Dec, so it waits until 21 Dec. The next item is "push the pages that sit just off page one". The page
  nearest page one with the most searches is happy-birthday-niece: "happy birthday niece" gets 22,200 a month (US) and the
  post was 11 on US mobile on 14 Dec (12 on 10 Dec). Search Console (28 days to 13 Dec, brand left out) has the keyword
  at 8.6 and about 60 long niece searches (birthday wishes from an aunt or uncle, Spanish "frases de cumpleaños para mi
  sobrina" 11 at 9.1, "frases cortas de cumpleaños para una sobrina" 17 at 8.6). The post was linked only from
  golden-birthday. In today's top 30, page one is lists of 40 to 460 wishes (Pinterest, card and quote sites). People
  also ask: what to say to a niece on her birthday, a sweet message for a niece, a nice short birthday message.
- **What changed:** One sentence in the first third of each host post, both languages, with "happy birthday niece" /
  "feliz cumpleaños, sobrina" as the link text: the family section of happy-birthday-message, the end of
  happy-birthday-sister's first section ("If she has a daughter…") and happy-birthday-daughter's first section ("Writing
  as her aunt or uncle instead?"). The niece post's title, H1 and lead already say the phrase. No `updated` change
  (link sentences only).
- **Panel:** 10/10/10 (`docs/blog/reviews/refresh/<slug>-2026-12-15.json` for each host). happy-birthday-message and
  happy-birthday-sister passed in round 1. happy-birthday-daughter passed after 2 rounds: round 1 asked to say the niece
  wishes come with their own three steps (not "the same") and to move the sentence after the University of Chicago
  paragraph. Blog tests, lint, type check, `npm run test` and the build pass.
- **Cost:** $0.006 (one top 30 with People also ask); balance $15.01
- **Check on:** 2026-12-18 (the Thursday rank check) and 2026-12-29 whether "happy birthday niece" reaches the US top
  10. Search Console for /blog/happy-birthday-niece: the 14 days before against the latest 14.

## 2026-12-15: long-distance-christmas-gift-ideas links its Valentine twin and answers "too late to post"
- **Page:** /blog/long-distance-christmas-gift-ideas (for /blog/long-distance-valentines-day-ideas)
- **Why:** First run of a Tuesday (no weekly jobs; ranks checked 14 Dec). No comparison post is 60 days old yet. The first
  open backlog item is the owner's Valentine plan, part (3): next of the Christmas twins was
  long-distance-christmas-gift-ideas → long-distance-valentines-day-ideas, last touched by this routine on 24 Nov.
  "long distance christmas gifts" and "long distance christmas gift" 90 a month each (US, KD 0; 590 in December 2025),
  "christmas gifts for long distance boyfriend" 70 (390), "...girlfriend" 30 (260), the keyword itself 10 (90). Not in
  the US mobile top 30 for "long distance christmas gift ideas" or "long distance christmas gifts": page one is product
  lists (state ornaments, distance lamps), Reddit and Pinterest. The AI overview says to pick what ships fast or goes
  straight to their door, "since Christmas is less than two weeks away". People also ask: good Christmas gifts for a long
  distance relationship, for a long-distance friend, the 5 gift rule, the best gift for a long-distance couple. Search
  Console (28 days, brand left out): no impressions for this post; the Valentine twin 6 at 15.2 for "valentine's day
  long-distance date ideas". The post told readers to post by the end of November and had no answer for December.
- **What changed:** A paragraph after the first section links "long distance Valentine's Day ideas" at about a seventh of
  the post (both languages). The lead tells a mid-December reader what to do now; new section "Too late to post? What
  still arrives by the 25th"; every h2 opens with a 40 to 60 word answer; FAQ for a long-distance friend; the digital
  section links the three long-distance gift posts. Title "Long distance Christmas gifts: ideas that arrive on time".
  `updated` 2026-12-15.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/long-distance-christmas-gift-ideas-2026-12-15.json`);
  round 1 asked for the mid-December answer in the lead, the live demo line, links to the gift posts for readers who want
  something physical, two openings trimmed to 60 words and a Spanish subjunctive; round 2 for "Skip the post office" and
  "tu empresa de envíos". Blog tests, lint, type check, `npm run test` and the build pass.
- **Skipped:** reading USPS's international send-by dates through DataForSEO's page reader was refused this run, so
  the post keeps its posting advice general and adds no outside source.
- **Cost:** $0.04 (one keyword overview, two top 30s with People also ask, two top 30s); balance $15.12
- **Check on:** 2026-12-29 whether the post shows for "long distance christmas gifts" or "christmas gifts for long
  distance boyfriend" (the peak is now to 24 Dec); in February whether long-distance-valentines-day-ideas gains.

## 2026-12-14 (second run): last-minute-christmas-gift-for-girlfriend links its Valentine twin and answers the 5 gift rule
- **Page:** /blog/last-minute-christmas-gift-for-girlfriend (for /blog/last-minute-valentines-gifts)
- **Why:** Second run of a Monday (the rank check and link prospects ran this morning). No comparison post is 60 days old
  yet. The first open backlog item is the owner's Valentine plan, part (3): next of the Christmas twins was
  last-minute-christmas-gift-for-girlfriend → last-minute-valentines-gifts, last touched by this routine on 25 Nov. "last
  minute christmas gift for girlfriend" 70 a month (US, KD 3; 880 in December 2025), "...gifts for girlfriend" 70 (880),
  "last minute christmas gifts for her" 210 (KD 0; 2,400 in December), "last minute gifts for girlfriend" 140; "last
  minute valentines gifts for her" 1,300, "last minute valentines gifts" 590. Not in the US mobile top 30 for either
  Christmas phrase: page one is fast-shipping product lists titled "thoughtful" or "won't feel rushed", Reddit and Quora;
  no AI overview. People also ask: what girlfriends like for gifts, the 5 gift rule for couples and for Christmas, a good
  last minute gift. Search Console (28 days to 12 Dec, brand left out): no impressions for this post; the Valentine twin 3
  at 21 to 60. Four h2s had no 40-word opening.
- **What changed:** A paragraph after the time-left table links "last-minute Valentine's gifts" at about a tenth of the
  post (both languages). Every h2 opens with a 40 to 60 word answer. New: USPS's 2026 send-by dates (17 to 19 Dec,
  contiguous US), Chan and Mogilner's finding on experience gifts under the Christmas Eve plan (both sources read today),
  a "5 gift rule for couples" section and FAQs for the 5 gift rule and what girlfriends like. Title "Thoughtful last
  minute Christmas gifts for your girlfriend". `updated` 2026-12-14.
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/last-minute-christmas-gift-for-girlfriend-2026-12-14.json`);
  round 1 asked for four openers trimmed to 60 words, the research line kept to the recipient's side, "contiguous US"
  on the USPS dates, The Letter note's photos "come with" (not "need") Make it special, and the "what do girlfriends
  like" FAQ. Blog tests, lint, type check, `npm run test` and the build pass.
- **Cost:** $0.03 (one keyword overview, two top 30s with People also ask, two page reads); balance $15.18
- **Check on:** 2026-12-28 whether the post shows for "last minute christmas gifts for her" or "last minute christmas
  gift for girlfriend" (the peak is 20 to 24 Dec); in February whether last-minute-valentines-gifts gains.

## 2026-12-14: what-to-write-in-a-christmas-card links its Valentine twin and answers the card, funny, religious and sign-off searches
- **Page:** /blog/what-to-write-in-a-christmas-card (for /blog/what-to-write-in-a-valentines-card)
- **Why:** First run of a Monday: rank check (431 phrases; top 10 7, top 30 14, from 6 and 13 on 10 Dec; see
  seo-ranks.md) and link prospects (3 new, all advent-calendar or love-letter comparisons). No comparison post is
  60 days old yet. The first open backlog item is the owner's Valentine plan, part (3): next of the Christmas twins
  was what-to-write-in-a-christmas-card → what-to-write-in-a-valentines-card, never touched by this routine.
  "what to write in a christmas card" 12,100 a month (US, KD 9; 135,000 in December 2025), "christmas card
  messages" 18,100 (KD 11), "short christmas card messages" 4,400, "how to sign a christmas card" 1,300,
  "religious christmas card messages" 1,300, "funny christmas card messages" 880 (8,100 in December); "what to
  write in a valentines card" 3,600 (KD 0). Not in the US mobile top 30. Page one is lists of 20 to 200 lines;
  the AI overview gives greeting, wish, one personal detail, sign-off. People also ask: a good closing, a unique
  merry Christmas, a short sentence, a teacher's card, someone who is ill, signing instead of "Love", the back of
  the card. Search Console (28 days to 12 Dec, brand left out): the Spanish page about 50 impressions at 7 to 9
  for "qué escribir/poner en una carta de navidad"; the English 11 at 15.5 for "how to write a christmas cards".
  Most h2s opened with 10 to 40 words, two with a table or list.
- **What changed:** The four-parts section links "what to write in a Valentine's card" at about a tenth of the
  post (both languages). Every h2 opens with a 40 to 60 word answer. New: funny card messages, a religious
  paragraph with four lines, a line for someone ill, "instead of Love" sign-offs, what goes on the back, and FAQs
  for a good closing and a thoughtful message. Title "What to write in a Christmas card: messages for everyone";
  descriptions say short and funny. `updated` 2026-12-14.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/what-to-write-in-a-christmas-card-2026-12-14.json`);
  round 1 caught the link sentence saying the Valentine post used "the same four parts" (it doesn't) and asked for
  religious lines and the back of the card; round 2 for a repeated pair of UK dates. Posting dates rechecked today
  (USPS 17 Dec; Royal Mail 18 and 21 Dec). Blog tests, lint, type check, `npm run test` and the build pass.
- **Cost:** $2.96 (rank check $2.58 with volumes and ranked keywords, link prospects $0.34, this post's data
  $0.04); balance $15.57
- **Check on:** 2026-12-28 whether the post shows for "what to write in a christmas card" or "christmas card
  messages" (the peak is now to 24 Dec), and the Spanish for "dedicatorias de navidad"; in February whether
  what-to-write-in-a-valentines-card gains.

## 2026-12-13 (second run): christmas-letter-to-boyfriend links its Valentine twin and answers the People also ask questions
- **Page:** /blog/christmas-letter-to-boyfriend (for /blog/valentines-letter-to-boyfriend)
- **Why:** Second run of a Sunday (no weekly jobs; ranks checked 10 Dec). No comparison post is 60 days old yet. The first
  open backlog item is the owner's Valentine plan, part (3): next of the Christmas twins was christmas-letter-to-boyfriend →
  valentines-letter-to-boyfriend, last touched by this routine on 17 Nov. "christmas letter to boyfriend" and "...for
  boyfriend" 170 a month each (US, KD 0; 1,900 in December 2025), "christmas love letter" 1,000 (KD 5; 6,600 in December,
  but page one is mostly a 2019 TV film of that name), "christmas love letter to boyfriend" 40 (480); "valentines letter to
  boyfriend" 70 (720 in February 2026, 2,400 in February 2025). Not in the US mobile top 22 for "christmas letter to
  boyfriend" or "christmas love letter", nor in Spain for "carta de navidad para mi novio" (140 in December, KD 43). Page
  one is the Odyssey's single letter, The Knot's and Virgin Experience Days' 40-message lists, Pinterest, Reddit and Quora;
  no AI overview. People also ask: a cute Christmas message for a boyfriend, what to write to him for Christmas, what to
  write in a Christmas love letter, a good message for a partner. Search Console (28 days to 11 Dec, brand left out): 3
  impressions, all Spanish, at 6 to 14. Two h2s began with a list, the rest opened with 20 to 40 words.
- **What changed:** The first section links "Valentine's letter to your boyfriend" at about a tenth of the post (both
  languages). Every h2 opens with a 40 to 60 word answer. A third, cute card line; FAQs in the People also ask wording
  ("What can I write to my boyfriend for Christmas?", "What's a cute Christmas message I can send my boyfriend?") in place of
  two the sections already answer. Descriptions say cute and funny. `updated` 2026-12-13.
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/christmas-letter-to-boyfriend-2026-12-13.json`); round 1
  asked for the card FAQ's count ("three", not "two") and to drop a Spanish-only line about Reyes. Blog tests, lint, type
  check, `npm run test` and the build pass.
- **Cost:** $0.04 (two keyword overviews, three top 30s with People also ask); balance $18.56
- **Check on:** 2026-12-28 whether the post shows for "christmas letter to boyfriend" or "christmas love letter to
  boyfriend" (the peak is 20 to 25 Dec); in February whether valentines-letter-to-boyfriend gains.

## 2026-12-13: christmas-message-for-girlfriend links its Valentine twin and answers the card, sweet and flirty searches
- **Page:** /blog/christmas-message-for-girlfriend (for /blog/valentines-day-messages-for-her)
- **Why:** First run of a Sunday (no weekly jobs; ranks checked 10 Dec). No comparison post is 60 days old yet (the oldest
  was checked 16 Nov). The first open backlog item is the owner's Valentine plan, part (3): next of the Christmas twins was
  christmas-message-for-girlfriend → valentines-day-messages-for-her, last touched by this routine on 25 Nov. "christmas
  message for girlfriend" 70 a month (US, KD 0; 880 in December 2025), "christmas card message for girlfriend" 70 (720),
  "christmas wishes for girlfriend" 50 (590), "merry christmas message for girlfriend" 30 (320), "christmas paragraph for
  girlfriend" 20 (170); "valentines day messages for her" 480 (KD 6). Not in the US mobile top 30 for "christmas message for
  girlfriend" or "christmas wishes for girlfriend": page one is lists of 36 to 200 lines (wishgram, lovewishesquotes,
  messagevalley, shayarguru), most titled sweet or romantic. People also ask: short and sweet Christmas wishes, what to
  write in a Christmas card to your girlfriend, flirty Christmas quotes, how to wish merry Christmas to your love. Search
  Console (28 days to 11 Dec, brand left out): no impressions for this post; the Valentine twin 1 at 42. The old h2s
  opened with 10 to 30 words.
- **What changed:** The card section links "Valentine's Day messages for her" at about a fifth of the post (both
  languages). Every h2 opens with a 40 to 60 word answer. A sendable line in the lead; the card heading in the People
  also ask wording with five short one-liners; new sections "Sweet and romantic Christmas wishes for your girlfriend" and
  "A flirty Christmas Eve text for her"; FAQs for a short and sweet message and how to wish her merry Christmas.
  Titles and descriptions say sweet, flirty and funny. `updated` 2026-12-13.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/christmas-message-for-girlfriend-2026-12-13.json`); round 1
  asked for a batch of short lines and two openers that repeated their lists; round 2 for four lines too close to
  christmas-message-for-boyfriend and merry-christmas-wishes. Blog tests, lint, type check, `npm run test` and the build
  pass (the prerendered pages are now under `.next/server/app/eur/<locale>/blog/`).
- **Also found:** monthiversary-ideas is still seen but not clicked: 1,589 impressions at 10.2 with 2 clicks in 28 days
  ("monthiversary" 731 at 8.6, "month anniversary" 187 at 8.9, "monthaversary" 98 at 6.1, all unclicked). Its backlog item
  (seen but not clicked, open since 11 Dec) is waiting behind the Valentine item; birthday-letter-to-best-friend shows 451
  at 15.3 with none ("birthday letter for friend" 73 at 9.4).
- **Cost:** $0.03 (one keyword overview, three top 30s with People also ask); balance $18.69
- **Check on:** 2026-12-28 whether the post shows for "christmas message for girlfriend" or "christmas card message for
  girlfriend" (the peak is 20 to 25 Dec); in February whether valentines-day-messages-for-her gains.

## 2026-12-12 (second run): christmas-message-for-boyfriend links its Valentine twin and answers the sweet, flirty and short searches
- **Page:** /blog/christmas-message-for-boyfriend (for /blog/valentines-day-messages-for-him)
- **Why:** Second run of a Saturday (no weekly jobs; ranks checked 10 Dec). No comparison post is 60 days old yet. The first
  open backlog item is the owner's Valentine plan, part (3): next of the Christmas twins was christmas-message-for-boyfriend →
  valentines-day-messages-for-him, last touched by this routine on 24 Nov. "christmas message for boyfriend" and "...messages
  for boyfriend" 210 a month each (US, KD 0; 2,400 in December 2025), "christmas wishes for boyfriend" 170 (1,900),
  "christmas card message for boyfriend" 170 (1,600), "merry christmas message for boyfriend" 110 (1,300); "valentines day
  messages for him" 880. Not in the US mobile top 30 for "christmas message for boyfriend" or "christmas wishes for
  boyfriend": page one is lists of 30 to 100+ lines, most titled romantic or sweet. People also ask: what to write to a
  boyfriend for Christmas, flirty Christmas quotes, what to write on a card, a short and sweet message, the sweetest thing
  to say to your boyfriend, how to wish merry Christmas to your love. Search Console (28 days to 10 Dec, brand left out):
  no impressions for either post. No h2 opened with 40 words; the first began with a table.
- **What changed:** The card section links "Valentine's Day messages for him" at about a quarter of the post (both
  languages). Every h2 opens with a 40 to 60 word answer. A sendable line in the lead and in the table's card row; a new
  section "Sweet and romantic Christmas wishes for your boyfriend" with four lines; the Christmas Eve heading says "flirty";
  FAQs for a short and sweet message, how to wish him merry Christmas and a flirty text (the hiding-place FAQ went, as the
  section covers it and the test allows six). Descriptions say sweet, flirty and funny. `updated` 2026-12-12.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/christmas-message-for-boyfriend-2026-12-12.json`); round 1
  asked for the sweet section, two People-also-ask FAQs, a line in the lead and the table, and openers that didn't share
  one shape or copy the list; round 2 for one repeated idea. Blog tests, lint, type check, `npm run test` and the build pass.
- **Cost:** $0.03 (one keyword overview, two top 30s with People also ask); balance $18.76
- **Check on:** 2026-12-28 whether the post shows for "christmas message for boyfriend" or "christmas wishes for boyfriend"
  (the peak is 20 to 25 Dec); in February whether valentines-day-messages-for-him gains.

## 2026-12-12: merry-christmas-wishes links its Valentine twin and opens every section with the answer
- **Page:** /blog/merry-christmas-wishes (for /blog/valentines-day-wishes)
- **Why:** First run of a Saturday (no weekly jobs; ranks checked 10 Dec). No comparison post is 60 days old yet. The first
  open backlog item is the owner's Valentine plan, part (3): next of the Christmas twins was merry-christmas-wishes →
  valentines-day-wishes, untouched by this routine since it was published on 4 Dec. "merry christmas wishes" 90,500 a month
  (US, KD 0; 1,220,000 in December 2025), "christmas wishes" 22,200 (KD 10), "christmas greetings" 12,100, "short christmas
  wishes" 3,600; "valentines day wishes" 4,400 (49,500 in February). Not in the US mobile top 30 for either Christmas phrase:
  page one is lists of 90 to 190 lines, images and short videos, no AI overview references. People also ask: the best
  message for Christmas, how to wish merry Christmas to someone, a simple Christmas wish, simple words, short and sweet.
  Search Console (28 days, brand left out): a handful of impressions, mostly the Spanish version for "feliz navidad para
  todos" (8.5), "deseos de feliz navidad" (9), "felices navidades a todos" (10). Only two of its 14 h2s opened with 40
  words or more.
- **What changed:** The partner section links "Valentine's Day wishes follow the same one-detail rule" at about a quarter
  of the post (both languages). Every h2 opens with a 40 to 60 word answer. From the panel: a new section for one message
  to everyone (family chat, a card for a household), two plain ready-to-send lines, FAQs "What is the best message for
  Christmas?" and "How do you wish merry Christmas in simple words?". `updated` 2026-12-12.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/merry-christmas-wishes-2026-12-12.json`); round 1 asked for
  the two People-also-ask FAQs, plain lines and a group section, and for openers that didn't repeat the tip box or the
  list below; round 2 for four repeated phrases. Blog tests, lint, type check, `npm run test` and the build pass.
- **Cost:** $0.02 (one keyword overview, two top 30s with People also ask); balance $18.88
- **Check on:** 2026-12-28 whether the post enters the top 30 for "merry christmas wishes" or "christmas wishes" (the peak
  is 20 to 25 Dec) and the Spanish "feliz navidad para todos" moves from 8.5; in February whether valentines-day-wishes gains.

## 2026-12-11 (second run): christmas-proposal-ideas links its Valentine twin and answers how common Christmas proposals are
- **Page:** /blog/christmas-proposal-ideas (for /blog/valentines-proposal-ideas)
- **Why:** Second run of a Friday (no weekly jobs; ranks checked 10 Dec). No comparison post is 60 days old yet. The first
  open backlog item is the owner's Valentine plan, part (3): the Christmas twins link their Valentine twins, and no Christmas
  post linked one. This twin first: it is the Christmas post Search Console shows nearest page one, "christmas proposal
  ideas" 6 impressions at 16.3 and "...at home" 4 at 21.8 (28 days, brand left out), and valentines-proposal-ideas (9 Dec)
  already links back. "christmas proposal ideas" 390 a month (US, KD 0; 2,400 in December 2025), "christmas proposal" 480
  (2,900), "proposing on christmas" 110 (720), "christmas eve proposal ideas" 40 (320). Not in the US mobile top 30
  (wedissimo, The Knot, Pinterest, Reddit, hitched, onefabday: long idea lists); People also ask: is proposing on Christmas
  a good idea, do people get engaged at Christmas, how common are Christmas proposals, what days not to propose. The
  "at home" AI overview cites the ornament, stocking, advent calendar and a gift trail.
- **What changed:** The early tip ("Will a Christmas engagement take over Christmas?") links Valentine's Day proposal ideas
  as the date kept apart, both languages, at about a tenth of the post. 40 to 60 word openings under the four h2s that
  began with a list; the first h2 is now "Proposing on Christmas: Eve, Day or the week after?"; a Christmas Eve present and
  a gift trail in the at-home list; FAQs "How common are Christmas proposals?" (Facebook's data on 2.5 million users and The
  Knot's 2019 study, both linked) and "Are there days you shouldn't propose?". `updated` 2026-12-11.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/christmas-proposal-ideas-2026-12-11.json`); round 1 asked
  for an honest, Christmas-specific "how common" answer, the Eve and gift-trail ideas and the h2; round 2 for a line that
  clashed with the FAQ's hiding advice and a repeated phrase. Blog tests, lint, type check, `npm run test` and the build pass.
- **Cost:** $0.03 (two top 30s with People also ask, one keyword overview, four page reads); balance $18.94
- **Check on:** 2026-12-28 whether "christmas proposal ideas" moves up from 16.3 and "...at home" from 21.8 (this
  season's peak is the week before Christmas); in February whether valentines-proposal-ideas gains from the link.

## 2026-12-11: last-minute-valentines-gifts links the occasion and ecards pages in its first fifth
- **Page:** /blog/last-minute-valentines-gifts (for /occasions/valentines and /gifts/valentines-ecards)
- **Why:** First run of a Friday (no weekly jobs; ranks checked 10 Dec). No comparison post is 60 days old yet (the oldest
  was checked 16 Nov). The first open backlog item is the owner's Valentine plan, part (3), the links; the last Valentine
  post on its list was this one, which linked the ecards page at 19% but the occasion page only at 62%, as "Valentine's
  Day". Search Console (28 days, brand left out): /occasions/valentines at 10 to 19 for "virtual valentine's day gifts"
  (18 impressions at 18.6), "virtual valentines gifts" (11 at 14.5), "virtual valentine" (7 at 10.4); the post one
  impression ("late valentines gifts", 21). Its phrase "last minute valentines gifts" 590 a month (US, KD 0; 6,600 in
  February 2026), "...for her" 1,300 (14,800), "...for him" 1,000 (12,100); not in the US mobile top 30. Page one is
  product roundups (Amazon, same-day delivery, "70 gifts"), a products block and images, no AI overview; People also
  ask: a good last-minute gift, simple gifts, small gifts.
- **What changed:** The paragraph after the time-left table, both languages, now links "virtual valentine" and
  "valentine ecard" ("regalo de San Valentín digital", "tarjeta de San Valentín virtual") with the last-minute gifts page
  beside them ("eight you can send today"); the later occasion link went. From the panel: a same-day delivery sentence
  and a first FAQ, "What is a good last-minute Valentine's gift?". `updated` 2026-12-11.
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/last-minute-valentines-gifts-2026-12-11.json`); round 1
  asked for the FAQ, the same-day line and "eight you can send today" in place of "eight more". Blog tests, lint, type
  check, `npm run test` (339 files) and the build pass; both languages prerender with the new links and FAQ.
- **Cost:** $0.02 (one top 30 with People also ask, one keyword overview); balance $19.48
- **Check on:** 2027-01-01 whether /occasions/valentines moves up from 10 to 19 for the "virtual valentine" searches;
  in early February whether the post reaches the top 30 for "last minute valentines gifts" and its for-him/for-her forms.

## 2026-12-10 (second run): long-distance-valentines-day-ideas links the ecards and occasion pages in its first seventh
- **Page:** /blog/long-distance-valentines-day-ideas (for /gifts/valentines-ecards and /occasions/valentines)
- **Why:** Second run of a Thursday (the rank check and AI answers ran this morning). No comparison post is 60 days old
  yet. The first open backlog item is the owner's Valentine plan, part (3), the links; next on its list was this post,
  which linked the occasion page only at 77% with "Valentine's Day" as the text, and the ecards page not at all.
  "virtual valentine" 2,900 a month (US, KD 12; 33,100 in February 2026), "valentine ecards" 2,400 (KD 1; 22,200).
  Search Console (28 days to 8 Dec, brand left out): /occasions/valentines at 10 to 18 for "virtual valentine's day
  gifts" (17 impressions at 18.2), "virtual valentines gifts" (11 at 14.5), "virtual valentine" (7 at 10.4); nothing yet
  for the post (published 7 Dec). Its phrase "long distance valentines day ideas" 590 (4,400 in February, KD 0), not in
  the US mobile top 30; page one is Reddit, Quora, Facebook and idea lists (activitygift, thedecorforum, Elite Daily, E!
  Online) under an AI overview (a shared call date plus a surprise in the mail); People also ask: making a boyfriend feel
  special long distance, what couples do on 14 February.
- **What changed:** A paragraph after the time-zone section's opening answer, before the New York/Lisbon timetable, both
  languages: the message at their midnight can be a "valentine ecard" or a "virtual valentine" ("tarjeta de San Valentín
  virtual", "regalo de San Valentín digital"), with how-to-send-a-virtual-valentine beside them, at 14% of the post. The
  generic occasion link near the end went, so the product is still mentioned twice in the text. `updated` 2026-12-10.
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/long-distance-valentines-day-ideas-2026-12-10.json`);
  round 1 moved the paragraph before the timetable, dropped its repeat of the scheduling pitch and added the how-to link.
- **Cost:** $0.02 (one top 30 with the AI overview, one keyword overview); balance $19.53
- **Check on:** 2026-12-31 whether /occasions/valentines moves up from 10 to 18 for the "virtual valentine" searches;
  in early February whether the post reaches the top 30 for "long distance valentines day ideas".

## 2026-12-10: valentines-letter-to-boyfriend links the ecards and occasion pages in its first fifth
- **Page:** /blog/valentines-letter-to-boyfriend (for /gifts/valentines-ecards and /occasions/valentines)
- **Why:** First run of a Thursday: rank check (6 of 402 phrases in the top 10, 13 in the top 30, up from 3 and 7 on 7
  Dec; `seo-ranks.md`) and AI answers (`ai-answers.md`). No comparison post is 60 days old yet. The first open backlog
  item is the owner's Valentine plan, part (3), the links; next on its list was this post, which linked the occasion
  page only at 78% and the ecards page not at all. "virtual valentine" 2,900 a month (US, KD 12; 33,100 in February
  2026), "valentine ecards" 2,400 (KD 1; 22,200). Search Console (28 days to 8 Dec, brand left out): /occasions/valentines
  at 10 to 18 for "virtual valentine's day gifts" (17 impressions at 18.2), "virtual valentines gifts" (11 at 14.5),
  "virtual valentine" (7 at 10.4). The post's own phrases: "valentine letter for boyfriend" and "valentines day letter
  to boyfriend" 390 each (3,600 in February, KD 0); not in the US mobile top 30 yet. Page one is templates, sample
  letters and a Reddit thread, no AI overview; People also ask: what to write, a romantic love letter, making a guy feel
  special (all answered in the FAQ).
- **What changed:** One sentence after the letters study, both languages, linking "valentine ecard" and "virtual
  valentine" ("tarjeta de San Valentín virtual", "regalo de San Valentín digital") at 21 to 22% of the post. Every h2
  already opened with a 53 to 62 word answer. `updated` 2026-12-10.
- **Panel:** 10/10/10 after 1 round (`docs/blog/reviews/refresh/valentines-letter-to-boyfriend-2026-12-10.json`); polish
  left in the record. Blog tests, lint, type check, `npm run test` (339 files) and the build pass; both languages
  prerender with the new links, in the sitemap and llms.txt.
- **Cost:** $2.48 (rank check $2.41 with volumes, AI answers $0.06, this change $0.01); balance $19.68
- **Check on:** 2026-12-31 whether /occasions/valentines moves up from 10 to 18 for the "virtual valentine" searches;
  in early February whether the post reaches the top 30 for "valentine letter for boyfriend".

## 2026-12-09 (second run): galentines-day answers where it came from and what it was for, and links the Valentine pages
- **Page:** /blog/galentines-day (for /occasions/valentines and /gifts/valentines-ecards)
- **Why:** Second run of a Wednesday (no weekly jobs; ranks checked 7 Dec). No comparison post is 60 days old yet. The first
  open backlog item is the owner's Valentine plan; part (3) named galentines-day next, with its origin answer. "galentines
  day" 40,500 a month (US, KD 7; 368,000 in February 2026), "galentines day ideas" 8,100 (KD 0), "when is galentines day"
  2,900, "what is galentines day" and "galentines day meaning" 1,300 each. Not in the US mobile top 30. Search Console (28
  days, brand left out): about 155 impressions for the page, nearly all long AI-written questions on the origin and
  "original intended purpose" at 9 to 30 ("...original intended purpose... when it was first created?" 23 at 25.5;
  "...original core purpose..." 12 at 15.1; "...origin and core purpose?" 10 at 13.4), no clicks. Page one is history pages
  and idea lists under an AI overview (Parks and Recreation, Schur, 11 Feb 2010, "ladies celebrating ladies"); People also
  ask: when to celebrate, is Feb 13 Galentine's, the guy version, the colour, is Feb 14 pagan.
- **What changed:** A section "Where Galentine's Day came from, and what it was for" opening with a 56-word answer, then
  Merriam-Webster and Dictionary.com (read today) and how it became real (some celebrations swap small gifts over waffles;
  Target's Galentine's section, January 2017). Every h2 opens with a 40 to 60 word answer. The 2027 date section links
  "virtual valentine" and "valentine ecards" ("regalo de San Valentín digital", "tarjetas de San Valentín virtuales") at
  about a fifth of the post; the FAQ answers the guy version. Both languages, `updated` 2026-12-09.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/galentines-day-2026-12-09.json`); round 1 kept
  Dictionary.com's "some", fixed a Spanish template name and two intros that echoed their lists; round 2 one more echoed
  phrase. Blog tests, lint, type check, `npm run test` (339 files) and the build pass; both languages prerender with the
  new section and links, in the sitemap and llms.txt.
- **Cost:** $0.03 (one keyword overview, three top 10s, one top 30, page reads); balance $22.23
- **Check on:** 2026-12-30 whether the origin questions move from 9 to 30 toward page one and draw a click, and whether
  "galentines day" reaches the top 30 (US); again in mid-February.

## 2026-12-09: valentines-day-quotes and valentines-day-wishes link the ecards and occasion pages in their first third
- **Pages:** /blog/valentines-day-quotes, /blog/valentines-day-wishes (for /gifts/valentines-ecards and /occasions/valentines)
- **Why:** First run of a Wednesday (no weekly jobs; ranks checked 7 Dec). No comparison post is 60 days old yet. The first
  open backlog item is the owner's Valentine plan, part (3), the links; of the posts still to do these two have the
  biggest searches: "valentines day quotes" 22,200 a month (US, KD 3; 201,000 in February 2026), "valentines day wishes"
  4,400 (KD 9; 49,500). Neither is in the US mobile top 30 yet. Search Console (28 days, brand left out):
  /occasions/valentines at 10 to 18 for "virtual valentine's day gifts" (15 impressions at 17.9), "virtual valentines
  gifts" (10 at 15.2), "virtual valentine" (7 at 10.4). Page one for both phrases is unsourced lists of 20 to 337 lines;
  People also ask: short love quotes, a cute Valentine's message, how to wish a husband.
- **What changed:** Quotes: one sentence after the Austen example, both languages, linking "valentine ecard" and "virtual
  valentine" ("tarjeta de San Valentín virtual", "regalo digital de San Valentín"), and two sourced short quotes (Burns,
  Byron) in the table. Wishes: a paragraph after the length table with the same two links, and a link to the quotes post
  (People also ask "What's a cute Valentine's Day quote?"). `updated` 2026-12-09 on both.
- **Panel:** 10/10/10 after 2 rounds on both (`docs/blog/reviews/refresh/<slug>-2026-12-09.json`); round 1 asked for a
  plainer ending and more short quotes on the quotes post, a Spanish calque and the quotes link on the wishes post.
  Pointing "virtual valentine" at the how-to post instead was rejected: the backlog asks for the occasion page. Blog
  tests, lint, type check, `npm run test` (333 files) and the build pass; all four pages prerender with the new links, in
  the sitemap and llms.txt.
- **Cost:** $0.03 (one keyword overview, two top 30s); balance $22.46
- **Check on:** 2026-12-30 whether /occasions/valentines moves up from 10 to 18 for the "virtual valentine" searches and
  /gifts/valentines-ecards shows for "valentine ecards"; again in early February for the quotes and wishes phrases.

## 2026-12-08 (second run): three Valentine posts link the ecards and occasion pages in their first third
- **Pages:** /blog/what-to-write-in-a-valentines-card, /blog/valentines-day-messages-for-him,
  /blog/valentines-day-messages-for-her (for /gifts/valentines-ecards and /occasions/valentines)
- **Why:** Second run of a Tuesday (no weekly jobs). No comparison post is 60 days old yet. The first open backlog item
  is the owner's Valentine plan; part (2) waits until 19 Dec (virtual-flowers-for-girlfriend), so part (3), the links.
  "virtual valentine" 2,900 a month (US, KD 12; 33,100 in February 2026), "valentine ecards" 2,400 (KD 1; 22,200 to
  40,500 in recent Februaries). Search Console (28 days, brand left out): /occasions/valentines at 10 to 18 for
  "virtual valentine's day gifts" (14 impressions at 18.4), "virtual valentines gifts" (9 at 15.2), "virtual
  valentine" (7 at 10.4); /es/gifts/valentines-ecards at 29 to 42 for "tarjetas virtuales san valentin". Of nine
  Valentine posts only one linked both pages early; seven linked the occasion page only near the end and the ecards
  page not at all. The three posts chosen have the biggest February searches ("what to write in a valentine's card"
  3,600, 40,500 in Feb 2026; "valentines day messages for him" 880, 9,900; "for her" 390, 4,400).
- **What changed:** One sentence in each post's first section, both languages, linking "valentine ecard" and "virtual
  valentine" ("tarjeta de San Valentín virtual", "regalo de San Valentín digital"): the design is made, the words are
  yours. The "for her" post also gets an FAQ for page one's People-also-ask "How do I make her feel loved through
  text?". `updated` 2026-12-08 on all three.
- **Panel:** 10/10/10: the card post after 1 round, "for him" after 2 (round 1: "So does a valentine ecard" was a non
  sequitur after the Howland verse book, and a Spanish fragment), "for her" after 3 (round 1: the People-also-ask FAQ;
  round 2: a Spanish calque in it). Records in `docs/blog/reviews/refresh/<slug>-2026-12-08.json`. Blog tests, lint, type
  check and `npm run test` (333 files) pass; `next build --webpack` prerenders all six pages with the new links, in the
  sitemap and llms.txt.
- **Cost:** $0.02 (five top 10s, one keyword overview); balance $22.51
- **Check on:** 2026-12-29 whether /occasions/valentines moves from 10 to 18 for the "virtual valentine" searches and
  /gifts/valentines-ecards shows for "valentine ecards" in Search Console; again in early February.

## 2026-12-08: how-to-write-a-love-letter gets a Valentine's Day letter, "seven parts" and an AI FAQ
- **Page:** /blog/how-to-write-a-love-letter
- **Why:** First run of a Tuesday (no weekly jobs; ranks checked 7 Dec). No comparison post is 60 days old yet (the
  oldest were checked 16 Nov). The first open backlog item is the owner's Valentine plan; part (2) named this post next.
  "how to write a love letter" 4,400 a month (US, KD 0; 9,900 in February 2026, 18,100 in February 2023), "how to end a
  love letter" 1,900, "how to start a love letter" 1,600, "love letter format" 720 (1,600 in February); Spain "cómo
  escribir una carta de amor" 140 (KD 7), "carta de san valentín" 720 (8,100 in February). Not in the US mobile top 30;
  Search Console (28 days, brand left out) shows no impressions for the page. Page one is tip lists and "makes them cry"
  examples under an AI overview (a specific memory, a warm greeting, say why you're writing); People also ask: how to
  start a heartfelt letter, is "yours truly" flirty, can AI write me a love letter, a good opening line; in Spain "¿cuáles
  son las 7 partes de la carta?".
- **What changed:** A section "How to write a love letter for Valentine's Day" with a 110-word letter (one memory from the
  past year, name the day once) and where it goes: a card, apart on the 14th, the boyfriend and girlfriend Valentine
  letters, quotes; the closing paragraph's Valentine links moved into it. The format says "seven parts"; an FAQ "Can AI
  write me a love letter?" replaces the Beethoven one (cap of six). Old counts corrected (four full letters, six
  samples). Both languages, `updated` 2026-12-08.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/how-to-write-a-love-letter-2026-12-08.json`); round 1
  caught two stale counts from older lines and a claim that the girlfriend post "ends with" its Valentine letter, and
  advice that contradicted the sample; round 2 the sample's word count. Blog tests, lint, type check and `npm run test`
  (333 files) pass; `next build --webpack` prerenders both languages with the new section, in the sitemap and llms.txt.
- **Cost:** $0.07 (four top 30s, two keyword overviews); balance $22.63
- **Check on:** 2026-12-29 whether "how to write a love letter" or "love letter format" reach the top 30 (US) and the page
  shows in Search Console at all; again after 14 Feb for the Valentine searches.

## 2026-12-07 (second run): love-letter-for-girlfriend gets a Valentine's Day letter and answer-first sections
- **Page:** /blog/love-letter-for-girlfriend
- **Why:** Second run of a Monday (the weekly jobs ran this morning). No comparison post is 60 days old yet. The first
  open backlog item is the owner's Valentine plan; part (2) named this post next. "love letter for girlfriend" 2,400 a
  month (US, KD 2; 2,900 in February 2026, 6,600 in February 2023), "love letters for her" 2,900 (KD 0), "valentine
  letter for girlfriend" 210 a month but 1,900 in February, "short love letter for girlfriend" 390. Not in the US
  mobile top 20; in Spain the Spanish page is 4th for "carta de amor para mi novia". Search Console (28 days to 5 Dec,
  brand left out): 34 impressions, all Spanish ("cartas de amor para tu novia" 6 at 19.2), no clicks. Page one is lists
  of 25 to 167 letters and an AI overview of list-post images and an r/MadeMeCry thread; People also ask: the sweetest
  love letter, can AI write me a love letter, how to make my girlfriend feel special with words, what text will make
  her cry, 100 reasons I love you.
- **What changed:** A fourth full letter for Valentine's Day (noticed / remembered / keeping labelled, under 150 words,
  what to do on a card or apart, linking what-to-write-in-a-valentines-card, long-distance-valentines-day-ideas and
  `/occasions/valentines`); a 40 to 60 word answer first under every h2; a line and an FAQ on "Can AI write me a love
  letter?"; FAQs reworded to "sweetest love letter" and "feel special with words"; "4 real letters" and "love letters
  for her" in title and description; "choose when it opens" where it said "the minute". Both languages, `updated`
  2026-12-07.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/love-letter-for-girlfriend-2026-12-07.json`); round
  1 rewrote openings that all repeated their heading, swapped a British "torch" for a camping lantern and a Valentine's
  card FAQ for the AI question; round 2 one Spanish line and a generic sentence. Round 2's search review ran without its
  data file, so round 3 reran it with the data. Blog tests, lint and type check pass; `next build --webpack` prerenders
  both languages with the new titles, in the sitemap and llms.txt. `npm run test`: the 3 snapshot failures in
  group-unchanged-paths.test.ts seen this morning (editor code, not the blog); two timeouts in ad-catalog and
  template-film-starts passed on rerun.
- **Cost:** $0.03 (four top 10s, one keyword overview); balance $23.29
- **Check on:** 2026-12-28 whether "love letter for girlfriend" or "love letters for her" reach the top 30 (US) and the
  Spanish page holds 4 for "carta de amor para mi novia"; again after 14 Feb for the Valentine searches.

## 2026-12-07: birthday-letter-to-best-friend aimed at "birthday letter for friend"; a fill-in letter and a card-length one for any friend
- **Page:** /blog/birthday-letter-to-best-friend
- **Why:** First run of a Monday: rank check and link prospects ran first. The second backlog item ("push the pages that
  sit just off page one") named this post next, and it comes before a refresh while a page sits at 11 to 20. Search
  Console (28 days to 5 Dec, brand left out): the page 331 impressions at 15.9, no clicks; "birthday letter for friend"
  58 at 9.5, "birthday letter for best friend" 35 at 14.0, "short birthday letter for friend" 4 at 1.0. DataForSEO (US):
  880 a month each for "birthday letter for friend / for best friend / to best friend / to friend", KD 0 to 2,
  informational; "birthday paragraph for best friend" 480. Not in the US mobile top 30 today. Page one for both phrases
  opens with an AI overview that is a fill-in-the-blanks letter, then lists of 50 to 80 letters, a video, an r/teenagers
  thread; People also ask: what to write in a letter to your friend for their birthday, the best heart-touching message,
  how Gen Z wishes a birthday, 10 best wishes. Only two posts could link it in their first third, and both already do, so
  this run did the item's other half: the title and lead said "to your best friend", the searchers type "for (a) friend".
- **What changed:** Title "Birthday letter for your best friend: 6 examples and tips", description and lead add "any
  friend you're close to"; every h2 opens with a short answer; a sixth, card-length letter for a friend who isn't your
  closest and a fill-in-the-blanks letter; FAQ "What should I write in a birthday letter for a friend?". Spanish to
  match ("6 ejemplos"). `updated` 2026-12-07.
- **Panel:** 10/10/10 after 4 rounds (`docs/blog/reviews/refresh/birthday-letter-to-best-friend-2026-12-07.json`); round
  1 cut openers that repeated the lists under them and asked for the fill-in letter, rounds 2 and 3 small wording
  ("parentheses", "fits a card" contradicted the card rule). Blog tests, lint and type check pass; `npm run build` fails
  here on Turbopack fetching Google fonts (also without this change), `next build --webpack` passes and prerenders both
  languages with the new titles, in the sitemap and llms.txt. `npm run test`: 3 snapshot failures in
  group-unchanged-paths.test.ts, the same on origin/main without this change (editor code, not the blog).
- **Weekly jobs:** rank check of 384 phrases ($2.30; `docs/blog/seo-ranks.md`): top 10 3, top 30 7 (3 Dec: 3 and 15).
  New on page one: "preguntas picantes para mi novio" at 2 (720 a month), "crear ramo de flores online" at 9; "what to
  get a girlfriend who has everything" new at 14. Link prospects: 14 makers, followed links first seen since 23 Nov with
  spam under 30: 22 pages, none worth asking (automatic profiles, directories, a Luxembourgish translation, two advent
  calendar guides for a product Ethos doesn't make); nothing added to `link-prospects.md`.
- **Checks due today:** surprise-trip-reveal-ideas (19 Nov), Search Console, 5 to 18 Nov against 22 Nov to 5 Dec, brand
  left out: English 5 impressions at 8.4 → none listed; Spanish none → 10 at 25.4; "surprise holiday reveal" 2 at 3.0 and
  "surprise trip reveal" 2 at 10.5 before, neither shown since. Too few searches to judge, and the travel-gift season is
  past: it didn't move. Next: leave it until a reveal-season item (Christmas Day reveals) in the backlog asks for it.
- **Cost:** $2.69 today (rank check $2.30, link prospects $0.34, this change $0.02, the rest keyword volumes); balance $23.62
- **Check on:** 2026-12-24 whether "birthday letter for friend" (9.5) and "birthday letter for best friend" (14.0) reach
  the top 10 in Search Console and the page gets its first clicks.

## 2026-12-06: love-letter-for-boyfriend gets a Valentine's Day letter and answer-first sections
- **Page:** /blog/love-letter-for-boyfriend
- **Why:** Second run of a Sunday (no weekly job; ranks from 3 Dec). The first open backlog item is the owner's
  Valentine plan of today; its part (1) is already in the queues (commit 8f1896a), so this run starts part (2), the
  refresh of the pages a Valentine searcher lands on. valentines-day-quotes and galentines-day were published today, so
  the first evergreen one: "love letter for boyfriend" 2,400 a month (US, KD 5), 3,600 in February 2026 and 5,400 to
  8,100 in the Februaries before; "valentine letter for boyfriend" 390 a month but 3,600 in February (KD 0); "love
  letters for him" 3,600 (KD 3). Not in the US mobile top 30 for any of the three; Search Console (28 days to 4 Dec,
  brand left out) shows 1 impression. Page one is lists of 20 to 80 letters, a forum thread and an AI overview; for the
  Valentine phrase a "6 templates" page, an r/teenagers thread and a card-messages list. People also ask: what to write
  in a Valentine's card for your boyfriend, the best love letter, what words melt a man's heart, how to romance him by
  text, 100 reasons I love him.
- **What changed:** A fourth full letter, for Valentine's Day (labelled in the four parts, under 150 words, with what to
  do on a card or apart, linking valentines-day-quotes and `/occasions/valentines`); a 40 to 60 word answer first under
  every h2; FAQs for the Valentine's card and "words that melt a man's heart" (replacing one that repeated the first);
  lines for texting him and for "100 reasons"; "4 full letters" in title and description; "at the time you choose"
  where it said "the minute" (the scheduler offers quarter hours). Both languages, `updated` 2026-12-06. No outside
  source: the British Library and Wikipedia pages on the oldest valentine can't be reached from the cloud, so the
  post waits under "Posts with no outside source".
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/love-letter-for-boyfriend-2026-12-06.json`); round 1
  fixed the scheduling claim, three People also ask gaps and a Spanish «cita» that read as "a date", round 2 a repeated
  sentence. Tests, lint, type check and build pass.
- **Cost:** $0.03 (one keyword overview, three SERPs); balance $29.01
- **Check on:** 2026-12-27 whether "love letter for boyfriend" or "valentine letter for boyfriend" enters the top 30
  (rank checks of 10, 14 and 24 Dec), and in January whether Search Console shows it climbing before the February peak.
  Next on the Valentine item: love-letter-for-girlfriend (2,400, KD 2; 2,900 in February), then how-to-write-a-love-letter.

## 2026-12-06: sentimental-gifts-for-girlfriend linked from three posts with the searched words
- **Page:** /blog/sentimental-gifts-for-girlfriend (and /blog/sentimental-gifts-for-boyfriend beside it once), from
  /blog/birthday-message-for-girlfriend, /blog/how-to-surprise-your-girlfriend and /blog/gift-giving-love-language
  (both languages)
- **Why:** First run of a Sunday (no weekly job; ranks from 3 Dec). The first open backlog item ("push the pages that
  sit just off page one") takes the page nearest page one with real searches. Search Console (28 days to 4 Dec, brand
  left out): "sentimental gifts for girlfriend" 124 impressions at 11.1, no clicks, "sentimental gift for girlfriend"
  27 at 9.2; the page 182 at 11.5. DataForSEO (US): 880 a month each, KD 2, commercial; Spain's "regalos sentimentales
  para mi novia" 10. Not in the US mobile top 30 today; page one is gift shops and Pinterest (makeonegifts, lovebynotes,
  kindnotes, xtool, sharperimage, Town & Country) with an AI overview; People also ask: the 7 gift rule, the girlfriend
  who has everything, 18 symbolic gifts, the four gift rule. The post was linked from four posts; its title, H1 and lead
  already say the phrase. The next candidate, birthday-letter-to-best-friend ("birthday letter for friend" 880, KD 2, 51
  at 9.6), went to the backlog.
- **What changed:** birthday-message-for-girlfriend's "ideas beyond the message" adds "[sentimental gifts for your
  girlfriend] she'll keep"; how-to-surprise-your-girlfriend's note-of-things-she-mentions paragraph ends with one sentence
  linking it; gift-giving-love-language gets a line after "Planned ahead" linking the girlfriend and boyfriend posts
  (1,900 a month, KD 0). Spanish with "regalos sentimentales para tu novia / novio". All three `updated` 2026-12-06.
- **Panel:** 10/10/10 after 2 rounds for all three (`docs/blog/reviews/refresh/<slug>-2026-12-06.json`); round 1 fixed the
  Spanish ("ideas como estas", "más ideas así, con frases") and an overstatement ("each with a line to write" did not hold
  for the boyfriend post). Tests, lint, type check and build pass (one ad-catalog test timed out under load and passed
  on rerun); the built pages carry the links in both languages.
- **Checks due today:** what-to-write-in-boyfriends-birthday-card (19 Nov), Search Console page totals, 5 to 18 Nov
  against 21 Nov to 4 Dec: English 25 impressions at 8.3 → 53 at 8.7, Spanish 10 at 6.0 → 26 at 5.2, no clicks in either;
  every query too rare for Google to list, so none of the target phrases show by name. Reach doubled at the same place,
  still unclicked: half worked. Next: the title in the results is the lever (seen but not clicked once it passes 100
  impressions), and the post needs links from the birthday posts with "what to write in a birthday card for boyfriend".
- **Cost:** $0.03 (two keyword overviews, one SERP); balance $29.14
- **Check on:** 2026-12-20 whether "sentimental gifts for girlfriend" moves from 11 into the top 10 (Search Console, and the
  rank checks of 7 and 10 Dec)

## 2026-12-05: deep-questions-to-ask-your-boyfriend linked from two question posts with the searched words
- **Page:** /blog/deep-questions-to-ask-your-boyfriend (and /blog/deep-questions-to-ask-your-girlfriend beside it), from
  /blog/questions-to-ask-your-partner and /blog/21-questions-for-couples (both languages)
- **Why:** Second run of a Saturday (no weekly job; ranks from 3 Dec). The first open backlog item ("push the pages that
  sit just off page one") named `/digital-cards` next, but the post test doesn't know that path, so no post can link
  it: tried in three card posts ("digital card" 6,600 US, KD 43; "tarjeta digital" 1,600 Spain, KD 12), reverted, and
  written under "For a person". `/gifts/last-minute` has 10 impressions in Search Console (28 days to 3 Dec, brand left
  out). The post at 11 to 20 with the most searches is deep-questions-to-ask-your-boyfriend: 4,400 a month (US), "deep
  questions to ask your boyfriend" 208 impressions at 15.3 with 1 click, 403 for the page (variants at 9 to 18). Its
  title, H1 and lead already say the phrase. Page one is listicles (82, 85, 50 questions), a hypothetical-questions page,
  a page titled as a question, and an AI overview.
- **What changed:** One sentence in the deep section of each post linking "deep questions to ask your boyfriend" and
  "deep questions to ask your girlfriend" / "preguntas profundas para tu novio" and "…novia", with what they hold (five
  levels, light to brave); 21-questions-for-couples also says the game needs neither template (the panel's fix). Both
  `updated` 2026-12-05.
- **Panel:** 10/10/10 after 2 rounds for both posts (`docs/blog/reviews/refresh/questions-to-ask-your-partner-2026-12-05.json`,
  `docs/blog/reviews/refresh/21-questions-for-couples-2026-12-05.json`); round 1 fixed the new Spanish (tú throughout,
  "hecho todas"). Tests, lint, type check and build pass.
- **Cost:** $0.04 (two keyword overviews, six SERPs); balance $29.20
- **Check on:** 2026-12-19 whether "deep questions to ask your boyfriend" moves from 15 into the top 10 (Search Console,
  and the rank checks of 7 and 10 Dec)

## 2026-12-05: /templates/bouquet linked from three posts with the searched words ("digital bouquet", "ramo de flores virtual")
- **Page:** /templates/bouquet, from /blog/virtual-flowers-for-girlfriend, /blog/long-distance-gifts-for-girlfriend and
  /blog/digital-gift-websites-compared (both languages)
- **Why:** First run of a Saturday (no weekly job; ranks from 3 Dec). The first open backlog item ("push the pages that
  sit just off page one") named /gifts/last-minute next, but Search Console (28 days to 3 Dec, brand left out) gives
  /es/gifts/last-minute only 9 impressions ("regalo virtual" 2 at 17.5), while the bouquet template is the page nearest
  page one with real searches: /es/templates/bouquet 275 impressions, 15 clicks ("ramo de flores virtual" 79 at 10.2,
  "flores virtual" 32 at 5.9, "flores digitales" 26 at 7.4, "crear ramo de flores online" 19 at 6.9) and
  /templates/bouquet "digital bouquet" 34 at 10.6 (880 a month in the US, KD 0, 3,600 in February). Rank check 3 Dec:
  "ramo de flores virtual" Spain 17. Only digital-bouquet-makers-compared linked it in its text; the rest only through
  template cards.
- **What changed:** virtual-flowers-for-girlfriend's lead ("You build the [digital bouquet] online" / "Montas el [ramo
  de flores virtual]") and long-distance-gifts-for-girlfriend's flowers item ("A [digital bouquet] can't wilt…" / "Un
  [ramo de flores virtual] no se marchita…"), both `updated` 2026-12-05; digital-gift-websites-compared's Ethos row links
  its existing words ("bouquet built stem by stem" / "ramo que se monta flor a flor"), links only. The template page's
  own title already says the phrase (checked 4 Dec under the same item): nothing for a person.
- **Panel:** 10/10/10 after 1 round for both changed posts
  (`docs/blog/reviews/refresh/virtual-flowers-for-girlfriend-2026-12-05.json`,
  `docs/blog/reviews/refresh/long-distance-gifts-for-girlfriend-2026-12-05.json`). Tests, lint, type check and build
  pass; the built pages carry the links in both languages.
- **Checks due today:** Search Console, the 14 days before each 18 Nov change against 20 Nov to 3 Dec:
  - scratch-card-ideas: 8 impressions at 12.9 → 34 at 12.1, no clicks; "scratch card ideas" 17 at 10.6, and the new
    DIY phrases now show ("diy scratch card" 3 at 7.3, "how to make a scratch card" 4 at 18.3). Worked in reach; the rank
    check has "scratch card ideas" US at 16 (3 Dec). Next: it now links /templates/scratch-card, so watch both together.
  - how-to-make-a-digital-scrapbook: 6 impressions at 38.7 → 4 at 23.0. Better placed, still almost unseen: not worked.
    It needs links from other posts with "digital scrapbook" as the words; a candidate for the backlog's first item.
- **Cost:** $0.01 (four SERPs for the panel); balance $29.34
- **Check on:** 2026-12-19 whether /templates/bouquet moves into the top 10 for "digital bouquet" and "ramo de flores
  virtual" (Search Console, and the rank checks of 7 and 10 Dec)

## 2026-12-04: /templates/scratch-card linked from three posts with the searched words ("digital scratch card", "rasca y gana digital")
- **Page:** /templates/scratch-card, from /blog/scratch-card-ideas, /blog/what-to-say-when-you-propose and
  /blog/pregnancy-announcement-to-husband (both languages)
- **Why:** Second run of a Friday (no weekly job; ranks from 3 Dec). The first open backlog item, the owner's of today
  ("push the pages that sit just off page one"), says to pick the page nearest page one with the most searches and link
  it from our posts with the searched words. Search Console (28 days to 2 Dec, brand left out) shows the scratch-card
  template most of the candidates: 1,009 impressions, 3 clicks, at 15 to 21 ("digital scratch cards" 170 at 17.5,
  "digital scratch card" 123 at 19.3, "scratch cards builder" 99 at 15.2, "digital scratch card maker" 97 at 17.7,
  "scratch card maker" 46 at 16.0; Spain "rasca y gana personalizados online" 22 at 11.8). The 3 Dec rank check has it
  at 12 for "scratch card maker" (US, 110 a month) and 19 for "digital scratch card" (UK). Only one post linked it in
  its text (the-5-love-languages, as "Scratch Card"). Against it: /gifts/last-minute has "regalo virtual" (590, Spain)
  at 14 but only 9 impressions in Search Console; it is next.
- **What changed:** Three in-text links to /templates/scratch-card on words already there: the scratch-card-ideas FAQ
  on sending one far away ("digital scratch card" / "rasca y gana digital"), what-to-say-when-you-propose's original-ways
  paragraph and Spanish FAQ ("scratch card" / "rasca y gana"), and pregnancy-announcement-to-husband's unique-way FAQ
  ("scratch cards" / "rasca y gana"). No words changed, so no `updated`. The template page's title already says
  "Digital Scratch Card Maker" (Spanish "Rasca y gana digital personalizado"): nothing for a person.
- **Panel:** links only, no panel. Tests, lint, type check and build pass; the built pages carry the links in both
  languages.
- **Checks due today:** Search Console, the 14 days before each change against 19 Nov to 2 Dec (page totals; most
  searches are too rare to show by query):
  - christmas-letter-to-boyfriend (17 Nov): Spanish 40 impressions at 5.7 → 48 at 6.3 with 1 click; English 1 → 21 at
    6.8. In season and growing, but "christmas love letter" and "christmas letter to boyfriend" are still outside the
    top 30 (3 Dec). Next: links to it from the other Christmas posts with "Christmas love letter" as the words.
  - 6-month-anniversary-ideas (17 Nov): Spanish 70 at 6.4 → 205 at 5.7 (1 click, 2 before); English 7 → 4. The Spanish
    page nearly tripled; "6 month anniversary gift" did not show. Its click rate is the thing to fix next.
  - how-to-apologize-to-your-boyfriend (16 Nov): Spanish 115 at 34.6 → 11 at 8.9; English 23 → 6. Fewer and better
    placed: the deep, loose matches ("cómo disculparse con tu novio" at 60 to 75) went, and "pedir perdón a mi novio"
    did not reach page one. Not worked yet; worth a fresh look at the Spanish phrases in the new year.
  - how-to-write-a-love-letter (16 Nov): 7 impressions → 2. Not worked: "how to write a love letter" (4,400, KD 1)
    still isn't in the top 30. It needs links: a candidate for the item above once the site pages are done.
- **Cost:** $0.00 (Search Console and the balance only); balance $29.35
- **Check on:** 2026-12-18 whether /templates/scratch-card moves from 15 to 20 into the top 10 for "digital scratch card",
  "digital scratch cards" and "scratch card maker" (Search Console, and the Thursday rank check of 10 Dec)

## 2026-12-04: christmas-letter-to-mom, Spanish side aimed at "carta de navidad para mi mamá"; mamá in the title, headings and two People also ask FAQs
- **Page:** /es/blog/christmas-letter-to-mom (and /blog, for one FAQ question)
- **Why:** First run of a Friday (no weekly job; the ranks are from 3 Dec). The first open backlog item, the Spanish side
  of every post, asks for the Spanish post with the most Search Console impressions not yet done: this one, and in season.
  Search Console (28 days to 2 Dec, brand left out): the Spanish page 47 impressions at about 8, no clicks: "carta de
  navidad para mi madre" 23 at 9.3, "carta de navidad para mama" 11 at 7.0, "cartas de navidad para mama" 5 at 7.2;
  countries Mexico 19, Peru 7, Colombia 6, Spain 5, Venezuela 5. Measured (average / December, KD 0, informational):
  Mexico "carta de navidad para mi mamá" 90 / 880 against "…mi madre" 30 / 320, "feliz navidad mamá" 390 / 4,400, "frases
  de navidad para mamá" 70 / 720; Spain "carta de navidad para mi mamá" 10 / 170 against "…mi madre" 10 / 90, "feliz
  navidad mamá" 140 / 1,300; Colombia "feliz navidad mamá" 170 / 1,900. Page one in Mexico and Spain is Pinterest pins,
  eBay, Etsy, stock images and iFormularios forms; the AI overview cites no web page. People also ask: "¿Qué le puedo
  decir a mi mamá en Navidad?" (Mexico), "¿Qué carta puedo escribirle a mi mamá en Navidad?" (Spain).
- **What changed:** Spanish keyword "carta de navidad para mi mamá" (was "…mi madre"); title "Carta de Navidad para mi
  mamá y frases de feliz Navidad"; description, lead, the first H2 and the phrases H2 say "mamá" (the body and later
  H2s keep "madre", so both spellings are covered). Two FAQs in the People also ask wording: "¿Qué carta puedo escribirle
  a mi mamá en Navidad?" and "¿Qué le puedo decir a mi mamá en Navidad?" (English matched: "What can I say to my mother on
  Christmas Day?"). "cogerme el teléfono" became "contestarme el teléfono" for Latin American readers. `updated` 2026-12-04.
- **Panel:** 10/10/10 after 3 rounds. Round 1 asked for the Spanish description to match the English again, the Spain
  People also ask wording, "mamá" in the first H2 and no "coger"; round 2 for a noun the FAQ answer had lost
  (`docs/blog/reviews/refresh/christmas-letter-to-mom-2026-12-04.json`).
- **Also fixed:** the owner's queue commit of 3 Dec left three entries (happy-birthday-in-french, i-love-you-in-french,
  i-love-you-in-german) without `keyword_es`, which failed `tests/unit/blog-posts.test.ts` and so would have stopped
  every publish. Added "feliz cumpleaños en francés", "te quiero en francés", "te quiero en alemán".
- **Also found:** "carta de navidad para mi hija" gets 260 a month in Mexico, 2,900 in December (Colombia 170 / 1,600),
  KD 0, and no post answers it. Added to the backlog.
- **Cost:** $0.05 (keyword overviews in Mexico, Spain and Colombia, four SERPs); balance $29.53
- **Check on:** 2026-12-18 whether /es/blog/christmas-letter-to-mom moves from about 8 into the top five for "carta de
  navidad para mi mamá" / "carta de navidad para mamá" in Mexico, and starts showing for "feliz navidad mamá"

## 2026-12-03: questions-to-ask-your-crush, Spanish side aimed at "temas de conversación con tu crush"; topics section and a no-aburrir FAQ in both languages
- **Page:** /es/blog/questions-to-ask-your-crush (and /blog, for the new section and FAQ)
- **Why:** Second run of a Thursday (the weekly jobs ran this morning). The first open backlog item, the Spanish side of
  every post, named this post next: Search Console (28 days to 1 Dec, brand left out) has the Spanish page at 36
  impressions, about position 9, no clicks: "preguntas para hacerle a tu crush" 13 at 9.3, "preguntas para mi crush" 4 at
  15, "temas de conversación con tu crush" 3 at 5.3; countries Chile 6, Colombia 5, Mexico 5, Ecuador 5, Venezuela 4, Spain
  2. Measured in Mexico / Spain / Colombia (all KD 0 to 1, informational): "temas de conversación con tu crush" 260 / 50 /
  40, "preguntas para tu crush" 210 / 30 / 50, "preguntas para hacerle a tu crush" 170 / 50 / 50. In the US, "things to
  talk about with your crush" 2,400 (KD 0), "what to talk about with your crush" 1,600, "conversation starters with your
  crush" 1,300; the English page shows for it at 26.7. Page one in Mexico and Spain is Reddit, Scribd PDFs and 40 to 168
  item lists; People also ask: "¿Qué hablar para no aburrir?", "¿Qué hablar cuando no hay tema?", "¿Qué temas hablar por
  chat?", "¿Qué retos ponerle a tu crush?", "¿Qué temas de conversación interesantes puedo tener con mi crush?".
- **What changed:** Spanish title "Preguntas para hacerle a tu crush y temas de conversación"; both descriptions and leads
  say "things to talk about" / "temas de conversación". A new section in both languages, "Things to talk about with your
  crush: conversation starters for when you run out" / "Temas de conversación con tu crush cuando no sabes qué decir":
  eight topics with a line to borrow, then three small dares. A new FAQ in both languages: "What do you talk about with
  your crush so it doesn't get boring?" / "¿De qué hablar con tu crush para no aburrir?". `updated` 2026-12-03.
- **Panel:** 10/10/10 after 3 rounds. Round 1 asked for the new FAQ not to repeat the next one, a native Spanish ending,
  and the retos and por-chat People also ask; round 2 for dares that don't repeat the topics above and a comma in the
  Spanish lead (`docs/blog/reviews/refresh/questions-to-ask-your-crush-2026-12-03.json`). Two extra FAQs the search
  reviewer asked for were left out: both languages are at the test's cap of six.
- **Also found:** monthiversary-ideas is seen but not clicked: 1,129 impressions at 9.7 with 2 clicks ("monthiversary" 618
  at 8.3, none clicked). Added to the backlog for 11 Dec (14 days after its last change).
- **Cost:** $0.07 (keyword overviews in Mexico, Spain, Colombia and the US, five SERPs); balance $30.70
- **Check on:** 2026-12-18 whether /es/blog/questions-to-ask-your-crush shows for "temas de conversación con tu crush" in
  Mexico and moves from about 9 into the top five for "preguntas para hacerle a tu crush", and whether the English page
  shows for "things to talk about with your crush"

## 2026-12-03: questions-for-couples, Spanish side aimed at "preguntas para parejas" (12,100 in Mexico); 10-questions and 36-questions FAQs
- **Page:** /es/blog/questions-for-couples (and /blog, for the two FAQs)
- **Why:** First run of a Thursday: rank check and AI answers ran (`seo-ranks.md`, `ai-answers.md`). The first open backlog
  item, the Spanish side of every post, named questions-to-ask-your-partner next for "preguntas para parejas" (1,600 in
  Spain). Measured in Spain / Mexico (all KD 0, informational): "preguntas para parejas" 1,600 / 12,100, "preguntas para
  conocer a tu pareja" 1,600 / 3,600, "preguntas para hacerle a tu pareja" 2,900 / 1,300, "preguntas para parejas
  divertidas" 480 / 1,600, "juegos de preguntas para parejas" 720 / 880, "preguntas de pareja" 590 / 1,300. The partner
  post already targets "preguntas para hacerle a tu pareja", Spain's biggest wording, so it needed no change; "preguntas
  para parejas" is the Spanish of this post's own "questions for couples", which targeted the smaller "preguntas para
  conocer a tu pareja". Search Console (28 days to 1 Dec): the Spanish page 10 impressions, scattered over Latin America;
  not in the top 30 for any of these phrases. Page one in Spain and Mexico is Pinterest, bonobology, boo.world,
  vivatok, visu.network and 20 to 300 question lists; "juegos de preguntas para parejas" is all Pinterest. People also
  ask: 21 preguntas, the 7-7-7 rule, "¿Qué preguntas hacer para no aburrir?", "¿Cuáles son 10 preguntas interesantes para
  conocer a una pareja?", "¿Qué son 36 preguntas para enamorar?", the 20-questions game.
- **What changed:** Spanish title "Preguntas para parejas: 64 para conoceros y 6 juegos", keyword "preguntas para
  parejas", a description with "conoceros mejor" and "juegos de preguntas", a lead that says "preguntas para parejas".
  Two FAQs in both languages: ten questions to get to know your partner "without it getting boring" (from the post's
  rounds) and "What are the 36 questions to fall in love?", which replaced "Can you fall back in love?" (the body
  section of that name stays; the test caps FAQs at six). `updated` 2026-12-03.
- **Panel:** 10/10/10 after 3 rounds. Round 1 asked for "conoceros mejor" in the Spanish lead and answers to the 36-questions
  and no-aburrir questions; round 2 for the no-aburrir wording in the FAQ question and the variants in the description
  (`docs/blog/reviews/refresh/questions-for-couples-2026-12-03.json`).
- **Checked (due 3 Dec): open-when-letter-ideas** (aimed at "open when letters" on 15 Nov). Search Console, brand left out:
  the English page 6 impressions at 79 in 1 to 14 Nov, none in 18 Nov to 1 Dec; the Spanish 2 at 8 then 6 at 9 ("cartas
  abrir cuando"). Not in the rank check's top 30. It hasn't worked: 3,600-a-month phrases with Pinterest and apps on top
  need links. Next: answer "open when letters for boyfriend" (390) in the title or a heading, and pitch it to the
  long-distance gift guides in `link-prospects.md`.
- **Checked (due 3 Dec): reasons-why-i-love-you** (aimed at "things I love about you" on 15 Nov). No impressions in either
  14-day window, in either language; not in the top 30. Not working. Next: get the top 100 for "reasons why i love you" to see
  whether Google ranks the post at all.
- **Cost:** $2.23 (rank check of 351 phrases $2.09 with volumes and ranked_keywords; AI answers $0.05; four cited pages read;
  this change's keyword overviews in Spain and Mexico and four SERPs); balance $30.87
- **Check on:** 2026-12-18 whether /es/blog/questions-for-couples shows for "preguntas para parejas" and "preguntas para
  conocer a tu pareja" in Mexico and Spain, and moves into the top 30

## 2026-12-02: truth-or-dare-questions-for-couples, Spanish side aimed at "verdad o reto en pareja" and Mexico's "por chat"; rules for playing by message
- **Page:** /es/blog/truth-or-dare-questions-for-couples (and /blog, for the new paragraph and FAQ)
- **Why:** Second run of a Wednesday (no weekly job; the ranks are from 1 Dec). The first open backlog item, the Spanish
  side of every post, named this post next among those not yet done. Search Console (28 days to 30 Nov, brand left
  out): the Spanish page 40 impressions at 30.0, no clicks, spread over (average position in brackets) "verdades para verdad o reto" (41), "preguntas de
  verdad o reto" (27), "verdad o reto en pareja" (74), "verdad o reto parejas" (81) and a dozen more; countries Spain 10,
  Mexico 6, Argentina 4. The English page had no impressions. DataForSEO, Spain / Mexico / Argentina, all KD 0: "verdad
  o reto en pareja" 50 / 480 / 70, "verdad o reto parejas" 170 / 210 / 70 ("pareja" 170 in Spain), "verdad o reto para
  parejas" 70 / 260 / 140, "preguntas de verdad o reto para parejas" 30 / 480 / 20; in Mexico "retos para verdad o reto
  por chat" 880, "verdad o reto preguntas por chat" 480, "por whatsapp" 110 + 110. The old Spanish title said "Verdad o
  reto para parejas", which the game page /es/games/truth-or-dare already uses. Page one is Pinterest, Etsy printables,
  Scribd PDFs, 50 to 100 question lists, hot lists and apps; none says how to play by chat. People also ask: "¿Qué
  significa jugar verdad o reto?", "¿Qué preguntas de verdad o reto puedo jugar con mi pareja?", "¿Qué retos puedo hacer
  con mi pareja?", "¿Qué 20 preguntas interesantes…?".
- **What changed:** Spanish title "Verdad o reto en pareja: 74 preguntas y retos", keyword "verdad o reto en pareja", a
  description and lead that say "en persona o por chat". The chat section's Spanish heading says "por chat"; a new
  paragraph in both languages gives three rules for playing by message (wait for the pick, truths as voice notes, ten
  minutes per dare) and stretches the stays-in-the-game rule to no forwarding or screenshots. A new FAQ in both
  languages: dares over text / "¿Qué retos puedo poner en verdad o reto por chat?". "Cógeme la mano" became "Dame la
  mano" (vulgar in Mexico). `updated` 2026-12-02.
- **Panel:** 10/10/10 after 3 rounds. Round 1 asked for the proof list to stop offering a screenshot, "primera pregunta"
  in place of "primera carta", one tú throughout the Spanish FAQ, "se amplía" for the calque "crece", and the leads to
  match; round 2 for "Dame la mano" (`docs/blog/reviews/refresh/truth-or-dare-questions-for-couples-2026-12-02.json`).
- **Checked (due 1 Dec): fortune-cookie-messages** (English aimed at "fortune cookie messages" on 14 Nov). Search
  Console, brand left out: the English page had no impressions in the 14 days before (published 13 Nov) and none in
  17 to 30 Nov for "fortune cookie messages", "fortune cookie sayings" or the funny ones (5 anonymous impressions at
  15.6). The Spanish page carries it: 186 impressions and 7 clicks in those 14 days, "frases para galletas de la
  fortuna" 53 at 7.1 with 3 clicks. The English aim hasn't worked yet; the 1 Dec Spanish change is the one to watch
  (due 17 Dec). For the English, next: get the "fortune cookie messages" top 100 and see whether the post is in it.
- **Cost:** $0.16 (keyword overviews for 18 phrases in Spain, Mexico and Argentina, five SERPs with People also ask, two
  keyword-suggestion calls); balance $33.13
- **Check on:** 2026-12-18 whether /es/blog/truth-or-dare-questions-for-couples moves from 30 and shows for "verdad o
  reto en pareja", "verdad o reto parejas" and the "por chat" searches in Mexico and Spain

## 2026-12-02: cute-things-to-say-to-your-girlfriend, Spanish side aimed at Mexico's "frases cortas"; ten short lines and the People also ask answered
- **Page:** /es/blog/cute-things-to-say-to-your-girlfriend (and /blog, for the new section and FAQs)
- **Why:** First run of a Wednesday (no weekly job; the ranks are from 1 Dec). The first open backlog item, the Spanish
  side of every post, named this post next. Search Console (28 days to 30 Nov, brand left out): the Spanish page 39
  impressions at 40.3, no clicks, for "qué decirle a ella", "cosas para decirle a tu novia", "cosas bonitas para
  decirle a tu novia" (52) and "cosas lindas para decirle a mi novia por mensaje"; by country Mexico 17, Spain 11. So
  both markets were measured (DataForSEO, Mexico / Spain, all KD 0): "frases para mi novia" 6,600 / 480, "palabras
  bonitas para mi novia" 6,600 / 210, "frases bonitas para mi novia" 4,400 / 480, "mensajes bonitos para mi novia"
  2,400 / 140, "cosas bonitas para decirle a tu novia" 1,900 / 260, "cosas bonitas para decirle a mi novia" 720 / 390,
  "frases cortas para mi novia" 590 / 50. The keyword stays (the biggest "cosas" phrase in both). Page one in both is
  Pinterest boards, "400 cosas bonitas" and "70 mensajes" lists and, in Spain, English pins. People also ask: "¿Me
  puedes dar 10 frases cortas de amor?", "¿Qué frases bonitas te llegan al corazón?", "¿Cómo sacarle una sonrisa a mi
  novia con un mensaje?" (Mexico); "¿Qué le puedo decir a mi novia?", "¿Cómo sorprender a mi novia con un mensaje?",
  "¿Qué 100 cosas bonitas…?" (Spain); in the US "How to make your girlfriend blush with words?" and "How to say love in
  a cute way?". The post answered one of them.
- **What changed:** Spanish title "Cosas bonitas y frases cortas para decirle a tu novia", a description to match, and
  "frases de amor" with the moments in the lead (English lead too). A new section in both languages, "10 short cute
  things to say to your girlfriend" / "10 frases cortas de amor para tu novia", linking love-notes-for-her. The Spanish
  daytime heading says "mensajes". FAQs worded as people ask them (¿Qué le puedo decir a mi novia?, sacarle una sonrisa
  con un mensaje) and two new ones in both languages: blush with words / frases que llegan al corazón, and surprising
  her with a message (a premium gift stays locked until the time you choose, with a countdown). `updated` 2026-12-02.
- **Panel:** 10/10/10 after 3 rounds. Round 1 asked for five more FAQs (the test's six-FAQ cap held, so each question was
  answered in a heading, the body or a reworded FAQ), the scheduled gift described as locked with a countdown rather
  than "arriving", a third use of one sample line replaced, and a Spanish line that meant "you haven't changed"; round
  2 for «y ella ve una cuenta atrás» (`docs/blog/reviews/refresh/cute-things-to-say-to-your-girlfriend-2026-12-02.json`).
- **Checked (due 1 Dec): virtual-date-ideas-long-distance** (changed 14 Nov). Search Console, brand left out, 14 days
  before (31 Oct to 13 Nov) against 16 to 29 Nov: 9 impressions at 31.0 average, no clicks, against 17 at 51.2, no
  clicks. "long distance date ideas" and "date ideas for long distance" still don't show (not in the top 30 on 1 Dec);
  English shows only for "virtual date ideas" (73) and "virtual dates" (69); "citas virtuales" 19 (was 8.5), "citas
  virtuales para parejas" 8. It hasn't worked yet: the 25 Nov item in the backlog (aim it at "long distance
  relationship date ideas", 5,400, where it averages 82) is the next thing to try.
- **Cost:** $0.11 (keyword ideas and overviews for 30 Spanish phrases in Mexico and Spain, five SERPs with People also
  ask); balance $33.43
- **Check on:** 2026-12-18 whether /es/blog/cute-things-to-say-to-your-girlfriend moves from 40 and shows for "frases
  cortas para mi novia", "frases bonitas para mi novia" and "cosas bonitas para decirle a mi novia" in Mexico and Spain

## 2026-12-01: fortune-cookie-messages, Spanish side aimed at Latin America's "para imprimir"; a printing section and the origin in both languages
- **Page:** /es/blog/fortune-cookie-messages (and /blog, for the new sections and FAQs)
- **Why:** Second run of a Tuesday, the first since 28 Nov. The rank check ran (the 26 Nov section was five days
  old, and Monday had no run), and so did Monday's link-prospect job. The first open backlog item, the Spanish side of
  every post, named this post next: "frases para galletas de la fortuna" 53 impressions at 7.5 in Search Console
  (28 days to 29 Nov, brand left out), the page 177 at 7.2 with 7 clicks. Its countries: Argentina 80, Mexico 30,
  Chile 12, Colombia 11, none from Spain. So the wording came from there (DataForSEO, Argentina / Mexico): "frases
  galletas de la fortuna" 140 / 90, "frases para galletas de la fortuna" 70 / 90, "frases de galletas de la fortuna
  para imprimir" 70 / 40, "galletas de la fortuna origen" 70 / 50, all KD 0. Page one in both countries is Pinterest,
  Etsy printable packs (99 and 264 lines), a Scribd PDF and Reddit: lists to print, none showing how. People also ask:
  "¿Qué mensaje tienen las galletas de la fortuna?", "¿Qué significa regalar una galleta de la fortuna?", "¿Dónde se
  creó…?", "¿Qué es galleta de la fortuna?", "¿Qué dicen las galletas de la suerte?". The post answered the empty
  cookie and nothing else of those.
- **What changed:** Spanish title "Frases para galletas de la fortuna graciosas y para imprimir"; a description and
  lead that say printing (English too). A new section in both languages, "How to print fortune cookie messages" /
  "Cómo imprimir frases para galletas de la fortuna": margins, a three-column table of 6 by 1.5 cm cells, copying the
  lines in, font size, what fits, paper, cutting. The origin moved into its own short section that also says what a
  fortune cookie is ("o de la suerte"). FAQs: "What do fortune cookie messages say?" and "What does it mean to give
  someone a fortune cookie?" (in place of "Are you supposed to tell anyone your fortune?"); the empty-cookie answer
  softened. Two Spanish lines fixed ("No lo cogerás" reads as vulgar in Argentina). `updated` 2026-12-01.
- **Panel:** 10/10/10 after 3 rounds. Round 1 asked for a table that fits the page and the post's longer lines, the
  origin and the definition answered, a recipe (rejected: amounts nobody here can test), and the Spanish fixes; round
  2 for honesty about how much the longest lines must lose, the numbers on a line of their own, and copying the lists
  straight into the cells (`docs/blog/reviews/refresh/fortune-cookie-messages-2026-12-01.json`).
- **Weekly jobs:** rank check: in the top 30 for 13 of 324 phrases (3 on 26 Nov), top 10 for 3, with "virtual
  valentine" (2,900 a month) at 10 for /occasions/valentines (`docs/blog/seo-ranks.md`). Link prospects: 25 new
  followed links to the makers since 17 Nov, all directories, automatic profiles or pages in other languages; none
  added.
- **Cost:** $2.37 (rank check $1.96 with volumes and ranked keywords, link prospects $0.34, this change $0.07: keyword
  ideas and suggestions for Argentina and Mexico, four SERPs); balance $33.58
- **Check on:** 2026-12-17 whether /es/blog/fortune-cookie-messages moves from 7.2 and gains clicks for "frases para
  galletas de la fortuna" and shows for "para imprimir" and "galletas de la fortuna origen"

## 2026-11-28: quality-time-love-language, Spanish side aimed at "tiempo de calidad en pareja"; why it matters and the 7-7-7 rule answered
- **Page:** /es/blog/quality-time-love-language (and /blog, for the new section and FAQs)
- **Why:** Second run of a Saturday (no weekly job). The first open backlog item, the Spanish side of every
  post, named this post next. Its Spanish keyword "tiempo de calidad lenguaje del amor" gets 10 a month in
  Spain; DataForSEO (Spain): "tiempo de calidad" 260, KD 0; "tiempo en pareja" 210; "tiempo de calidad en
  pareja" 70, KD 0; "tiempo de calidad significado" 40; "que es tiempo de calidad" 30. Search Console (28 days,
  brand left out): 17 Spanish impressions, no clicks, "tiempo de calidad" 15 at 27.3 and "tiempo de calidad en
  pareja ejemplos" 2 at 6.0. Spain's page one for both phrases is a relationships blog on the value of quality
  time, a "3 beneficios" page, forum threads and social posts, with psychology clinics cited in the AI
  overview. People also ask: "¿Qué es pasar tiempo de calidad?" and "¿Qué es la regla 7 7 7 para parejas?",
  neither with a FAQ of its own (the breakup and "darse un tiempo" questions want something else).
- **What changed:** Spanish keyword "tiempo de calidad en pareja"; title "Tiempo de calidad en pareja: qué es,
  ejemplos e ideas"; description, lead ("Pasar tiempo de calidad en pareja significa…"), the first h2 and the
  examples h2 to match. A new section in both languages, "Why quality time matters in a relationship" / "Por
  qué es importante el tiempo de calidad en pareja"; the first FAQ now asks what quality time is (and keeps
  "is it a love language"); a 7-7-7 rule FAQ in both languages; the five-languages FAQ links the hub
  (the-5-love-languages). `updated` 2026-11-28.
- **Panel:** 10/10/10 after 4 rounds. Round 1 asked for a clearer Spanish lead, the why-it-matters answer and
  the what-is question (the FAQ was at the test's six, so one went into the body and one replaced a question);
  round 2 for its own heading and no "Why it matters:" label; round 3 for "pidió" in place of "preguntó"
  (`docs/blog/reviews/refresh/quality-time-love-language-2026-11-28.json`)
- **Cost:** $0.04 (Spain keyword ideas and overview for 15 phrases, two Spain SERPs with People also ask);
  balance $37.62
- **Check on:** 2026-12-15 whether "tiempo de calidad" (27.3) moves up for /es/blog/quality-time-love-language
  and whether "tiempo de calidad en pareja" shows

## 2026-11-28: long-distance-relationship-games, Spanish side aimed at "juegos para parejas a distancia"; a FAQ on games over text
- **Page:** /es/blog/long-distance-relationship-games (and /blog, for the FAQ)
- **Why:** First run of a Saturday (no weekly job; the ranks are two days old). The first open backlog item
  was "virtual-date-ideas-long-distance, Spanish": work "juegos para parejas a distancia" (110 a month in
  Spain, KD 0) into that post. Since 24 Nov, though, long-distance-relationship-games covers that phrase,
  so the date post would have repeated another post's search. The phrase went to the games post instead,
  whose Spanish keyword "juegos para jugar a distancia con tu pareja" gets 30. The date post's own Spanish
  phrases are all small in Spain ("citas virtuales" 70 at KD 50, which is dating apps; every
  "citas/ideas/planes a distancia" phrase 10 or less), so its Spanish stays as it is. Spain's page one for
  the phrase is Etsy printables, Reddit threads, app listicles and "Juegos para parejas: por chat, a
  distancia y en casa". People also ask in Spain: "¿Qué jugar a distancia por WhatsApp?", the 7-7-7 rule,
  Play Store games. In the US ("long distance relationship games"): the 2-2-2 and 777 rules and "What are
  some fun games to play over text messaging?". Neither language answered the texting question. The post is
  four days old, with no Search Console impressions yet.
- **What changed:** Spanish keyword "juegos para parejas a distancia"; title "Juegos para parejas a
  distancia: gratis y por WhatsApp"; a description and lead with the phrase; the time-zone h2 "Juegos por
  WhatsApp y con diferencia horaria", with one sentence in both languages on which of its games fit in a
  chat. A new FAQ in both languages: what to play over text / por WhatsApp, linking 21-questions-for-couples.
  `updated` 2026-11-28.
- **Panel:** 10/10/10 after 3 rounds. Round 1 asked for natural Spanish in the new FAQ and WhatsApp in a
  heading and the lead; round 2 for keeping the renamed h2 true of its list
  (`docs/blog/reviews/refresh/long-distance-relationship-games-2026-11-28.json`).
- **Cost:** $0.05 (Spain keyword overview for 18 phrases, keyword ideas, and the Spain and US SERPs with
  People also ask); balance $37.75
- **Check on:** 2026-12-14 whether /es/blog/long-distance-relationship-games shows for "juegos para parejas a
  distancia" or "juegos a distancia por whatsapp", and whether the English post gets impressions for
  "games to play over text" phrasings

## 2026-11-27: physical-touch-love-language, Spanish side aimed at "contacto físico"; a FAQ on a partner who keeps seeking touch
- **Page:** /es/blog/physical-touch-love-language (and /blog, for the FAQ and two links)
- **Why:** Second run of a Friday (no weekly job). The first open backlog item, the Spanish side of
  every post, next step: "the Spanish post with the most Search Console impressions whose Spanish keyword
  has no measured searches in Spain". Leaving out gifft-me-alternatives (its impressions are people
  looking for gifft.me) and fortune-cookie-messages (touched 14 Nov, free from 28 Nov), that is this post:
  34 Spanish impressions in 28 days (brand left out), no clicks, for "contacto físico ejemplos" (7 at 9.0),
  "que es el contacto fisico" (5 at 8.4), "que es contacto fisico" (4 at 8.8), "lenguaje del amor contacto
  fisico" (4 at 7.8), "contacto fisico" (4 at 17.5), "contacto fisico que significa" (3 at 8.7), while its
  keyword "contacto físico lenguaje del amor" gets 10 a month. DataForSEO (Spain): "contacto fisico" 140,
  KD 0; "que es el contacto fisico" 20; "que es contacto fisico" 20 ("fobia al contacto fisico" 90 wants
  something else). Page one for "contacto fisico" is definitions and why-touch-matters listicles, titled
  "qué significa… como lenguaje del amor" and "con ejemplos"; People also ask: "¿Qué es el contacto
  físico?", "¿Cuáles son los 5 tipos de lenguaje del amor?", and for the love-language phrase "¿Qué
  significa que un hombre busque contacto físico?", which the post did not answer.
- **What changed:** Spanish keyword "contacto físico"; title "Contacto físico como lenguaje del amor: qué
  es y ejemplos"; a description that says "qué es" and "qué significa"; the lead opens "El contacto físico
  como lenguaje del amor significa…"; the examples heading says "en la pareja". A new FAQ in both
  languages: what it means when your partner keeps looking for physical touch. The first section now
  links the hub (the-5-love-languages) and gift-giving-love-language in both languages. `updated`
  2026-11-27.
- **Panel:** 10/10/10 after 2 rounds (round 1: an impersonal, ungendered Spanish lead, a smoother title,
  the hub link for the "5 tipos" question) (`docs/blog/reviews/refresh/physical-touch-love-language-2026-11-27.json`)
- **Cost:** $0.06 (Spain keyword overview for 20 Spanish keywords, keyword suggestions and ideas, two
  SERPs with People also ask); balance $37.83
- **Check on:** 2026-12-14 whether "que es el contacto fisico" and "contacto físico ejemplos" (8 to 9,
  no clicks) get clicks for /es/blog/physical-touch-love-language, and whether "contacto fisico" moves
  from 17.5

## 2026-11-27: monthiversary-ideas retitled for what people type ("monthiversary", Spain's "cumplemes"); every People also ask answered
- **Page:** /blog/monthiversary-ideas (and /es)
- **Why:** First run of a Friday (no weekly job; the ranks are a day old). The first open backlog item, the
  free Letter as a short note, was already closed by a person's commit on 25 Nov that fixed all 39 posts,
  so the next one: the Spanish side of monthiversary-ideas, waiting for today. The post is also the best
  seen-but-not-clicked page: Search Console (28 days, brand left out) 693 impressions, 1 click;
  "monthiversary" 426 impressions at 8.1 with no clicks, "month anniversary" 45 at 10.3, "monthaversary"
  44 at 6.8, "monthiversary meaning" 35 at 8.1. DataForSEO (US): "monthiversary" 1,300 a month, KD 0;
  "monthsary" 1,000, KD 3; "happy monthiversary" 590; "month anniversary" 480; "1 month anniversary
  ideas" 260; the old keyword "monthiversary ideas" only 10. Spain: "cumplemes" 260, "feliz cumplemes"
  260, "mesiversario" 140, while the Spanish keyword ("ideas para celebrar meses con tu pareja") has no
  measured searches. Page one for "monthiversary" is a Philippine monthsary blog, Pinterest pins, forum
  threads and a word-origin page; People also ask: "What is a monthversary?", "What is the 1 month rule
  in a relationship?", "Can 7 months be an anniversary?", "What to say for a 1 month anniversary?", three
  of them unanswered.
- **What changed:** English title "Monthiversary meaning, 12 date ideas and what to say", a description
  that defines the word first, the spellings people type (monthaversary, monthversary, month anniversary)
  in the opening section, month 6 of the table a real idea, the together calculator linked beside the
  29th–31st rule, and FAQs for the 1 month rule (no single definition; the three-month rule), 7 months and
  what to say at one month (replacing "how often should couples date" and "when do you stop", which the
  body covers). Spanish keyword "cumplemes": title "Cumplemes: qué es, 12 ideas para celebrarlo y
  frases", description, lead, two headings ("Qué es un cumplemes", "Frases de feliz cumplemes") and the
  FAQ to match. `updated` 2026-11-27.
- **Panel:** 10/10/10 after 3 rounds (round 1 asked for the spellings, a real month-6 idea and a 1 month
  rule answer that claims no more than is known; round 2 for "month anniversary" in the body)
  (`docs/blog/reviews/refresh/monthiversary-ideas-2026-11-27.json`)
- **Cost:** $0.05 (a SERP with People also ask, two keyword overviews, Spain keyword ideas); balance $38.02
- **Check on:** 2026-12-14 whether "monthiversary" gets clicks at about position 8 (it had 0 of 426), and
  whether "cumplemes" shows for /es/blog/monthiversary-ideas

## 2026-11-26: the free Letter as a short note in good-morning-messages-for-her and good-night-messages-for-her; flirty sections and every People also ask answered
- **Page:** /blog/good-morning-messages-for-her, /blog/good-night-messages-for-her (and /es to match)
- **Why:** Second run of the day, a Thursday (the weekly jobs ran this morning). The first open backlog
  item, next in its list: both Letter cards still said "Free" with "your photos drop in as polaroids",
  untrue since 19 Nov, and the good night post said "Two of the templates below are free" (Constellations
  has no free version now). DataForSEO (US): "good morning messages for her" 12,100 a month, KD 4; "good
  morning texts for her" 12,100, KD 0; "romantic good morning messages for her" 2,400, KD 11; "good night
  messages for her" 4,400, KD 26; "sweet good night messages for her" 880, KD 26; "good night paragraph for
  her" 260, KD 1. Neither post is in the top 30; Search Console (28 days, brand left out) has nothing for
  the morning post and 4 Spanish impressions for the night one. The top 10s are 100 to 300 line lists
  (Pinterest, fospath, wishesmsg, loverjournal, zikoko; Adobe, Callie, Good Housekeeping, Pioneer Woman,
  Hitched), each with a flirty section, which neither post had. People also ask: "What is the sweetest
  good morning text to a girl?", "How do you say romantic in the morning?", "What is a sweet message to
  make her smile and feel special?"; "What is a powerful good night message?", "How do you say goodnight
  in a romantic way?", "How do I touch her heart with words?", "How to text flirty goodnight?". Most went
  unanswered.
- **What changed:** Both Letter cards say "Free as a short note: up to 500 characters and a song, and
  either long message above fits" (each post's long sample messages run 216 to 295 characters), with a
  longer letter and photos under "Make it special", paid once ([prices]); the night post's intro says only
  the letter is free. Each post gets a short flirty section (four lines, with the "only if that's already
  how you talk" limit) and FAQs for every People also ask question; the night post's long section is now
  "Long good night messages and paragraphs for her", its "every message has a bold part" became "many",
  and two older FAQs (more personal, every night) were folded in to stay at the test's six. The morning
  description adds "texts" and "flirty"; its weather joke was untangled. Spanish to match. `updated`
  2026-11-26 on both.
- **Panel:** 10/10/10 after 3 rounds each (round 1's search reviewers asked for the flirty sections and
  the People also ask FAQs; the editors caught a repeated sample line, Spanish «pagado una vez» and, in
  round 2, the Spanish description missing «coquetos» and a line used three times)
  (`docs/blog/reviews/refresh/<slug>-2026-11-26.json`)
- **Cost:** $0.02 (one keyword overview, two SERPs with People also ask); balance $38.33
- **Check on:** 2026-12-15 whether "good morning messages for her", "good morning texts for her" or
  "good night messages for her" show for these posts in Search Console

## 2026-11-26: the free Letter as a short note in cute-things-to-say-to-your-boyfriend and first-anniversary-ideas-for-boyfriend; four People also ask answers
- **Page:** /blog/cute-things-to-say-to-your-boyfriend, /blog/first-anniversary-ideas-for-boyfriend (and /es to match)
- **Why:** First run of a Thursday, so the rank check and the AI answers ran first (below). The first
  open backlog item, next in its list: both Letter cards still said "Free" with photos as polaroids,
  untrue since 19 Nov, and the anniversary post said all three of its templates were "built for a year
  of photos". The sales report shows /create/the-letter as a page that sells to searchers, so the
  Letter's cards should say what it really is. monthiversary-ideas, still the best seen-but-not-clicked
  post (609 impressions at 9.9, 1 click, Search Console 28 days, brand left out), can't be touched until
  27 Nov (last changed 13 Nov). DataForSEO (US): "cute things to say to your boyfriend" 2,400 a month,
  KD 4; "1 year anniversary ideas for boyfriend" 170, KD 0; "1 year anniversary gift for boyfriend" 480,
  KD 0. Neither post is in the top 30; Search Console has 3 and 18 impressions. People also ask: "What
  are 7 promises I can make to my boyfriend?", "How do I text romantic?", "What words melt a man's
  heart?"; and "What is the 5 gift rule for boyfriends?", "How do I wish my boyfriend for our 1 year
  anniversary?", "How do I make my boyfriend feel special on our anniversary?". Neither post answered
  them.
- **What changed:** Both Letter cards say "Free as a short note: up to 500 characters and a song", with
  a longer letter and photos (in the anniversary post, the first-date polaroid) under "Make it special",
  paid once ([prices]); the anniversary intro says the first two templates are premium. New FAQs in both
  languages: cute-things gets 7 promises, how to text romantic and what words melt a man's heart (the old
  "how often" FAQ went, the test caps the FAQ at six); the anniversary post gets how to wish him, the 5
  gift rule (versions differ, with the agree-how-big advice from the FAQ it replaced) and making him feel
  special. `updated` 2026-11-26 on both.
- **Panel:** 10/10/10 after 3 rounds each (round 1's search reviewer asked for the People also ask
  answers; round 2's editor caught a Spanish «cuándo» in the promises and a clipped «en más o menos
  cuánto» in the 5-gift answer) (`docs/blog/reviews/refresh/<slug>-2026-11-26.json`)
- **Cost:** $0.02 for the change (a keyword overview, two SERPs with People also ask); the Thursday jobs
  $3.74 (rank check of 305 phrases twice, $3.69, because DataForSEO's results came back with every
  `url` as a google.com redirect and the first pass matched nothing; AI answers and page checks $0.05);
  balance $38.45
- **Weekly jobs:** Rank check (`seo-ranks.md`): top 10 for 1 of 305, top 30 for 3 ("scratch card ideas"
  up to 6, "digital gift for mom" up to 14, "frases para galletas de la fortuna" back at 19); match on
  `breadcrumb` and titles next time, as the redirects hide the domain. AI answers (`ai-answers.md`): Ethos
  named or cited in 3 of 10 (2 on 19 Nov): the love-letter comparison is cited again for "how to send a
  digital love letter", /gifts/for-girlfriend for the girlfriend question, and Ethos is 6th (was 2nd)
  for gifft.me alternatives; 0 of 3 for the "Also ask" questions. One new link prospect: ouvella.com's
  "best digital love letter websites: 15 compared", cited beside ours and leaving Ethos out.
- **Check on:** 2026-12-15 whether "cute things to say to your boyfriend" or "1 year anniversary ideas
  for boyfriend" show for these posts in Search Console

## 2026-11-25: the free Letter as a short note in anniversary-letter-to-boyfriend and birthday-message-for-husband; a 1-year FAQ, and "wishes" in the husband title
- **Page:** /blog/anniversary-letter-to-boyfriend, /blog/birthday-message-for-husband (and /es to match)
- **Why:** Second run of the day, a Wednesday (no weekly job; the ranks are a day old). The first open
  backlog item, next in its list: both Letter cards still said "Free" with photos (the husband post:
  "three paragraphs fit easily ... your photos drop in as polaroids. It's free"), untrue since 19 Nov,
  and the husband post's midnight tip said any digital gift "arrives with your photos". DataForSEO (US):
  "anniversary letter to boyfriend" 210 a month, KD 0; "birthday message for husband" 2,400, KD 11;
  "birthday wishes for husband" 9,900, KD 3, the word every top-10 title uses. Neither post is in the
  top 30 yet; Search Console (28 days, brand left out) has the husband post at 11 for "best birthday
  message for husband" and the Spanish anniversary post at 9 for "cartas de aniversario para mi novio",
  a few impressions each. People also ask for the anniversary phrase: "How do I wish my boyfriend for our
  1 year anniversary?", which the post didn't answer.
- **What changed:** Both Letter cards say "Free as a short note: up to 500 characters and a song"; the
  anniversary card adds that its 80-word example letter fits as it is (379 characters, 423 in Spanish),
  with the longer letters and photos under "Make it special", paid once ([prices]). The anniversary post
  gets a 1-year FAQ with a message to send. The husband post's midnight tip now says photos and timing
  come with a premium template or "Make it special" (the picker offers quarter hours, so not "to the
  minute"); its title says "35 wishes and a letter", its description is short enough not to be cut, and
  its away tip covers long distance with a second line. Spanish to match. `updated` 2026-11-25 on both.
- **Panel:** 10/10/10 after 3 rounds for anniversary-letter-to-boyfriend (the search reviewer asked for
  the 1-year FAQ; the editor then caught "your mother's nickname" against the letter's "what my mother
  calls you") and 2 rounds for birthday-message-for-husband (the reader and editor caught the midnight
  tip's photos; the search reviewer asked for "wishes", the shorter description and the long-distance
  line) (`docs/blog/reviews/refresh/<slug>-2026-11-25.json`)
- **Cost:** $0.02 (one keyword overview, two SERPs with People also ask); balance $43.72
- **Check on:** 2026-12-14 whether "birthday message for husband" or "birthday wishes for husband" show
  for the husband post, and "anniversary letter to boyfriend" for the anniversary post

## 2026-11-25: the free Letter as a short note in christmas-proposal-ideas and last-minute-christmas-gift-for-girlfriend; a small-gift idea for "what is a small but thoughtful gift"
- **Page:** /blog/christmas-proposal-ideas, /blog/last-minute-christmas-gift-for-girlfriend (and /es to match)
- **Why:** First run of the day, a Wednesday (no weekly job; the ranks are a day old). The first open
  backlog item, Christmas posts first: both posts' Letter cards still said "Free" with photos, untrue
  since 19 Nov, a month before the day they're read for. DataForSEO (US): "christmas proposal ideas"
  390 a month, KD 1; "last minute christmas gifts for her" 210, KD 11; "last minute christmas gift for
  girlfriend" 70, KD 3. Search Console (28 days, brand left out): only "christmas proposal ideas at
  home" at 25, 3 impressions; both posts are still waiting for their December. The gift post's top 10
  is product lists with a popular-products block; People also ask includes "What is a small but
  thoughtful gift?", which the post didn't answer.
- **What changed:** Both Letter cards now say "Free as a short note: up to 500 characters and a song",
  with the full letter (in the proposal post, the full speech) and photos under "Make it special", paid
  once, linking /pricing; Spanish to match. The gift post gets one list item in both languages,
  "Something small she'd never buy herself" (the better version of something she uses every day), from
  the search reviewer. `updated` 2026-11-25 on both.
- **Panel:** 10/10/10 after 1 round for christmas-proposal-ideas, 3 rounds for
  last-minute-christmas-gift-for-girlfriend (round 1 asked for the small-gift item; round 2's editor
  caught examples that contradicted its heading and the post's "What to skip")
  (`docs/blog/reviews/refresh/<slug>-2026-11-25.json`)
- **Cost:** $0.02 (two SERPs with People also ask, one keyword overview); balance $44.30
- **Check on:** 2026-12-14 whether "christmas proposal ideas" and "last minute christmas gifts for her"
  show for these posts as December searches peak

## 2026-11-24: the free Letter as a short note, corrected in gifft-me-alternatives and both Christmas message posts
- **Page:** /blog/gifft-me-alternatives, /blog/christmas-message-for-boyfriend,
  /blog/christmas-message-for-girlfriend (and /es to match); `docs/blog/VOICE.md`
- **Why:** First run of the day, a Tuesday; the ranks were five days old, so the rank check ran too
  (`seo-ranks.md`). The first open backlog item: since 19 Nov a free Letter is a short note (500
  characters and a song, no photos) and Constellations has no free version, but posts still promised
  free photos. Search Console (28 days to 22 Nov, brand left out): /es/blog/gifft-me-alternatives is the
  blog's most-seen page, 1,075 impressions and 13 clicks, mostly "gifft me" at 4.5, and its comparison
  table still said Ethos had two free templates with up to 10 free photos, the very facts a comparison
  reader checks. The two Christmas message posts are a month from their day and their Letter cards
  offered photos free.
- **What changed:** gifft-me-alternatives: Ethos's free cell is now "One template, The Letter, as a
  short note of up to 500 characters", photos "None on the free note; up to 20 with a paid option",
  and "Photos and the full letter on The Letter: $8.99" (7,49 € in Spanish); its Letter card says
  what is free. Both Christmas posts' Letter cards now say "Free as a short note: up to 500
  characters and a song", with photos and the full letter under "Make it special". VOICE.md's "Free"
  list, which every post is written from, still said The Letter and Constellations with 10 photos:
  corrected to the short note. `updated` 2026-11-24 on the three posts.
- **Panel:** 10/10/10 after 1 round for gifft-me-alternatives and christmas-message-for-girlfriend,
  2 rounds for christmas-message-for-boyfriend (the editor split the card's long sentence)
  (`docs/blog/reviews/refresh/<slug>-2026-11-24.json`)
- **Cost:** $1.77 (the rank check, 296 SERPs, and `ranked_keywords`); balance $44.35
- **Also found:** the editor confirmed the /pricing FAQ still describes the old free tier (already in
  the backlog's "For a person"); the posts' [Pricing] links lead to it.
- **Check on:** 2026-12-08 whether /es/blog/gifft-me-alternatives keeps "gifft me" near 4.5 and its
  clicks, and whether the Christmas message posts show for "christmas message for boyfriend" and
  "christmas message for girlfriend" as December starts

## 2026-11-20: digital-love-letter-websites-compared adds Just Meant For You and ShareLove Letters, corrects Ethos's free note; Spanish aims at "carta de amor digital"
- **Page:** /blog/digital-love-letter-websites-compared (and /es to match)
- **Why:** Second run of the day; the first open backlog item. Asked in Spanish on 20 Nov ("página para
  hacer una carta digital para mi novio", Mexico), ChatGPT named LovePaper, Just Meant For You, Tu Carta
  Eterna, ShareLove Letters and Dedikame, each by its own Spanish page, and not Ethos; the post had only
  LovePaper of those. DataForSEO (Mexico, all KD 0): "carta digital" 2,900 a month, "carta digital de
  amor" 720, "carta de amor digital" 590, "carta digital gratis" 260, "como hacer una carta digital"
  170; Spain "carta de amor digital" 70; the old Spanish keyword ("páginas para hacer una carta de amor
  digital") has no measurable searches. The Mexican top 10 is makers' pages (QR letters, interactive
  confessions), with an AI overview citing Canva, TikTok and Genially; no comparison ranks. Search
  Console: 1 impression in 28 days. The post also still called the free Letter free with photos and
  Constellations free, both untrue since 19 Nov.
- **What changed:** Just Meant For You and ShareLove Letters added to every table, with a section each
  and in the picks and FAQs (eleven sites now), every fact from their own pages on 20 Nov (read through
  DataForSEO's page reader; sources in the record); LovePaper's Spanish pages noted. Ethos's row, section
  and note now say what is free: The Letter as a short note of up to 500 characters with a song, photos
  and the full letter with "Make it special". Spanish title "Carta de amor digital: 11 páginas para
  hacerla, comparadas", keyword "carta de amor digital", a "Carta digital gratis" heading, and a
  two-line what-it-is and how-to paragraph in both languages. Tu Carta Eterna and Dedikame have no own
  site we could find, so they are named as unchecked. `updated` 2026-11-20.
- **Panel:** 10/10/10 after 4 rounds (`docs/blog/reviews/refresh/digital-love-letter-websites-compared-2026-11-20.json`);
  round 1's editor caught ShareLove Letters' paid plans on its /pricing page, now in the tables;
  round 2's, that three posts linking here still said "nine" sites (now "eleven", link text only).
- **Cost:** $0.10 (Spanish keyword ideas and suggestions for Mexico and Spain, four SERPs, ten page
  reads); balance $46.38
- **Also found:** /pricing's own FAQ still describes the old free tier (two full templates, ten
  photos): added to the backlog's "For a person".
- **Check on:** 2026-12-08 whether /es/blog/digital-love-letter-websites-compared shows for "carta de
  amor digital" or "carta digital de amor" (Mexico and Spain), and whether ChatGPT names Ethos for the
  Spanish "Also ask" question on the next Thursday run

## 2026-11-20: christmas-letter-to-mom answers "christmas message for mom" with 17 short card messages; Spanish says "feliz Navidad"
- **Page:** /blog/christmas-letter-to-mom (and /es to match)
- **Why:** First run of the day, a Friday (no weekly job; the ranks are a day old). No backlog item
  open (the two left wait for 27 and 28 Nov), and the Search Console candidates (monthiversary-ideas
  186 impressions at 10.7, the Spanish Halloween, fortune-cookie and virtual-date posts) were touched
  in the last 14 days or out of season. This post, never refreshed and five weeks from Christmas,
  sits at 32 for "christmas letter for mom" (Search Console, 28 days, brand left out). DataForSEO
  (US, all KD 0-1): "christmas message for mom" 320 a month, 3,600 in December; "christmas wishes for
  mom" 2,400 in December; "christmas card message for mom" and "christmas letter to mom" 1,600 each
  in December; UK "christmas message for mum" and "christmas card message for mum" 1,000 each in
  December; Spain "feliz navidad mamá" 1,300 in December against 90 for the post's keyword. The top
  results are lists of 33 to 180 wishes and single sample letters; the AI overview groups lines as
  heartfelt, short and lighthearted. People also ask: what to write in a Christmas card to your mom,
  a sweet emotional message from a daughter, short and sweet messages, what a mom wants for
  Christmas. The post had one card line and answered none of them.
- **What changed:** Title "Christmas letter and messages for your mother, with examples" (Spanish
  "Carta de Navidad para tu madre y frases de feliz Navidad"), new descriptions; the card heading now
  "What to write in a Christmas card to your mother"; a new section of 17 short messages in seven
  groups (emotional, gift tag, funny, apart, after a hard year, daughter or son, if she is no longer
  here); FAQs on a short message and on what to give a mother who wants nothing; the FAQ's letter
  length matched to the examples; the Letter's note corrected to the free short-note rules of
  19 Nov. Spanish to match. `updated` 2026-11-20.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/christmas-letter-to-mom-2026-11-20.json`)
- **Cost:** $0.07 (keyword overviews US, UK and Spain, Spanish keyword ideas, four SERPs with AI
  overview and PAA); balance $46.81
- **Also found:** many older posts still call the free Letter free with photos; added to the
  backlog's routine list.
- **Check on:** 2026-12-08 whether "christmas message for mom", "christmas card message for mom" and
  "christmas letter to mom" show for the post (December is their month), and whether
  /es/blog/christmas-letter-to-mom shows for "feliz navidad mamá"

## 2026-11-19: surprise-trip-reveal-ideas speaks the UK's "surprise holiday reveal", answers "clever ways to give a trip as a gift"; Spanish aims at "cómo regalar un viaje sorpresa"
- **Page:** /blog/surprise-trip-reveal-ideas (and /es to match)
- **Why:** Second run of the day; no backlog item open (the two left wait for 27 and 28 Nov), and
  the Search Console candidates (monthiversary-ideas, the Spanish virtual-date and fortune-cookie
  posts, open-when-letter-ideas) were all touched in the last 14 days or out of season (Halloween).
  Search Console (28 days, brand left out) had this never-refreshed post at 3 for "surprise holiday
  reveal" and 10.5 for "surprise trip reveal", few impressions. DataForSEO: the UK says "surprise
  holiday reveal" (590 a month, KD 0) and "surprise holiday reveal ideas" (210, KD 0), words the post
  never used; US "surprise trip reveal ideas" 50, "how to surprise someone with a trip" 140. Spain:
  "regalar un viaje sorpresa" 720 (KD 1), "cómo regalar un viaje sorpresa" 90 (KD 0), against no
  measurable searches for the old Spanish keyword. The top results are mostly family and Disney
  reveal lists, Etsy scratch cards and exploding boxes; People also ask: "What are some clever ways to
  give a trip as a gift?", "How do you reveal a holiday?", and in Spain "¿Qué ideas originales hay
  para regalar un viaje sorpresa?", "¿Cómo puedo regalar un viaje sin fecha fija?". The post answered
  none of them.
- **What changed:** Title "Surprise trip reveal ideas for a holiday or weekend away" (Spanish "Cómo
  regalar un viaje sorpresa: ideas para revelarlo", keyword "cómo regalar un viaje sorpresa"), new
  descriptions and leads; three new reveal ideas (something they'll only need there, a jigsaw, a
  scratch card linking scratch-card-ideas); FAQs on clever ways to give a trip (with the unbooked
  case) and revealing a surprise holiday, in Spanish ideas originales and a trip without fixed dates.
  `updated` 2026-11-19.
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/surprise-trip-reveal-ideas-2026-11-19.json`)
- **Cost:** $0.09 (keyword overviews US, UK and Spain, Spanish keyword ideas, seven SERPs, one page
  read); balance $47.14
- **Check on:** 2026-12-07 whether "surprise holiday reveal" (UK) and "surprise trip reveal" moved,
  and whether /es/blog/surprise-trip-reveal-ideas shows for "regalar un viaje sorpresa"

## 2026-11-19: what-to-write-in-boyfriends-birthday-card gets lines to make him cry, long-distance lines and "31 lines" in the title; Spanish aims at "frases de cumpleaños para mi novio"
- **Page:** /blog/what-to-write-in-boyfriends-birthday-card (and /es to match)
- **Why:** No backlog item open today (the Spanish-side and virtual-date items wait for 27 and 28 Nov).
  Search Console (28 days, brand left out): monthiversary-ideas is still the best seen-but-not-clicked
  page (158 impressions, 0 clicks, "monthiversary" at 6.5) but waits for 27 Nov; the other blog posts
  in reach were touched in the last 14 days or out of season (Halloween). This post, never refreshed,
  had "how to write a birthday card for boyfriend" at 8, and today's rank check didn't find it in the
  US top 20 for its keyword. DataForSEO (US): "what to write in a birthday card for boyfriend" 880
  (KD 1), "what to write in boyfriends birthday card" 880 (KD 3), "birthday card message for
  boyfriend" 320, UK 590 and 260; Spain "frases de cumpleaños para mi novio" 90 (KD 0) against about 10
  for the old Spanish keyword. The top results are lists of 45 to 100 wishes (The Knot, Good
  Housekeeping, Cosmopolitan, American Greetings, Adobe) and a Reddit thread; the AI overview sorts
  lines into romantic, short, funny and long-distance. People also ask: how to make him cry, a
  romantic card, a cute message to send on the day, how to make him feel special with words or over
  text. The post had no long-distance lines and answered none of those questions.
- **What changed:** Title "What to write in your boyfriend's birthday card: 31 lines" (Spanish "Frases
  de cumpleaños para tu novio y su tarjeta", keyword "frases de cumpleaños para mi novio"), new
  descriptions naming the kinds of lines; new sections "Birthday card messages that might make him
  cry" and "Long-distance birthday card messages" (send early, "Open on your birthday" on the
  envelope); FAQs on making him cry and making him feel special with a message (links to
  cute-things-to-say-to-your-boyfriend and midnight-birthday-surprise-ideas). Spanish to match.
  `updated` 2026-11-19.
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/what-to-write-in-boyfriends-birthday-card-2026-11-19.json`)
- **Cost:** $0.05 for the change (keyword overviews US, UK and Spain, four SERPs with AI overview and
  PAA); the Thursday jobs $1.71 (rank check of 276 phrases plus ranked_keywords US and Spain $1.67,
  AI answers $0.04); balance $47.42
- **Weekly jobs:** first run of a Thursday. Rank check (`seo-ranks.md`): top 10 for 1 of 276, top 30
  for 3; "scratch card ideas" up to 6, "frases para galletas de la fortuna" up to 14, "ideas de
  cartas para abrir cuando" new at 13, "carta de navidad para mi novio" out (was 10). AI answers
  (`ai-answers.md`): Ethos named in 2 of 10 (1 on 13 Nov): 2nd of 5 for "best alternatives to
  gifft.me", citing /blog/gifft-me-alternatives, and /gifts/for-girlfriend cited for "personalized
  digital gift for my girlfriend"; dropped from the love-letter-website answer. Seven new link
  prospects from the pages those answers cite (ouvella.com twice, senddigitalgift.com twice,
  longdistance.net, my-sweet-ldr.com, RAYXIS). Search Console and the sales endpoint both answered.
- **Check on:** 2026-12-06 whether "what to write in a birthday card for boyfriend", "birthday card
  message for boyfriend" and "frases de cumpleaños para mi novio" (Spain) show for the post in Search
  Console and the rank check

## 2026-11-18: how-to-make-a-digital-scrapbook gets tool steps, page ideas and print sizes; Spanish says "scrapbook digital"
- **Page:** /blog/how-to-make-a-digital-scrapbook (and /es to match)
- **Why:** No backlog item open today (the Spanish-side and virtual-date items wait for 27 and 28 Nov;
  monthiversary-ideas, the best striking-distance page, waits for 27 Nov). Search Console (28 days,
  brand left out): this post at 18.0 for "how to make a digital scrapbook" and 9.0 for "how to do
  digital scrapbooking", never refreshed, and it leads to the Scrapbook template. DataForSEO (US):
  "how to make a digital scrapbook" 170 (KD 8), "how to create a digital scrapbook" 170, "digital
  scrapbook ideas" 140 (KD 4), "what is a digital scrapbook" 110, "digital scrapbooking" 4,400 (KD 15);
  Spain "como hacer un scrapbook" 260 and "scrapbook digital" 140 (KD 0), while "álbum de recortes
  digital", the Spanish keyword, has no measurable searches. The top results are Canva tutorials
  (YouTube, Pinterest), CottageArts and kit shops; the AI overview steps through platform, canvas
  size (12x12 for print), layering with shadows, journaling and export (PDF, PNG, video, print).
  People also ask: best scrapbooking site, who prints 12x12 pages, paper scrapbooks, the cheapest
  way. The post named no tool, no page size, no export and none of those questions.
- **What changed:** Title "How to make a digital scrapbook: 5 steps and page ideas" (Spanish "Cómo
  hacer un scrapbook digital: 5 pasos e ideas", keyword "cómo hacer un scrapbook digital"), new
  descriptions; page size first (12x12 for print, a tall page for a phone), shadows and washi tape, a
  "Canva or Google Slides in four moves" tip, a "Digital scrapbook page ideas" section, video export,
  named tools in the three-ways table, a digital-or-paper paragraph, the templates' one-time
  payment; FAQs on what it is, the best and cheapest way, and printing 12x12 (3,600 px, 8x8 at
  home). Spanish to match. `updated` 2026-11-18.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/how-to-make-a-digital-scrapbook-2026-11-18.json`)
- **Cost:** $0.05 (keyword overviews US and Spain, keyword suggestions, three SERPs with AI overview
  and PAA, one page read that returned nothing); balance $49.21
- **Note:** Second run today (Wednesday; ranks from 16 Nov, so no weekly job). Search Console and the
  sales endpoint both answered. Built pages now sit under `.next/server/app/<currency>/<locale>/blog/`
  (e.g. `eur/en`), not `en/blog/` as PLAYBOOK step 5 says. Also near page one in Search Console:
  "how to write a birthday card for boyfriend" at 8 for what-to-write-in-boyfriends-birthday-card
  ("what to write in boyfriends birthday card" 880, KD 3) and "cute things to tell your girlfriend"
  at 17 (the head phrase 1,900, KD 4): candidates for the next runs.
- **Check on:** 2026-12-05 whether "how to make a digital scrapbook", "digital scrapbook ideas" and
  "scrapbook digital" (Spain) show for the post in Search Console and the rank check

## 2026-11-18: scratch-card-ideas answers "diy scratch card", with the steps, small everyday ideas and two new FAQs
- **Page:** /blog/scratch-card-ideas (and /es to match)
- **Why:** No backlog item open today (the Spanish-side and virtual-date items wait for 27 and 28 Nov).
  Search Console (28 days, brand left out): monthiversary-ideas is the best striking-distance page
  ("monthiversary" 68 impressions at 6.6, 118 in all, 0 clicks) but was touched on 13 Nov, so it
  waits for 27 Nov; "planes para halloween en pareja" (25 at 7.8) is out of season. Close to page
  one: this post was 9 for "scratch card ideas" in the 16 Nov check and 6 on today's US mobile
  search, never refreshed. DataForSEO (US): "scratch card ideas" 90 (KD 26), "scratch off card
  ideas" 90 (KD 0), "diy scratch card" 590 (KD 0, UK 140), "make a scratch card" 110 (UK 110);
  Spain "rasca y gana casero" 50, "como hacer un rasca y gana" 50, "rasca y gana personalizado" 40
  against 10 for "ideas para rasca y gana". The top results are Pinterest pins, printables
  (marysprintables, 123 Homeschool 4 Me) and myscratchoffs.com's guide. The "diy scratch card" AI
  overview gives the paint-and-soap and sticker methods; the "scratch off ideas" one lists love
  coupons, reasons I love you, money or gift-card amounts and trip reveals. People also ask: how to
  make your own, what paint, what to use instead of a coin. The post gave the DIY method in one
  paragraph (and said two or three coats, where its own source says two), no stickers, no everyday
  ideas, and neither the paint nor the coin question.
- **What changed:** Title "Scratch card ideas, and how to make a DIY scratch off card" (Spanish
  "Ideas para rasca y gana y cómo hacer uno casero"), new descriptions with "make your own" and
  "rasca y gana casero/personalizado"; a "small ideas for any day" section (love coupons, reasons,
  money, a lunchbox note); the DIY section is now five steps from 4over4's two pages (2:1 ratio,
  two crossing coats, test a spare card) plus stickers and what to scratch with; FAQs on what
  paint and what to use instead of a coin. Spanish to match. `updated` 2026-11-18.
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/scratch-card-ideas-2026-11-18.json`)
- **Cost:** $0.05 (keyword overviews US, UK and Spain, four SERPs with AI overview and PAA, three
  page reads, one of them a guessed URL that returned nothing); balance $49.36
- **Note:** First run today (Wednesday; ranks from 16 Nov, so no weekly job). Search Console and the
  sales endpoint both answered. 4over4.com doesn't resolve from the cloud; DataForSEO's page reader
  reads it.
- **Check on:** 2026-12-05 whether "scratch card ideas", "diy scratch card" and "rasca y gana
  casero" show for the post in Search Console and the rank check

## 2026-11-17: christmas-letter-to-boyfriend aimed at "christmas love letter", with a funny fourth letter
- **Page:** /blog/christmas-letter-to-boyfriend (and /es to match)
- **Why:** No backlog item open today (the Spanish-side and virtual-date items wait for 27 and 28 Nov;
  monthiversary-ideas, the best striking-distance page, was touched on 13 Nov). Search Console's other
  blog phrase in striking distance, "planes para halloween en pareja" (25 impressions at 7.8), is out
  of season. The 16 Nov rank check had this post at 10 in Spain for "carta de navidad para mi novio",
  and Christmas is five weeks out. DataForSEO (US, informational): "christmas love letter" 1,000 a
  month and 6,600 last December (KD 5), "christmas letter to/for boyfriend" 1,900 each in December
  (KD 0), "what to write in a christmas card to boyfriend" 590, "christmas love letter to boyfriend"
  480; Spain "carta de navidad para mi novio" 140 in December, "frases de navidad para mi novio" 90.
  The top 10s are Pinterest boards, a 2019 TV movie, justmeantforyou.com (a digital-card maker) and
  20-to-61-item letter lists; desktop adds long, cute-and-funny, husband and open-when variants.
  People also ask: what to write on a card for a boyfriend, a Christmas message for a husband, a
  heartfelt letter, romantic Christmas sayings. The post never said "love letter", had no funny
  letter, no husband or open-when route, and no card or how-to-start question.
- **What changed:** Title "Christmas love letter to your boyfriend, with 4 examples", new
  descriptions (Spanish opens with "Carta de Navidad para mi novio"), a cute, funny fourth letter
  with a sincere last line, an open-when way to give it, a husband link, the template paragraph says
  which template is free and which are a one-time payment, FAQs on how to start and what to write in
  the card; Spanish to match. `updated` 2026-11-17.
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/christmas-letter-to-boyfriend-2026-11-17.json`)
- **Cost:** $0.06 (keyword overviews US and Spain, keyword ideas Spain, five SERPs, two page reads
  that returned nothing because the URLs were guessed); balance $49.44
- **Note:** Second run today (Tuesday; ranks from 16 Nov, so no weekly job). Search Console and the
  sales endpoint both answered. justmeantforyou.com ranks for both the English and the Spanish
  phrase with "digital templates for couples": a maker to add to the link-gap list.
- **Check on:** 2026-12-04 whether "christmas love letter", "christmas letter to boyfriend" and
  "carta de navidad para mi novio" show for the post in Search Console and the rank check

## 2026-11-17: 6-month-anniversary-ideas answers "6 month anniversary gift"
- **Page:** /blog/6-month-anniversary-ideas
- **Why:** Next open backlog item. DataForSEO (US): "6 month anniversary gift" 1,600 a month (KD 0,
  UK 480), "gifts for him" 720, "gifts for her" 320, "gift ideas" 320, against 390 for "6 month
  anniversary ideas" (UK 50); Spain's phrasings about 10 each. Search Console: no impressions for
  the post in 28 days. The US top 10s are Pinterest, Reddit, Amazon and 30-55-item gift listicles
  (anniversarygiftsbyyear, giftingdeer, thegiftyak, garlandsandconfetti); the AI overview lists
  photo prints, a memory jar, a treats-and-Polaroids basket, an indoor picnic or stargazing, the
  first date again. People also ask: what to get your partner for 6 months, the 5 gift rule, is 6
  months a milestone, what it's called, the 6-month rule, making it special at home. The post had
  five gift lines and none of those answers.
- **What changed:** Title "6 month anniversary gift and date ideas that don't overdo it" (Spanish
  "Ideas y regalos para celebrar 6 meses de novios sin pasarse"), new descriptions, a gift pick in
  the lead; the gifts section now has lists for him, for her and homemade, a late-planning line and
  the five-gift rule; an at-home line and links to anniversary-ideas-at-home and
  long-distance-anniversary-ideas; FAQs on the milestone, the 6-month rule, the name and what to
  get, with a budget ceiling. Spanish to match. `updated` 2026-11-17.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/6-month-anniversary-ideas-2026-11-17.json`)
- **Cost:** $0.05 (keyword overviews US/UK/Spain, four SERPs with AI overview and PAA); balance $49.60
- **Note:** First run today (Tuesday; ranks from 16 Nov, so no weekly job). Search Console and the
  sales endpoint both answered. Search Console shows /es/blog/halloween-ideas-for-couples at 7.8 to
  14.8 for "planes para halloween en pareja" (81 impressions): worth a look before October 2027.
- **Check on:** 2026-12-04 whether "6 month anniversary gift", "6 month anniversary gifts for him"
  and "6 month anniversary ideas" show for the post in Search Console and the rank check

## 2026-11-16: how-to-apologize-to-your-boyfriend speaks Spain's words, adds attitude, a letter and short texts
- **Page:** /es/blog/how-to-apologize-to-your-boyfriend (and the English to match)
- **Why:** Next open backlog item. Search Console (28 days): the Spanish page had 69 impressions,
  all from Spain, 0 clicks, average 52.8; "como pedir perdon a mi novio por lastimarlo" at 4.9,
  "como pedir perdon a tu novio" 38.8, "como pedirle perdon a tu novio" 27.4, the rest 56 to 99.
  DataForSEO (Spain, informational): "como pedir perdon a mi pareja" 50 a month (KD 47); the novio
  phrasings, "carta para pedir perdon a mi novio" and "frases para pedir perdon a mi novio" about 10
  each. The Spain top 10s are stacks of "frases" and "cartas de perdón por mi actitud"; People also
  ask: por mensaje, qué hacer para pedir perdón a tu pareja, ideas para pedir perdón a un hombre,
  por mi actitud, qué frases usar, cuando le hiciste daño. The post had no attitude case, no letter,
  no short lines and none of those questions in Spain's words.
- **What changed:** Spanish title "Cómo pedir perdón a tu novio: frases, carta y qué evitar", new
  description and keyword ("cómo pedir perdón a mi novio"); headings with "frases" and "por hacerle
  daño". In both languages: a section on apologizing for your attitude, a short apology letter, five
  one-line texts, FAQs on hurting him and on ways to apologize to a man, the "pareja" question, shorter
  leads; Spanish polished (subjunctives, calques). `updated` 2026-11-16.
- **Panel:** 10/10/10 after 4 rounds (`docs/blog/reviews/refresh/how-to-apologize-to-your-boyfriend-2026-11-16.json`)
- **Cost:** $0.04 (keyword overview and ideas for Spain, three Spain SERPs with AI overview and PAA); balance $49.68
- **Note:** Second run today; the Monday jobs ran this morning. Search Console and the sales endpoint
  both answered. keyword_ideas on "pedir perdon a mi novio" returned unrelated Spanish phrases
  (amigo invisible, Reyes Magos): use keyword_overview with a list here too.
- **Check on:** 2026-12-04 whether "como pedir perdon a mi novio", "pedir perdon a mi novio" and
  "...por lastimarlo" moved for /es/blog/how-to-apologize-to-your-boyfriend in Search Console

## 2026-11-16: how-to-write-a-love-letter gets the format, ideas and examples people search
- **Page:** /blog/how-to-write-a-love-letter
- **Why:** Next open backlog item. DataForSEO (US, all informational): "how to write a love letter"
  4,400 a month (KD 1), "love letter ideas" 2,900 (KD 0), "how to end a love letter" 1,900, "how to
  start" and "love letter examples" 1,600 each, "love letter format" 720, "what to write in a love
  letter" 590; UK "how to write a love letter" 590. Spain: "carta de amor" 5,400 (KD 0), "como
  empezar una carta de amor" 260, "cómo escribir una carta de amor" 170. Search Console: no
  impressions for the post in 28 days; not in the US mobile top 30 today. The top 10s are tip lists
  (loverjournal, enotalone, bridesmaidforhire), forums, Pinterest and Adobe/Canva templates; the AI
  overview steps through greeting, memories, hopes and closing. People also ask: is "yours truly"
  flirty, how do you format a love letter, the most beautiful love letter ever written, an example.
  The post had no format, no ideas list, one example and none of those answers.
- **What changed:** Title "How to write a love letter: 5 steps, ideas and examples", new
  description; new sections "Love letter format", "Love letter ideas: what to write about when
  nothing comes" and three short letters (him, her, a crush, linking the boyfriend and girlfriend
  posts); last-line examples, a "Yours truly" row, a decorating line; FAQs on the format, "yours
  truly" and Beethoven's "Immortal Beloved" letter (the length FAQ made way; its section stays).
  Spanish to match ("Las partes de una carta de amor", «Atentamente»). `updated` 2026-11-16.
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/how-to-write-a-love-letter-2026-11-16.json`)
- **Cost:** $0.05 for the change; with the Monday jobs $1.85 in all (rank check $1.48 for 249
  mobile top-30s and ranked_keywords, link prospects $0.31); balance $50.10
- **Weekly jobs:** Rank check (`seo-ranks.md`): 2 of 249 in the top 10 ("scratch card ideas" 9, up
  from 18; "carta de navidad para mi novio" 10 in Spain), 3 in the top 30. Link prospects: 2 new
  (an anniversary-calculator comparison on onlinetoolstore.io, live again; a hands-on review of
  long-distance apps on lyrical-muse.com). Sales endpoint 503 again; Search Console worked.
- **Note:** On mobile, `serp/google/organic/live/regular` returns most organic links as
  google.com/goto redirects: find our site in `breadcrumb` (written into seo-ranks.md).
- **Check on:** 2026-12-04 whether "how to write a love letter", "love letter ideas", "how to end a
  love letter" and "carta de amor" show for the post in Search Console and the rank check

## 2026-11-15: open-when-letter-ideas aimed at "open when letters"
- **Page:** /blog/open-when-letter-ideas
- **Why:** Next open backlog item. DataForSEO (US, all KD 0, informational): "open when letters",
  "open when letter" and "open me when letters" 3,600 a month each, "open when letter ideas" 2,900,
  "open when cards" 480, "for boyfriend" 390, "envelopes" 210, "for best friend" and "long distance"
  140; UK "open when letters" 880, "open when letter ideas" 390; Spain thin. Search Console: only a
  handful of impressions at 68 to 95. The top 10s are Pinterest boards, social accounts, long title-only
  lists and online open-when apps; the AI overview splits emotional support, milestones (birthday,
  graduation, New Year's, anniversary), handmade and digital collections. People also ask: what are
  open when notes, how to do open when letters online, examples for a boyfriend. The post had none
  of the online answer, no boyfriend or best friend letters and no definition.
- **What changed:** Title "Open when letters: ideas by moment, and what to put inside", new
  description; new sections "Open when letters for a boyfriend, girlfriend or best friend" (with a
  quote) and "How to send open when letters online" (one free gift per letter, scheduled ones locked
  behind a countdown); New Year's Eve and graduation letters, a miss-me sample line, FAQs "What are
  open when letters?" and "Can you do open when letters online?". Spanish to match. `updated` 2026-11-15.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/open-when-letter-ideas-2026-11-15.json`)
- **Cost:** $0.09 (keyword overviews US/UK/Spain, keyword ideas and suggestions, four SERPs with AI overview and PAA); balance $51.98
- **Note:** Sales endpoint 503 again; Search Console worked. No weekly job (Sunday; ranks from 13 Nov).
  keyword_ideas and keyword_suggestions on "open when" seeds returned unrelated phrases (business
  letters, store hours): use keyword_overview with a list for this kind of phrase.
- **Check on:** 2026-12-03 whether "open when letters" and "open when letter ideas" show for the post
  in Search Console and the rank check

## 2026-11-15: reasons-why-i-love-you answers "things I love about you"
- **Page:** /blog/reasons-why-i-love-you
- **Why:** Next open backlog item. DataForSEO (US): "100 reasons why i love you" 8,100 a month (KD 0,
  18,100 at its February peak), "reasons why i love you" 5,400 (KD 0), "things i love about you"
  1,600 (KD 0, 5,400 in February), "10" and "50 reasons" 1,000 each, the jar 720, "365 reasons" 480;
  UK 1,600 / 1,600 / 390; Spain "razones por las que te quiero" 390, "cosas que me gustan de ti" 110.
  Search Console: no impressions for the post in 28 days. The top 10s are Tumblr, Reddit, Medium,
  printables, Amazon books and long generic lists; the AI overviews cite Tumblr, Reddit, Medium,
  Zoosk and dateyourspouse. People also ask: 20 reasons, 52 things I love about you, 40 things about
  my husband, what's a good answer to "why do you love me". The post answered none of them and never
  said "things I love about you".
- **What changed:** New section "Things I love about you: for him, for her, or on 52 cards" (the
  difference, him/her/husband/wife, how to make the 52-card deck with a theme per suit), "Ten",
  "Twenty" and "365" in the how-many list, a "Why do you love me?" section with three sample lines,
  two FAQs, new description. Spanish to match ("Cosas que me gustan de ti", "baraja de póker").
  `updated` 2026-11-15.
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/reasons-why-i-love-you-2026-11-15.json`)
- **Cost:** $0.07 (three keyword overviews US/UK/Spain, Spanish keyword ideas, three SERPs with AI overview and PAA); balance $52.36
- **Note:** Sales endpoint answered 503 again; Search Console worked. No weekly job (Sunday; ranks
  section from 13 Nov). Spanish keyword ideas for "razones por las que te quiero" came back as
  celebrity searches: use keyword_overview with a list for Spain.
- **Check on:** 2026-12-03 whether "reasons why i love you", "100 reasons why i love you" and
  "things i love about you" show for the post in Search Console and the rank check

## 2026-11-14: fortune-cookie-messages aimed at "fortune cookie messages"
- **Page:** /blog/fortune-cookie-messages
- **Why:** Next open backlog item. The post targeted "funny fortune cookie messages" (US 390 a month,
  UK 50), while DataForSEO (US) has "fortune cookie sayings" and "fortune cookie quotes" at 2,400
  each, "fortune cookie messages" 1,900 (UK 320), "fortune cookie fortunes" 1,600 and "funny fortune
  cookie sayings" 1,000, all KD 0 to 3 and informational. Spain is thin ("frases galletas de la
  fortuna" 50). Search Console has no impressions for the post yet (published 12 Nov). The top 10s
  are printables, quote lists, a Bored Panda/BuzzFeed-style roundup, a "real history" list and two
  shops; the AI overview splits classic/inspirational from funny fortunes and cites
  fortuneandframe.com, Reddit and BuzzFeed. People also ask: what if there's no message, sayings
  about love, should you tell your fortune, what do you say after reading one. The post had no
  classic fortunes, no love heading under that name and none of those answers. "Custom fortune
  cookie messages" (590) is a shop search: left alone.
- **What changed:** Title "Fortune cookie messages: funny, sweet and classic", keyword "fortune
  cookie messages", new description and lead; new first section "Classic fortune cookie messages and
  quotes" (ten original classic-style lines, kid-safe, one line on the cookies' Japanese-Californian
  origin); "Funny fortune cookie sayings" and "Fortune cookie sayings about love" headings; slip size
  for homemade cookies; FAQs for good messages, the "in bed" joke, telling your fortune and the empty
  cookie. Spanish to match. Linked from good-morning-messages-for-him and open-when-letter-ideas.
  `updated` 2026-11-14.
- **Panel:** 10/10/10 after 3 rounds (`docs/blog/reviews/refresh/fortune-cookie-messages-2026-11-14.json`)
- **Cost:** $0.06 (three keyword overviews US/UK/Spain, four top-30 SERPs with AI overview and PAA); balance $52.43
- **Note:** Sales endpoint answered 503 again; Search Console worked. No weekly job today (Saturday;
  ranks checked 13 Nov).
- **Check on:** 2026-12-01 whether "fortune cookie messages", "fortune cookie sayings" and "funny
  fortune cookie sayings" show for the post in Search Console and the rank check

## 2026-11-14: virtual-date-ideas-long-distance aimed at "long distance date ideas"
- **Page:** /blog/virtual-date-ideas-long-distance
- **Why:** First open backlog item. The post targeted "virtual date ideas for long distance couples"
  (US 70 a month, KD 19), while DataForSEO (US) has "date ideas for long distance" at 5,400 (KD 3),
  "long distance date ideas" 4,400 (KD 3), "virtual date ideas" 1,600 (KD 5), "long distance date
  night ideas" 590; UK 390 / 390 / 140. All informational. Search Console had it barely seen in
  English (position 98 for one variant); the Spanish page sits at 8.5 for "citas virtuales". The top
  10s are numbered listicles (15 to 101 ideas) and Reddit threads; the AI overview leads with surprise
  takeout, synced cooking, Teleparty movie nights, co-op games (It Takes Two, Stardew Valley) and
  virtual escape rooms, citing Reddit, Match, Candle, USU and YouTube Shorts (a place Ethos could
  appear). People also ask: the 777 rule for long distance, how to go on a date with someone long
  distance, what is a virtual date, fun websites for couples to play online. The post answered none
  of them directly and never linked the free games or the /long-distance clock tool.
- **What changed:** Title "Long distance date ideas, sorted by how tired you are", keyword "long
  distance date ideas", new description and lead; the first heading is now the PAA question with a
  short answer; new section "Long distance dates that aren't on a screen" (book club, same sky, date
  in a box, shared playlist, voice-note walk); our three two-phone games, co-op video games, an escape
  room for two and Teleparty added; links to /games and /long-distance; FAQs for the 777 rule, what a
  virtual date is and websites to play on. Spanish to match ("Citas virtuales y planes para parejas a
  distancia"). `updated` 2026-11-14.
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/virtual-date-ideas-long-distance-2026-11-14.json`)
- **Cost:** $0.06 (three keyword overviews US/UK/Spain, four SERPs with AI overview and PAA); balance $52.59
- **Note:** Search Console's sales endpoint answered 503 (not ready); the decision used Search Console
  and DataForSEO only. Desktop SERPs also return google.com redirect links in place of domains now.
- **Check on:** 2026-12-01 whether "long distance date ideas" and "date ideas for long distance" show
  for the post in Search Console and the rank check, and whether "citas virtuales" moved from 8.5

## 2026-11-13: the queue measured and re-ordered by real searches
- **Page:** the queue (`docs/blog/queue.json`)
- **Why:** 25 of its 34 topics had never been measured. DataForSEO, US and Spain (keyword_overview):
  "birthday message for husband" 2,400 a month (KD 3), "what to say when you propose" 1,900 (KD 0),
  "birthday letter to best friend" 880 (KD 0), "birthday message for girlfriend" 720 (KD 0),
  "graduation message for daughter" and "love letter to wife" 590 each, while "what to say to your
  boyfriend when he's stressed" gets 10 (KD 38) and "1 year anniversary message for girlfriend" 30.
  Spain is thin for nearly all of them (best: "preguntas para mi novia" 390, "carta de san valentín
  para mi novio" 140). The top 10s for the four biggest new entries (mobile) are all message and
  letter lists, Reddit threads and how-tos: the searcher wants words to write, which is what the
  posts give. "Countdown until we see each other ideas" had no searches in either language; the
  closest variant, "long distance countdown", has 10.
- **What changed:** Every entry now carries `volume`, `volume_es` and `difficulty`. Birthday message
  for husband and what to say when you propose moved up to sit right after the two love letters
  (ahead of long distance tips, KD 24); the rest follow by searches and difficulty; the Valentine's
  batch stays at the end behind its 6 Dec date, led by "what to write in a valentine's card"
  (3,600). The countdown topic is re-keyed to "long distance countdown" and sits last before it.
- **Panel:** queue only, no post changed, no panel
- **Cost:** $0.05 (two keyword overviews $0.028, four SERPs $0.008, countdown variants $0.012);
  balance $2.97
- **Note:** on `device: mobile` the SERP's organic `domain` and `url` come back as google.com
  redirect links; ask desktop when the domains matter.
- **Check on:** 2026-11-27 whether the blog routine took birthday-message-for-husband and
  what-to-say-when-you-propose next, and by mid-December whether either shows in the rank check

## 2026-11-13: monthiversary-ideas aimed at "monthiversary"
- **Page:** /blog/monthiversary-ideas
- **Why:** Search Console has it at 8.2 for "monthiversary" (33 impressions a week, no clicks).
  DataForSEO, US: "monthiversary" 1,300 a month, difficulty 0, informational; "monthsary" 1,000
  (KD 7); "happy monthiversary" 590 (KD 0); "1 month anniversary ideas" 260 (KD 0); the post's own
  keyword, "monthiversary ideas", only 10. The top 10 are Q&A threads, Reddit and an etymology
  column about what the word means and whether a month counts; the AI overview defines it, names
  monthsary and mensiversary and cites Reddit, Wiktionary and two YouTube Shorts (a place Ethos could
  appear). People also ask: how do you say one month anniversary, what is a 1 month celebration
  called, how often should couples go on dates, what do you call a 3 year anniversary. The post only
  promised ideas.
- **What changed:** Title "Monthiversary: what it means, 12 ideas and what to say", a lead and
  section that define it and its other names (monthsary, mensiversary, why purists object), a
  "1 month anniversary ideas" section, happy monthiversary lines, every PAA question answered
  (two new FAQs). Row 12 became a real plan. Spanish to match. `updated` 2026-11-13.
- **Panel:** 10/10/10 after 2 rounds (`docs/blog/reviews/refresh/monthiversary-ideas-2026-11-13.json`)
- **Cost:** $0.03 (weekly ranks $0.012, SERP $0.002, keyword overview $0.013); balance $4.54
- **Check on:** 2026-11-30 whether "monthiversary" moved from 8.2 onto the top five and got clicks,
  and whether "monthsary" and "happy monthiversary" show up for the post

