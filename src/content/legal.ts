import { CONTRIBUTION_LIMITS, type GiftLocale } from "@/lib/gift/schema";
import { GROUP_RETENTION } from "@/lib/group/limits";
import { BRAND } from "@/config/brand";
import { CHARGED_CURRENCIES, FREE_SAVED_DATES, PRODUCTS, SECOND_GIFT, formatAmount, membershipAmount, type Currency, type MembershipPlan, type ProductId } from "@/lib/pricing/products";
import { CREATOR_COMMISSION_PCT, CREATOR_PAYOUT_MIN_EUR } from "@/lib/commerce/creators";
import { CREATOR_DISCOUNT_PCT } from "@/lib/commerce/creator-price";
import { REGIONAL_PRICE, regionalCountries } from "@/lib/pricing/regional";
import { consentSentence } from "@/lib/stripe/line-items";

/** Whether any country has the regional price (lib/pricing/regional.ts): only then do the documents speak of it. */
const REGIONAL_ON = regionalCountries().length > 0;
/** The day its paragraphs were written; the documents carry it only while they hold them. */
const REGIONAL_WRITTEN = "2026-12-22";

/** Operator of the service — from the Latvian Enterprise Register (Lursoft, reg. no. 40203733943). */
export const LEGAL_ENTITY = {
  name: 'SIA "MIGLAI"',
  shortName: "MIGLAI",
  regNo: "40203733943",
  vat: "LV40203733943",
  address: '"Reķu sala 4", Upesciems, Garkalnes pagasts, Ropažu novads, LV-2137, Latvia',
  country: "Latvia",
  email: BRAND.supportEmail,
  registeredAt: "27 March 2026",
} as const;

/**
 * The day the documents a visitor reads were last changed: 24 Nov 2026, for the two more gifts' paragraphs
 * (always in the terms) and the group cards' (in both documents while group cards are on: GROUP below).
 * The terms and the withdrawal page print it.
 */
export const LEGAL_UPDATED: string = REGIONAL_ON ? REGIONAL_WRITTEN : "2026-12-03";

/**
 * The terms' own date, so the withdrawal page doesn't move when only they change: 1 Jan 2027, for the
 * sentence on copyright notices and repeat infringers (section 13). The copyright page (COPYRIGHT_DOCS)
 * was written the same day. Never earlier than LEGAL_UPDATED.
 */
export const TERMS_UPDATED: string = "2027-01-01";
export const COPYRIGHT_UPDATED: string = "2027-01-01";

/**
 * The privacy policy's own date, so the terms don't move when only it changes: 25 Dec 2026, for the payment numbers kept in the browser
 * (section 12); before that 4 Dec 2026, for the request for a review (REVIEW_LEGAL); before that 27 Nov 2026, for the two unsent-gift emails (UNSENT_LEGAL); before that 25 Nov, for the
 * rooms entry in section 12. Never earlier than LEGAL_UPDATED (it holds the group cards' paragraphs too).
 */
export const PRIVACY_UPDATED: string = "2026-12-25";

/**
 * The box every buyer ticks on Stripe's checkout page, word for word without its link. Terms s.9
 * quotes it from the same function checkout labels the box with, so the two can't drift apart: the
 * law wants the request and the acknowledgement the buyer gave, not a paraphrase of them. Ethos for
 * Two has a box per plan, because each states its own price and how often it renews.
 */
const consent = (locale: GiftLocale) => ({
  unlock: consentSentence("single", locale),
  monthly: consentSentence("membership", locale, { plan: "monthly" }),
  yearly: consentSentence("membership", locale, { plan: "yearly" }),
  pass: consentSentence("pass", locale),
  giftcard: consentSentence("giftcard", locale),
  pair: consentSentence("pair", locale),
});

/** `ids`: an anchor for a paragraph, keyed by the paragraph's own text so later insertions can't move it (the date letter's, for the box's "Privacy" link). */
export type LegalSection = { heading: string; paragraphs: string[]; ids?: Record<string, string> };
export type LegalDoc = { title: string; intro: string; sections: LegalSection[] };

const E = LEGAL_ENTITY;
const B = BRAND.name;

/** Where a currency other than euros is charged (currencyFor in lib/pricing/products.ts). */
const CHARGED_IN: Record<Exclude<Currency, "eur">, Record<GiftLocale, string>> = {
  usd: { en: "in the US", es: "en EE. UU." },
  gbp: { en: "in the UK", es: "en el Reino Unido" },
};
const otherCurrencies = CHARGED_CURRENCIES.filter((c): c is Exclude<Currency, "eur"> => c !== "eur");

/**
 * Prices come from the catalogue, in euros and in every other currency checkout charges (“€9.99
 * ($11.99 in the US, £8.99 in the UK)”), so the terms can never quote a price checkout doesn't
 * charge. With euros alone, just the euro price. "upgrade" is its floor: the real price is per buyer.
 */
const inEach = (amount: (c: Currency) => number, locale: GiftLocale) => {
  const eur = formatAmount(amount("eur"), "eur", locale);
  const others = otherCurrencies.map((c) => `${formatAmount(amount(c), c, locale)} ${CHARGED_IN[c][locale]}`);
  return others.length > 0 ? `${eur} (${others.join(", ")})` : eur;
};
const price = (id: ProductId, locale: GiftLocale) => inEach((c) => PRODUCTS[id].amounts[c], locale);
const P = { en: (id: ProductId) => price(id, "en"), es: (id: ProductId) => price(id, "es") };
/** Ethos for Two's two plans, from the same catalogue its subscriptions are charged from. */
const planPrice = (plan: MembershipPlan, locale: GiftLocale) => inEach((c) => membershipAmount(plan, c), locale);
const M = { en: (plan: MembershipPlan) => planPrice(plan, "en"), es: (plan: MembershipPlan) => planPrice(plan, "es") };
/** The second gift ticked on the pay sheet (SECOND_GIFT), from the catalogue it is charged from. */
const SECOND = { en: inEach((c) => SECOND_GIFT.amounts[c], "en"), es: inEach((c) => SECOND_GIFT.amounts[c], "es") };
/**
 * The regional price (lib/pricing/regional.ts), in the terms and the privacy policy: only while a country
 * has it, so with REGIONAL_PRICE_COUNTRIES unset both are word for word what they were.
 */
const regionalPrices = (locale: GiftLocale): string => {
  const at = (tier: "low" | "mid", id: "single" | "extras") => formatAmount(REGIONAL_PRICE.amounts[tier][id], REGIONAL_PRICE.currency, locale);
  return locale === "es"
    ? `según el país, una plantilla premium ${at("low", "single")} o ${at("mid", "single")}, y «Hazlo especial» ${at("low", "extras")} o ${at("mid", "extras")}`
    : `depending on the country, a premium template ${at("low", "single")} or ${at("mid", "single")}, and “Make it special” ${at("low", "extras")} or ${at("mid", "extras")}`;
};
const REGIONAL = {
  en: {
    terms: `Prices in some countries. In some countries outside the European Union, one gift costs less on our pay sheet: ${regionalPrices("en")}. That price is for people who are in one of those countries when they pay. We check it with the country of your internet connection and your device's time zone: if they don't match, for example because you use a VPN, you see the usual price. It can't be combined with every template, a second gift, two more gifts, a discount code or a personal price. The pay sheet shows your price before you pay, and that is the amount charged.`,
    privacy: "Prices in some countries: if your device's time zone is in a country where one gift costs less, we compare it with the country of your internet connection to know which price to show you. We don't store the time zone. If you pay that price, we record which country's price it was with the payment, and compare it with the country your card was issued in, to see whether the price is used as intended.",
  },
  es: {
    terms: `Precios en algunos países. En algunos países de fuera de la Unión Europea, un regalo cuesta menos en nuestra hoja de pago: ${regionalPrices("es")}. Ese precio es para quienes están en uno de esos países cuando pagan. Lo comprobamos con el país de tu conexión a internet y la zona horaria de tu dispositivo: si no coinciden, por ejemplo porque usas una VPN, ves el precio de siempre. No se puede combinar con todas las plantillas, un segundo regalo, dos regalos más, un código de descuento ni un precio personal. La hoja de pago muestra tu precio antes de pagar, y eso es lo que se cobra.`,
    privacy: "Precios en algunos países: si la zona horaria de tu dispositivo es de un país donde un regalo cuesta menos, la comparamos con el país de tu conexión a internet para saber qué precio mostrarte. No guardamos la zona horaria. Si pagas ese precio, registramos con el pago de qué país era, y lo comparamos con el país en el que se emitió tu tarjeta, para ver si el precio se usa como está previsto.",
  },
};

/** Which currency a buyer is charged in: euros, unless checkout also charges their own. */
const CHARGED = {
  en:
    otherCurrencies.length > 0
      ? `We charge in euros, or in ${otherCurrencies.map((c) => (c === "usd" ? "US dollars if you're in the United States" : "pounds sterling if you're in the United Kingdom")).join(" and in ")}: the currency our site shows you its prices in.`
      : "We charge in euros.",
  es:
    otherCurrencies.length > 0
      ? `Cobramos en euros, o en ${otherCurrencies.map((c) => (c === "usd" ? "dólares estadounidenses si estás en Estados Unidos" : "libras esterlinas si estás en el Reino Unido")).join(" y en ")}: la moneda en la que nuestra web te muestra los precios.`
      : "Cobramos en euros.",
};

/**
 * A group card (src/lib/group), in the terms and the privacy policy. Group cards ship switched off,
 * and a document must not describe, or price, something nobody can buy: these paragraphs are part
 * of the documents only when `legalDocs(true)` is asked for, which the two pages do with the same
 * switch the rest of the site reads (groupGiftsEnabled). Switched off, both documents are word for
 * word what they were. Each paragraph goes into an existing section, so no section is renumbered.
 * LEGAL_UPDATED follows the same switch (above).
 */
const GROUP_STEP = { en: inEach((c) => PRODUCTS.group.amounts[c] - PRODUCTS.single.amounts[c], "en"), es: inEach((c) => PRODUCTS.group.amounts[c] - PRODUCTS.single.amounts[c], "es") };
const GROUP = {
  en: {
    /** Terms 3, Your content. */
    content:
      "Group cards. When you invite people to add to a group card, what they write and the photo they add reach you first: nothing goes into the card until you add it, and you can take it out again. Whatever you add is part of your gift from then on, so this section applies to it like the rest: you choose what goes in, and you answer for it. A person who adds a note keeps their rights in it and gives us the same license, to show it to you and, once you've added it, to whoever opens the card. They can take the note back, from the page they wrote it on, until the card is sent; after that they can ask us to remove it (section 13).",
    /** Terms 6, the price list's last item. */
    price: `; a group card ${P.en("group")}`,
    /** Terms 6, what it is and what it costs. */
    sold: `Group cards. A group card is a gift that people you invite add a note and a photo to, through a link, on a template made for it. Unlocking group cards on one template costs ${P.en("group")}, paid once, when you send your first one, and includes that template. If you already have the template, you pay ${GROUP_STEP.en}. The price is shown before you invite anyone. Up to ${CONTRIBUTION_LIMITS.max} people can add to one card. It has no end date, and neither “Everything” nor Ethos for Two includes it. The people you invite never pay, and we never collect or hold money from them or for you.`,
    /** Terms 13, reporting. */
    report:
      "Group cards. A note or a photo that someone added to a group card can be reported in the same way. The card has a “Report a note” link at its end, the page where people add their note has “Report this page”, and whoever is putting the card together sees “Report” beside each note they are sent.",
    /** Privacy 1. */
    data: "People who add to a group card. If someone sends you a group card's link, you can add your name, a note and, where the card takes them, one photo. You need no account. We store what you add, the notice you agreed to, word for word, and when. Your photo is re-encoded on our servers before it is stored, which removes the location and device details a phone saves in a picture. The person who invited you sees what you added and decides whether it goes into the card; if it does, whoever opens the card sees it. Other people who add a note never see yours before then. If you ask to be emailed the finished card, we also store your email address, a one-way hash of it and the sentence you agreed to. We send one email asking you to confirm the address, which names nobody, and nothing else until you do; then, if your note is in the card, one email with the card's link once it is sent, and we delete your address as that email goes. If your note isn't in the card, no second email comes, and the address is deleted with the note. The confirmation email has a link to never be emailed again, which puts the hash of the address on our unsubscribe list. We don't store your IP address with any of this. Until the card is sent you can take your note back from the page you wrote it on, in the same browser: that browser keeps a random key for each note you added, in its own storage for that page, and sends it to us only when you take the note back. If you have cleared the browser's storage, or once the card is sent, write to us with the card's link. If you start a group card, we also store what you typed for that page: your name as they know you, who the card is for, and the line on what to write.",
    /** Privacy 8, legal bases. */
    basis:
      "Group cards: showing what you add to the person who invited you and, if they add it, to whoever opens the card, and emailing you the finished card: your consent (Art. 6(1)(a)), given with the box and the notice above the button and, for the email, confirmed from your inbox. You can withdraw it by taking your note back or by writing to us; withdrawing doesn't affect what happened before.",
    /**
     * Privacy 11, how long. The numbers are GROUP_RETENTION's (lib/group/limits.ts); legal.test.ts
     * holds the two together. "Within 7 days" is the promise (`sentPromiseDays`); the daily job
     * deletes a day sooner than that (`afterSentDays`), so the sentence is true at any hour.
     */
    kept: `Group cards: a note the person putting the card together turned down or removed, or its writer took back, loses its words, its photo and its address after 24 hours. An email address that was never confirmed: seven days. A confirmed one: deleted as its one email is sent. Every note sent to a card, used or not, is deleted from our records, with any photo still waiting, within ${GROUP_RETENTION.sentPromiseDays} days of the card being sent; if the card was scheduled, a note whose writer confirmed an address is kept until the card opens and that email has gone. For a card that is never sent: ${GROUP_RETENTION.afterClosedDays} days after the date its link was due to close, even if the person putting the card together closed it sooner. What was added to the card is part of the gift from then on, and is kept as the gift is.`,
    /** Privacy 13, after what the export holds. */
    export: " If you have started group cards, the file also lists them and the notes people sent you, without anyone's email address.",
    /** Privacy 14, children. */
    children: "To add a note to a group card you must confirm that you are 16 or older. Don't add photos of children who aren't yours: the person putting the card together decides what goes in, and anyone with the card's link can open it.",
  },
  es: {
    content:
      "Tarjetas en grupo. Cuando invitas a otras personas a añadir algo a una tarjeta en grupo, lo que escriben y la foto que añaden te llegan primero a ti: nada entra en la tarjeta hasta que tú lo añades, y puedes volver a quitarlo. Lo que añades pasa a formar parte de tu regalo, así que esta sección se le aplica como al resto: tú eliges lo que entra y respondes de ello. Quien añade una nota conserva sus derechos sobre ella y nos da la misma licencia, para mostrártela a ti y, una vez la hayas añadido, a quien abra la tarjeta. Puede retirar su nota, desde la página en la que la escribió, hasta que la tarjeta se envíe; después puede pedirnos que la quitemos (sección 13).",
    price: `; una tarjeta en grupo, ${P.es("group")}`,
    sold: `Tarjetas en grupo. Una tarjeta en grupo es un regalo al que las personas que invitas añaden una nota y una foto, mediante un enlace, en una plantilla hecha para ello. Desbloquear las tarjetas en grupo en una plantilla cuesta ${P.es("group")}, en un solo pago, cuando envías la primera, e incluye esa plantilla. Si ya tienes la plantilla, pagas ${GROUP_STEP.es}. El precio se muestra antes de que invites a nadie. En una tarjeta pueden participar hasta ${CONTRIBUTION_LIMITS.max} personas. No tiene fecha de caducidad, y ni «Todo» ni Ethos for Two la incluyen. Las personas a las que invitas no pagan nunca, y nunca recogemos ni guardamos dinero suyo ni para ti.`,
    report:
      "Tarjetas en grupo. Una nota o una foto que alguien haya añadido a una tarjeta en grupo se puede denunciar de la misma manera. La tarjeta tiene al final el enlace «Avisar de una nota», la página en la que se añaden las notas tiene «Denunciar esta página», y quien prepara la tarjeta ve «Denunciar» junto a cada nota que recibe.",
    data: "Quienes añaden algo a una tarjeta en grupo. Si alguien te envía el enlace de una tarjeta en grupo, puedes añadir tu nombre, una nota y, si la tarjeta las admite, una foto. No necesitas cuenta. Guardamos lo que añades, el aviso que aceptaste, palabra por palabra, y cuándo. Tu foto se vuelve a codificar en nuestros servidores antes de guardarla, lo que elimina la ubicación y los datos del dispositivo que un móvil guarda en una imagen. Quien te invitó ve lo que has añadido y decide si entra en la tarjeta; si entra, lo verá quien la abra. Las demás personas que añaden una nota no ven la tuya antes de eso. Si pides que te enviemos la tarjeta terminada, guardamos también tu correo, un hash irreversible de él y la frase que aceptaste. Enviamos un correo para que confirmes la dirección, que no nombra a nadie, y nada más hasta que lo hagas; después, si tu nota va en la tarjeta, un correo con su enlace cuando se envíe, y borramos tu dirección al salir ese correo. Si tu nota no va en la tarjeta, no llega un segundo correo y la dirección se borra con la nota. El correo de confirmación tiene un enlace para que no te escribamos nunca más, que añade el hash de la dirección a nuestra lista de bajas. No guardamos tu dirección IP con nada de esto. Hasta que la tarjeta se envíe puedes retirar tu nota desde la página en la que la escribiste, en el mismo navegador: ese navegador guarda una clave aleatoria por cada nota que añadiste, en su propio almacenamiento para esa página, y solo nos la envía cuando retiras la nota. Si has borrado el almacenamiento del navegador, o una vez enviada la tarjeta, escríbenos con el enlace de la tarjeta. Si eres tú quien empieza una tarjeta en grupo, guardamos también lo que escribes para esa página: tu nombre, tal como te conocen, para quién es la tarjeta y la línea que dice qué escribir.",
    basis:
      "Tarjetas en grupo: mostrar lo que añades a quien te invitó y, si lo añade, a quien abra la tarjeta, y enviarte por correo la tarjeta terminada: tu consentimiento (art. 6.1.a), dado con la casilla y el aviso que hay sobre el botón y, para el correo, confirmado desde tu bandeja de entrada. Puedes retirarlo retirando tu nota o escribiéndonos; retirarlo no afecta a lo ya hecho.",
    kept: `Tarjetas en grupo: una nota que quien prepara la tarjeta rechazó o quitó, o que retiró quien la escribió, pierde su texto, su foto y su dirección a las 24 horas. Una dirección de correo sin confirmar: siete días. Una confirmada: se borra al enviarse su único correo. Todas las notas enviadas a una tarjeta, se usen o no, se borran de nuestros registros, con las fotos que sigan en espera, en los ${GROUP_RETENTION.sentPromiseDays} días siguientes al envío de la tarjeta; si la tarjeta estaba programada, la nota de quien confirmó una dirección se conserva hasta que la tarjeta se abre y ese correo ha salido. Si la tarjeta no llega a enviarse: ${GROUP_RETENTION.afterClosedDays} días después de la fecha en que su enlace debía cerrarse, aunque quien prepara la tarjeta lo cerrase antes. Lo que se añadió a la tarjeta forma parte del regalo desde ese momento y se conserva como el regalo.`,
    export: " Si has empezado tarjetas en grupo, el archivo también las incluye, con las notas que te enviaron, sin el correo de nadie.",
    children: "Para añadir una nota a una tarjeta en grupo debes confirmar que tienes 16 años o más. No añadas fotos de menores que no estén a tu cargo: quien prepara la tarjeta decide lo que entra, y cualquiera que tenga su enlace puede abrirla.",
  },
} as const;

const termsEn = (g: boolean): LegalDoc => ({
  title: "Terms of Service",
  intro: `These terms govern your use of ${B} (the “Service”), operated by ${E.name}, registration number ${E.regNo}, VAT ${E.vat}, ${E.address} (“we”, “us”). They cover every part of the Service: gifts and everything we sell for them, Ethos for Two, the Dates map, plans, trips and the dates you save, reviews, games, reminders, our emails and the creator program. By using the Service, creating an account, publishing a gift, posting a review or making a purchase, you agree to them. Our Privacy Policy explains how we handle personal data. If you don't agree, please don't use the Service.`,
  sections: [
    {
      heading: "1. What the Service is",
      paragraphs: [
        `${B} lets you build a personalized, animated web page (a “gift”) from a template, add your own photos, music, video and words, and share it through a link or QR code. One template, The Letter, can be sent free as a short note (up to 500 characters, without photos). The other templates, and paid extras such as photos, a longer letter, video, voice messages, scheduling, a password and removing the footer, are unlocked with a one-time payment (section 6). A free gift sent before 19 November 2026 keeps the photos it has. A song from Apple Music's catalog is free on every gift (section 3).`,
        `The Service also has free tools for couples: a map of date ideas and places (Dates), plans you can share, trips, long-distance tools, reviews of places, and browser games for two. With a free account you can also save up to ${FREE_SAVED_DATES} dates and trips (section 11). Ethos for Two, a membership for couples, and game packs are sold separately (sections 6 and 7).`,
        "Gifts are web pages. They work in current versions of the common mobile and desktop browsers and need an internet connection. Some templates use sound and, if the person viewing allows it, the microphone (for example to “blow out” candles) or motion sensors.",
      ],
    },
    {
      heading: "2. Who can use the Service, and your account",
      paragraphs: [
        "The Service is for personal, non-commercial use. You must be at least 16 to create an account, post a review or buy anything, and if you are under 18 you need a parent's or guardian's permission to buy. The Service isn't directed at children.",
        "You can sign in with a link or code sent to your email, or with Google (or Apple, where offered). You can also pay without signing in: we then create your account from the email address you give at checkout and add your purchase to it, so make sure that address is right. If an account already exists for that address, the purchase goes to it.",
        "Accounts are personal. Keep access to your email secure and tell us at once if you think someone else has used your account. You're responsible for everything published from your account, including by anyone you let use it.",
      ],
    },
    {
      heading: "3. Your content",
      paragraphs: [
        "You keep every right you have in the photos, video, audio, voice recordings and text you add to a gift or a review (“Your Content”). You give us a worldwide, non-exclusive, royalty-free license to host, store, copy, resize, re-encode, display and transmit Your Content only as needed to run the Service: to show a gift to the people who have its link, to show it to you in your dashboard, and to publish your reviews (section 12). The license ends when you delete the content or your account, except for copies in routine backups until they expire.",
        "You confirm that you own Your Content or have permission to use it, including any music you upload, and that it doesn't infringe anyone's copyright or other rights, or their privacy. Where Your Content shows or names other people, you're responsible for having their permission, and you shouldn't include more of their personal details than a personal gift needs.",
        "Library music in the editor belongs to us and may be used only inside gifts made on the Service. You can also add a song from Apple Music's catalog to any gift, free: the gift shows it beside a “Listen on Apple Music” link to the full song and the credit “Preview courtesy of Apple Music”, and its 30-second preview plays only when the person viewing the gift taps it, once. We don't sell songs or previews. Previews, covers and songs belong to Apple and the rights holders, and song links point to YouTube, Spotify or Apple Music: they play from those services under their terms and may stop working if a provider removes them.",
        "The optional writing helper uses an AI model to suggest drafts from the details you give it. Drafts can be wrong or unsuitable, so read them before you use them. Whatever you publish is Your Content and your responsibility.",
        ...(g ? [GROUP.en.content] : []),
      ],
    },
    {
      heading: "4. Acceptable use",
      paragraphs: [
        "Don't use the Service to publish or send anything unlawful, defamatory, harassing, threatening or hateful; sexually explicit material; anything that sexualises or endangers minors; content that infringes intellectual property or someone's privacy, including other people's photos or personal details shared without their permission; or anything designed to deceive, such as phishing pages, scams or spam dressed up as gifts.",
        "Don't try to break, overload, scrape or reverse-engineer the Service; to get around payment, rate limits or security; to post reviews or reactions automatically; or to access gifts, game rooms, accounts or data that aren't yours. Game room codes are short, so anyone who has one can try to join: don't share them publicly.",
        "If these rules are broken, we may remove content, restrict features, suspend or close accounts, and report illegal content to the authorities where the law requires or allows it. Section 13 explains how, and how you can challenge a decision.",
      ],
    },
    {
      heading: "5. Gifts: links, scheduling, reactions and storage",
      paragraphs: [
        "Anyone who has a published gift's link can open it. Links are hard to guess but not secret: treat them like a private letter you hand to someone. When a link is shared in a messaging app or on a social network, its preview can show the gift's title or the recipient's name.",
        "With an unlock you can add a password, which the recipient needs to open the gift, or schedule a gift: until the time you choose, its link shows a waiting screen with your name and the opening time. You can edit a live gift, and your changes appear at the same link. You can delete a gift at any time: its link stops working at once and its files are removed.",
        "Recipients don't need an account. They can send the sender a reaction: an emoji, with an optional short note and a voice message of up to 20 seconds. Reactions are shown to the gift's sender, who also receives the emoji and the note by email, and to nobody else unless the recipient ticks the box agreeing that we may show the reaction on our site without their name: then, once we have approved it, and unless the sender asks us not to, we may show its emoji and note (never the voice message) on our site. Reactions must follow section 4.",
        "Recipients can also ask us, on the page that “Keep this gift” opens at the end of a gift, to email them the gift's link and, if they choose, to remind them before the sender's birthday, their anniversary or Valentine's Day. We send nothing but one email asking them to confirm their address until they do, and every email after it has a link to stop them.",
        "If you ask us to remind you of a date, such as a birthday, we email you three times before it every year, seven days, two days and one day before, until a gift is made for that day, you tell us “not this year” or you remove the reminder, from your account page or with the links in the emails. If you ask for monthly reminders of the day you got together, we ask you the day before each one whether to remind you, and remind you only if you say yes, until you stop them, from your account page or with the link in any of those emails.",
        "Drafts saved to your account that haven't been edited for 7 days are deleted automatically, with their uploads (a gift unpublished because its payment was refunded or reversed: after 90 days, section 10). The Service isn't a storage or backup service: keep your own copies of the photos, videos and words that matter to you.",
        "We aim to keep gift links working indefinitely, but we can't promise uninterrupted availability. We may take a gift offline if it breaks these terms or the law, if you delete it, if your account is closed, or if the payment that unlocked it is refunded or reversed (section 10). If we ever discontinue the Service, we'll give account holders at least 90 days' notice by email.",
      ],
    },
    {
      heading: "6. What we sell: prices and payment",
      paragraphs: [
        "Everything we sell is paid once, except Ethos for Two, a subscription that renews until you cancel it (section 7). At times we sell Ethos for Two as a one-year pass instead, paid once: our pricing page and Stripe's checkout page always say which one you're buying. Nothing else renews or charges you again unless you choose to buy it again.",
        `Our prices, VAT included: one template ${P.en("single")}; three templates of your choice ${P.en("pick3")}; “Everything” ${P.en("everything")}; “Make it special” ${P.en("extras")}; a note with photos ${P.en("photos")}; Ethos for Two ${M.en("monthly")} a month or ${M.en("yearly")} a year, or, as a one-year pass, ${P.en("pass")} for 365 days; a game pack ${P.en("pack")}${g ? GROUP.en.price : ""}.`,
        "Unlocks: one template, three templates of your choice, or “Everything”, which covers every gift template, including the ones we add later, for as long as we offer gift templates. An unlock covers the templates it names, with all their paid extras and no footer. “Everything” covers gift templates only: it doesn't include game packs, Ethos for Two or anything else we sell separately.",
        "“Make it special”: for The Letter or Constellations, it unlocks that template's paid parts (photos, a longer letter, video, voice messages, scheduling, a password and no footer), exactly as an unlock of that template would.",
        "A note with photos: for The Letter, it lets the short free note carry up to five of your photos. It unlocks nothing else: the note keeps its length limit and the Ethos footer. It has no end date either. If you later buy “Make it special” for the same template, what you paid for the note with photos comes off its price. We may offer it to some visitors and not others while we try it out.",
        ...(g ? [GROUP.en.sold] : []),
        "Game packs: extra rounds and cards for our games, each bought on its own. Ethos for Two: a membership for two people, monthly or yearly, with unlimited saved dates and trips shared between you, every gift template and every game pack, for as long as it runs (section 7). Gift cards: not on sale at the moment (section 8).",
        "Unlocks, “Make it special” and game packs have no end date: they stay on your account for as long as your account exists and we run the Service. They are personal to your account and can't be transferred.",
        "Adding every template at checkout. When you buy one template or “Make it special”, we may offer a box to add every other template for the difference between that price and the price of “Everything”, so that in total you pay exactly the price of “Everything”. It is never ticked for you. If you tick it, your purchase is “Everything”.",
        `A second gift at checkout. When you buy one template, we may offer a box to add a second template, from a few we suggest, for ${SECOND.en}, for a later birthday, anniversary or any other day. It is never ticked for you, it can't be added together with every template, and it is unlocked on your account straight away, exactly like a template bought on its own.`,
        `Two more gifts. Right after you pay for a gift, we may offer you two more gifts for ${P.en("pair")}, paid once. When you come from one of our reminder emails, we may instead offer them with the gift itself, in the same payment, for the gift's price plus ${P.en("pair")}. They are added to your account as two gifts ready to make, on any template, and they don't expire. A gift is used when you send a gift with it on a template your account doesn't already hold: that template is then yours for good, exactly like a template bought on its own. If you haven't used a gift, write to ${E.email} within 30 days of buying them and we refund its price: all of it when neither has been used, half when one of the two has. Bought with a gift in the same payment, it is the two's part of that payment (${P.en("pair")}) that is refunded this way; the gift you paid for with them follows the rules for a template bought on its own. Bought on Stripe's checkout page, you tick the box in section 9, and a gift that has been used can then no longer be cancelled, except as section 10 says for faulty content. Bought with Apple Pay or Google Pay on our page, there is no box to tick, so you keep the 14-day right to withdraw in section 9 even for a gift you have used: write to ${E.email} within 14 days of buying them and we refund the whole price. After those 14 days, the 30 days above still apply to a gift you haven't used.`,
        "Buying on Etsy. Our templates are also sold in our Etsy shop. There, Etsy takes the payment, at the price and with the taxes Etsy shows, under Etsy's own terms, and cancellations and refunds go through Etsy. When you send the gift, you type the Etsy order number on our site: we check with Etsy that the order is paid and what it is for, and it unlocks that template on the account you choose, once for each item bought, exactly like a template bought here. If Etsy cancels or refunds the order, the template is taken back.",
        `Upgrading to Everything. If you're signed in and have already bought single templates, three templates or “Make it special”, you can upgrade to “Everything” for its price minus what you paid us for those, and never less than ${P.en("upgrade")}. The price is worked out and shown before you pay.`,
        `Free replies. When you receive a gift someone paid for, made with one of our paid templates, the “send one back” button at its end lets you make one gift in reply, with the same template, for free. A free reply carries the “${BRAND.watermark.en}” footer and no paid extras; to add extras or remove the footer, you pay the usual price for that template. Each paid gift gives one free reply, only through its button, and a free reply doesn't earn another.`,
        "Personal prices and discount codes. We sometimes email someone a personal price for one gift: a premium template or “Make it special”. It works only through the link in that email, for one purchase, until the time the email gives, and not together with every template or a second gift. The pay sheet shows it as your personal price before you pay, and that is the amount charged. The only discount codes are our creators' (below), typed under “Discount code?” on our pay sheet, never on Stripe's checkout page; the price the pay sheet then shows is the amount charged. A discount code doesn't combine with a personal price.",
        ...(REGIONAL_ON ? [REGIONAL.en.terms] : []),
        `Creators. Some people who post about ${B} are in our creator program: when you buy after typing a creator's discount code on our pay sheet, or after arriving through their personal link (which carries the same code), you get ${CREATOR_DISCOUNT_PCT}% off gifts, “Make it special”, any three templates, every template and game packs, and we pay that creator a commission. The code doesn't apply to Ethos for Two, gift cards, upgrades, a note with photos or two more gifts. A code works only while its creator is in the program. Creators must make clear in their posts that we pay them.`,
        `If you are a creator in the program, we pay you ${CREATOR_COMMISSION_PCT}% of what we receive for each sale made with your code or through your personal link, worked out without VAT and after refunds and chargebacks: a sale that is refunded or reversed earns nothing. For Ethos for Two, only its first payment counts as a sale: renewals earn nothing. We pay monthly, once what you're owed passes €${CREATOR_PAYOUT_MIN_EUR}; smaller amounts carry over to the next month. Only sales with your code or through your personal link count, and your own purchases earn no commission, even through your own link. You must be 18 or over, say in every post that we pay you, and keep to section 4. We may end your place in the program, or ask you to take down a post, if it breaks these terms or the law; commission already earned on genuine sales is still paid. The creator program page, and anything we agree with you by email, set out the rest.`,
        `Prices are shown on our site before you pay. For consumers they are final prices, including VAT where it applies. ${CHARGED.en} If you pay in another currency, Stripe may convert the price at checkout, at its own rate and possibly with a conversion fee: the amount on the Stripe Checkout page, before you confirm, is the amount you pay. Your bank may add its own fees for payments in a foreign currency. If we ever charge you more than the price we showed you, we'll refund the difference.`,
        "How a purchase works: you choose what to buy on our site and go to Stripe Checkout, where you see the final amount, can check or correct your details, or go back, and tick the box described in section 9 before you pay. For Ethos for Two, the page also says, directly above the button, what it renews at, how often and how to cancel. The contract is concluded when Stripe confirms your payment, and we add what you bought to your account straight away (a gift card's code is emailed to you). We email you a confirmation of your purchase (for Ethos for Two, the welcome email), Stripe may send its own receipt, and your purchases are listed on your account page. Payments are processed by Stripe; we never see or store your full card details. The charge appears on your statement with “ETHOS” in its description.",
      ],
    },
    {
      heading: "7. Ethos for Two",
      paragraphs: [
        `Ethos for Two is a membership for two people: you, who pay for it, and one other person you invite. It's a subscription, monthly at ${M.en("monthly")} a month or yearly at ${M.en("yearly")} a year, VAT included, and one payment covers both of you.`,
        "While it runs, it gives both of you unlimited saved dates and trips, shared between you and editable on both your phones; every gift template, with all their paid extras, and every game pack; an email the day before each saved date that has a day; and a way to open a whole date in Apple Maps or Google Maps. We email you an invite link; the other person joins by opening it and signing in to their own account (making one is free).",
        "It renews automatically at the end of each month or year, at the price shown when you subscribed, charged to the payment method you used, until you cancel it. For a yearly membership, we email you a week before each renewal with the date and the amount.",
        "You can cancel at any time from your account page, or from Stripe's billing page, which it opens. Cancelling stops the renewals: the membership keeps running until the end of the month or year you've paid for, then ends, and nothing more is charged. The rest of that period isn't refunded, except under sections 9 and 10. Cancelling isn't withdrawing: section 9 explains your right to withdraw within 14 days.",
        "If a renewal can't be charged, Stripe tries again over the following days and we email you. The membership keeps running for up to 7 days after the end of the period while it tries, and ends if the payment still hasn't gone through. You can switch from monthly to yearly at any time from your account page: the switch is immediate, and what's left of the month you've paid for is taken off the first year. A switch from yearly to monthly takes effect at your renewal: we make it a couple of days before your year ends and take what's left of the year off your first monthly payment, so nothing is lost.",
        "Sharing with your partner. One other account can join your membership. While you share it, each of you can see and edit the other's saved dates and trips, and sees the other's name. Your partner can leave, and you can remove them, at any time from the account page: sharing stops at once, what the membership unlocks goes from their account, each of you keeps the saved dates you made, and your invite link changes so you can invite someone else. If you delete your account, the membership ends for both of you (section 15); if your partner deletes theirs, it stays with you.",
        "Price changes. If we change the price of Ethos for Two, a membership you already have keeps its price until a renewal at least 30 days after we've emailed you about the change, and you can cancel before then without paying anything more. A new price never applies to a period you've already paid for.",
        "When it ends, what it unlocked is no longer available to either of you for new gifts or games. Gifts you published while it ran stay online as they are; to publish new gifts with paid templates or extras, or to change the paid extras of one already published, you need an unlock or Ethos for Two again. Anything either of you bought separately, such as “Everything”, stays yours, and so do your saved dates and trips (section 11). If it is refunded or its payment is reversed, it ends for both of you at once (section 10).",
        `The one-year pass. At times we sell Ethos for Two as a pass instead: ${P.en("pass")}, paid once, for 365 days from the moment your payment is confirmed, with everything listed above. It doesn't renew by itself, and we never charge you again unless you choose to. Fourteen days before it ends, we email the buyer the end date and how to carry on. While the pass is on sale, renewing adds 365 days from the day the current pass ends, at the price shown then, so renewing early loses nothing; if you don't renew, nothing happens and nothing is charged.`,
        "When you subscribe or buy the pass, you ask at checkout for it to start straight away, with the box described in section 9, and you can still withdraw within 14 days. A pass renewal bought before your current pass ends starts only when that pass ends. Memberships bought in our iPhone app are sold and billed by Apple, under its terms: you manage and cancel them in your iPhone's settings, and Apple handles their renewals and refunds. What they include, and sharing with your partner, work as this section describes.",
      ],
    },
    {
      heading: "8. Gift cards",
      paragraphs: [
        "We don't sell gift cards at the moment. This section applies to any gift card code we have issued, and to gift cards we sell in future.",
        "A “Give Everything” gift card is a code we email to the buyer, to pass on however they like. Whoever redeems it on the Service, signed in to their own account, gets “Everything” on that account, as if they had bought it (section 6).",
        "A code can be redeemed once, within 24 months of purchase; after that it expires. It can't be exchanged for cash, resold, split or used towards anything else. An account that already has “Everything” can't redeem it, so the code isn't used up and can be passed on to someone else.",
        "Treat a code like cash: anyone who has it can redeem it. If a code hasn't been redeemed and you think someone else has it, write to us and we can cancel it and send you a new one.",
        "Refunds: you can change your mind within 14 days of buying, as long as the code hasn't been redeemed: we refund you in full and cancel the code. Once it's redeemed, it can't be refunded, except under section 10. A code that expires unused isn't refunded.",
      ],
    },
    {
      heading: "9. Your right of withdrawal (EU and UK consumers)",
      paragraphs: [
        "If you are a consumer in the EU or the UK, you generally have the right to withdraw from a purchase within 14 days of the day you made it, without giving a reason. For Ethos for Two, the 14 days run from the day you subscribe or buy the pass.",
        "Unlocks, “Make it special”, upgrades and game packs are digital content that we supply as soon as your payment is confirmed. Your right of withdrawal ends when supply begins only if all of these apply: before paying, you expressly agreed that we start supplying it straight away, within the 14 days; you acknowledged that you would therefore lose your right of withdrawal; and we confirmed this to you in writing, for example in the purchase confirmation email. In that case you can't withdraw once it is on your account, but your rights if it is faulty (section 10) still apply. Gift cards are different: you keep the right to withdraw for 14 days as long as the code hasn't been redeemed (section 8).",
        "Ethos for Two, whether monthly, yearly or the one-year pass, is a digital service, and you keep the right to withdraw from it within those 14 days. Because you asked for it to start straight away, if you withdraw we refund what you paid minus an amount in proportion to the days it ran until you told us; if you paid without ticking the box, we refund you in full. Cancelling, which stops the renewals (section 7), isn't withdrawing: it keeps your membership until the end of the period you've paid for, and that period isn't refunded.",
        `This is how we ask. On Stripe's checkout page, before you can pay, you tick a box. For unlocks, “Make it special”, upgrades and game packs it reads: “${consent("en").unlock}” For Ethos for Two, monthly: “${consent("en").monthly}” Yearly: “${consent("en").yearly}” As a one-year pass: “${consent("en").pass}” Ticking it is your express request (and, for digital content, your acknowledgement), and your receipt email, or for Ethos for Two the welcome email, repeats it. For a gift card, the box reads: “${consent("en").giftcard}” For two more gifts: “${consent("en").pair}” (with Apple Pay or Google Pay on our page nothing is ticked: you keep the 14-day right to withdraw, even for a gift you have used, and the 30 days in section 6 apply as well).`,
        "If, exceptionally, Stripe's page can't show the box, a notice directly above the Pay or Subscribe button says the same thing instead. Because you haven't ticked anything, that notice doesn't bind you: you keep the right to withdraw for 14 days, as with purchases made before our checkout had the box, and your receipt tells you so. For Ethos for Two, you're then refunded in full.",
        `Wherever you keep the right to withdraw, tell us clearly before the 14 days end: our “Withdraw from a purchase” page, linked in our site's footer and from your account page, opens an email to us with what we need, or you can write to ${E.email} with the email address you paid with and what you bought. You may use this model form, but you don't have to: “To ${E.name}, ${E.address}, ${E.email}: I hereby give notice that I withdraw from my contract for the supply of the following digital content or digital service: [what you bought]. Bought or subscribed on: [date]. Name: [ ]. Email address used for the purchase: [ ]. Date: [ ].”`,
        "We confirm by email that we've received your notice, and refund you within 14 days of receiving it, using the same payment method and at no cost to you: everything you paid or, for Ethos for Two you asked to start straight away, what you paid minus the days it ran. What you bought is removed from your account, and section 10 explains what then happens to gifts that use it. Ethos for Two ends at once for both of you and isn't charged again; if you paid for the days it ran, gifts you published in them stay online.",
      ],
    },
    {
      heading: "10. Faults, refunds and chargebacks",
      paragraphs: [
        `If something you bought, or a gift, doesn't work as described, you have the legal rights that apply to digital content and services: to have it put right or, if we can't do that within a reasonable time, to a price reduction or a refund. Tell us at ${E.email}.`,
        "Our guarantee. On top of those rights, if a gift you paid for won't open or play properly on the recipient's phone or computer and we can't fix it, tell us within 30 days of buying and we'll refund you in full. We also refund a duplicate purchase (for example if you were charged twice, or bought an unlock your account already had). Apart from these, sections 8 and 9 and your legal rights, we don't refund a purchase because you changed your mind.",
        "Refunds go back through Stripe to the payment method you used; when they appear depends on your bank.",
        "When a payment is refunded in full, or reversed by your bank (a chargeback), what it paid for is removed from the account it was added to. For Ethos for Two, a full refund of the period it's in, or a chargeback of any of its payments, ends the membership at once for both of you and stops its renewals; refunding an earlier period changes nothing else. Gifts that need what was removed are unpublished and kept in your drafts for 90 days, and gifts that only paid to remove the footer show it again. If a chargeback is decided in our favour, what it removed comes back by itself and those gifts are published again. Please contact us before disputing a payment: we can usually sort things out faster.",
      ],
    },
    {
      heading: "11. Dates, plans, trips and places",
      paragraphs: [
        "Dates, plans and the long-distance tools are free and are for information and inspiration only. Place information comes from OpenStreetMap (map tiles from OpenFreeMap, details from Nominatim and Overpass), forecasts and sunset times from Open-Meteo, and photographs from Wikimedia Commons, credited to their authors. It is made by others and can be incomplete, out of date or wrong, especially opening hours, prices, accessibility and whether a place is still open at all.",
        `Saved dates and trips. Planning a date and sending it as a link needs no account, and the plan stays in your browser. To keep one, you can save it to your account: a free account keeps up to ${FREE_SAVED_DATES} saved dates and trips, and with Ethos for Two there's no limit (section 7). If a membership ends, nothing is deleted: the ${FREE_SAVED_DATES} changed most recently stay editable, and the others stay readable until you delete some or have Ethos for Two again. We never delete a saved date or trip unless you do, or you delete your account. With Ethos for Two you get an email the day before each saved date that has a day, and you can turn it off for each date.`,
        "Always check with the venue before you go, and use your own judgment about safety, weather, travel and local rules. We don't run, inspect or endorse any venue, we don't take bookings, and we aren't a party to anything you arrange with a venue or anyone else. To the extent the law allows, we aren't responsible for venues, their services, events or bookings, or for what happens on a date.",
        "Links from a place (directions, photos and reviews, Tripadvisor, Google, Yelp, a venue's website) open other services under their own terms. Where we show a rating from Tripadvisor or Google, it is theirs, shown with their name and a link to the source; we don't control or check it.",
        "Affiliate links. Some links are affiliate links, such as the buttons to search flights, tickets or car hire for a trip, which go to partners' sites through Travelpayouts, an affiliate network. If you book or buy through one, the partner may pay us a commission; it costs you nothing extra and doesn't change the price. We say so beside these links, and links inside a gift never carry one. A booking is a contract between you and the partner, under its terms: we don't sell travel, aren't a party to the booking and can't handle changes or refunds for it.",
        "How places are ordered: by our “date score”, which weighs distance from the point searched, the kind of place and its cuisine, how complete its map entry is (for example whether it lists a website or opening hours), whether it is a chain or takeaway-only, the star ratings couples have given it on the Service (weighted so that a handful of reviews can't dominate) and whether a real photograph of it exists. You can also sort by rating, distance or cost. No one pays for a place's position.",
      ],
    },
    {
      heading: "12. Reviews",
      paragraphs: [
        "If you're signed in, you can review a place: stars, what it cost for two, the occasion and a short text. You can post one review per place and edit or delete it at any time. Reviews are public: anyone can read them, shown with your first name (or “Somebody” if your profile has no name).",
        "Review rules: write only about a place you have been to, honestly and from your own experience. No defamation or false statements of fact about a venue or a person; no insults, hate or harassment; no personal details of other people, such as staff names or contact details; no advertising or self-promotion; no reviews of your own business or a competitor's, and none written in exchange for money, discounts or other benefits; nothing illegal.",
        "We don't check that reviewers have visited a place. To keep reviews genuine we require an account, allow one review per person per place, limit how often reviews can be posted, and remove reviews we find to be fake. Links and phone numbers are removed from review text automatically, and text written in capitals is changed to lower case. Every published review counts towards a place's rating; we don't pay for reviews and don't remove them for being negative.",
        "By posting a review you give us a worldwide, non-exclusive, royalty-free license to publish it with your first name on the Service, and to count it in ratings and rankings, for as long as it is published. We may remove or restrict a review that breaks these rules or the law. Anyone can report a review (section 13).",
      ],
    },
    {
      heading: "13. Reporting illegal content, and how we moderate",
      paragraphs: [
        `Point of contact. Our single point of contact under the EU Digital Services Act, for users as well as for authorities, the European Commission and the European Board for Digital Services, is ${E.email}. You can write to us in English, Spanish or Latvian.`,
        `Reporting content. If you believe a gift, review, reaction or anything else on the Service is illegal or breaks these terms, email ${E.email} with: the link to the gift, or to the place and the review concerned; why you believe it is illegal or breaks our rules; your name and email address (not needed if you are reporting child sexual abuse material); and a statement that you believe in good faith that your report is accurate and complete. Rights holders can send copyright notices the same way: our Copyright page (${BRAND.domain}/legal/copyright) says what a notice needs and how to answer one. We close the accounts of people who repeatedly infringe copyright.`,
        ...(g ? [GROUP.en.report] : []),
        "What happens next. We confirm that we've received your report, review the content without undue delay, carefully and objectively, and tell you what we decided and how you can challenge it. Decisions are made by a person, not by an automated system. If content suggests a threat to someone's life or safety, we inform the authorities.",
        "If we act on your content or account. We don't review gifts or reviews before they're published, and we have no general obligation to monitor them. If we remove or restrict your content, or suspend or close your account, we'll tell you (if we have your email address) what we did and for how long, why (the law or the rule in these terms), whether it followed a report, and how you can challenge it, unless the law stops us.",
        `Challenging a decision. Within six months you can ask us to review any moderation decision, whether you posted the content or reported it, by replying to our message or writing to ${E.email}. We'll look at it again, reverse it if it was wrong and tell you the result. You can also go to court. We may stop handling reports from someone who repeatedly sends clearly unfounded ones, and suspend accounts that repeatedly post clearly illegal content.`,
      ],
    },
    {
      heading: "14. Our intellectual property",
      paragraphs: [
        `The Service, its templates, animations, code, design, brand, illustrations and library music belong to ${E.name} or its licensors. Publishing a gift doesn't give you any ownership of a template. You may not copy templates, or resell or sublicense access to the Service. The “${BRAND.watermark.en}” footer on free gifts and free replies may be removed only by unlocking the template.`,
        "You may not use an automated tool, including an AI system, a scraper or a bot, or have one used for you, to copy, extract or reproduce the Service's templates, animations, design, code, text or other content; to work out how they are built; or to build, train or improve a product or service that competes with the Service or imitates it. We reserve our rights against text and data mining of the Service under Article 4(3) of Directive (EU) 2019/790. Search engines and AI assistants may read our public pages to list them in results, to answer a question about Ethos and to link to us; nothing more is allowed by that.",
        "Map data is © OpenStreetMap contributors and available under the Open Database License; photographs of places belong to their authors and are used under the licenses shown with them.",
      ],
    },
    {
      heading: "15. Ending the relationship",
      paragraphs: [
        "You can delete individual gifts at any time, and your account from your account page. Deleting your account deletes your gifts, uploads, reactions, reviews, reminders, saved dates and trips, and unlocks at once (backup copies expire within 30 days) and can't be undone. It also cancels, at once, an Ethos for Two subscription you pay for on our site, without refunding the time left; if you subscribed in our iPhone app, cancel it in your iPhone's settings first, since only Apple can. What you bought isn't refunded when you delete your account, except where section 8, 9 or 10 applies. A record of each purchase is kept, no longer linked to you, for as long as tax law requires (see our Privacy Policy).",
        "We may suspend or close an account that seriously or repeatedly breaks these terms or the law, or where we must to protect the Service or other people. Where reasonable we'll warn you first, and we'll tell you why as section 13 describes.",
      ],
    },
    {
      heading: "16. Warranties and liability",
      paragraphs: [
        "We provide the Service with reasonable skill and care, and what you pay for will match its description. Beyond that and your statutory rights, we give no other promises: in particular, we don't guarantee that the Service will always be available or error-free, and the free parts of the Service are provided as they are.",
        "Nothing in these terms excludes or limits our liability for death or personal injury caused by our negligence, for fraud, for damage we cause intentionally or through gross negligence, for your statutory rights as a consumer, or for anything else that can't be excluded or limited under the law that applies to you.",
        "Subject to that, we aren't liable for loss that wasn't reasonably foreseeable when you used the Service, for business losses (the Service is for personal use), or for loss you could reasonably have avoided, for example by keeping copies of your own photos and words. For any other claim connected to the Service, our total liability to you is limited to €100 or the amount you paid us in the 12 months before the claim arose, whichever is higher.",
      ],
    },
    {
      heading: "17. Changes to the Service and to these terms",
      paragraphs: [
        "We may change, add or retire templates and features for valid reasons, such as security, legal requirements, keeping the Service running or improving it. When we improve a template, gifts made with it show the improved version. If we retire a template, we stop offering it for new gifts, and gifts already published with it keep working. If a change affects your access to, or use of, something you paid for in more than a minor way, we'll tell you in advance, and you can end the contract for it free of charge within 30 days and get a proportionate refund.",
        "We may update these terms. We'll email account holders about material changes at least 14 days before they take effect; if you don't agree, you can stop using the Service and delete your account before then. If you keep using the Service after that date, the new terms apply. Changes never take away rights you already have for purchases you've made.",
      ],
    },
    {
      heading: "18. Governing law, complaints and disputes",
      paragraphs: [
        "These terms are governed by the laws of the Republic of Latvia. If you are a consumer, this doesn't take away the protection of the mandatory law of the country where you live. You can bring a claim in the courts of Latvia or of the country where you live, and we can bring a claim against you only in the courts of the country where you live. If you are not a consumer, the courts of Latvia have exclusive jurisdiction.",
        `If something goes wrong, please write to us first at ${E.email}: we aim to reply within 14 days. If we can't resolve your complaint, you can contact the Consumer Rights Protection Centre of Latvia (Patērētāju tiesību aizsardzības centrs, PTAC, ptac.gov.lv), or the consumer authority or out-of-court dispute resolution body in your own country. For cross-border complaints within the EU, the European Consumer Centre in your country can help.`,
      ],
    },
    {
      heading: "19. General",
      paragraphs: [
        "If a court finds part of these terms invalid, the rest still applies. If we don't enforce a right straight away, we haven't given it up. We may transfer the Service and these terms to another company that takes it over, as long as your rights aren't reduced; we'll tell you, and you can end the contract if you don't agree. These terms and the purchase process are available in English and Spanish. The current version is always on this page, and your purchases are recorded on your account page.",
      ],
    },
    {
      heading: "20. Contact",
      paragraphs: [`${E.name} · Reg. no. ${E.regNo} · VAT ${E.vat} · ${E.address} · ${E.email}`],
    },
  ],
});

const termsEs = (g: boolean): LegalDoc => ({
  title: "Términos del servicio",
  intro: `Estos términos regulan el uso de ${B} (el «Servicio»), operado por ${E.name}, número de registro ${E.regNo}, IVA ${E.vat}, ${E.address.replace("Latvia", "Letonia")} («nosotros»). Cubren todas las partes del Servicio: los regalos y todo lo que vendemos para ellos, Ethos for Two, el mapa de Citas, los planes, los viajes y las citas que guardas, las reseñas, los juegos, los recordatorios, nuestros correos y el programa de creadores. Al usar el Servicio, crear una cuenta, publicar un regalo o una reseña, o realizar una compra, los aceptas. Nuestra Política de privacidad explica cómo tratamos los datos personales. Si no estás de acuerdo, por favor no uses el Servicio.`,
  sections: [
    {
      heading: "1. Qué es el Servicio",
      paragraphs: [
        `${B} te permite crear una página web personalizada y animada (un «regalo») a partir de una plantilla, añadir tus fotos, música, vídeo y palabras, y compartirla mediante un enlace o un código QR. Una plantilla, La carta, puede enviarse gratis como nota corta (hasta 500 caracteres, sin fotos). Las demás plantillas, y extras de pago como las fotos, una carta más larga, vídeo, mensajes de voz, la programación, una contraseña o quitar el pie, se desbloquean con un pago único (sección 6). Un regalo gratuito enviado antes del 19 de noviembre de 2026 conserva las fotos que tiene. Una canción del catálogo de Apple Music es gratis en todos los regalos (sección 3).`,
        `El Servicio incluye además herramientas gratuitas para parejas: un mapa de ideas y sitios para citas (Citas), planes que puedes compartir, viajes, herramientas para parejas a distancia, reseñas de sitios y juegos para dos en el navegador. Con una cuenta gratuita también puedes guardar hasta ${FREE_SAVED_DATES} citas y viajes (sección 11). Ethos for Two, una suscripción para parejas, y los packs de juegos se venden aparte (secciones 6 y 7).`,
        "Los regalos son páginas web. Funcionan en las versiones actuales de los navegadores habituales de móvil y ordenador y necesitan conexión a internet. Algunas plantillas usan sonido y, si quien las ve lo permite, el micrófono (por ejemplo, para «soplar» las velas) o los sensores de movimiento.",
      ],
    },
    {
      heading: "2. Quién puede usar el Servicio y tu cuenta",
      paragraphs: [
        "El Servicio es para uso personal y no comercial. Debes tener al menos 16 años para crear una cuenta, publicar una reseña o comprar, y si tienes menos de 18 necesitas el permiso de tu madre, tu padre o tu tutor para comprar. El Servicio no está dirigido a menores.",
        "Puedes iniciar sesión con un enlace o un código que te enviamos por correo, o con Google (o Apple, cuando esté disponible). También puedes pagar sin iniciar sesión: en ese caso creamos tu cuenta con el correo que indiques al pagar y añadimos la compra a ella, así que asegúrate de que el correo es correcto. Si ya existe una cuenta con ese correo, la compra va a esa cuenta.",
        "Las cuentas son personales. Protege el acceso a tu correo y avísanos de inmediato si crees que otra persona ha usado tu cuenta. Eres responsable de todo lo que se publique desde tu cuenta, incluido lo que publique cualquier persona a la que dejes usarla.",
      ],
    },
    {
      heading: "3. Tu contenido",
      paragraphs: [
        "Conservas todos los derechos que tengas sobre las fotos, el vídeo, el audio, las grabaciones de voz y los textos que añadas a un regalo o a una reseña («Tu Contenido»). Nos concedes una licencia mundial, no exclusiva y gratuita para alojar, almacenar, copiar, redimensionar, recodificar, mostrar y transmitir Tu Contenido solo en la medida necesaria para prestar el Servicio: para mostrar un regalo a quienes tengan su enlace, para mostrártelo en tu panel y para publicar tus reseñas (sección 12). La licencia termina cuando borras el contenido o tu cuenta, salvo por las copias de seguridad rutinarias, hasta que caduquen.",
        "Confirmas que eres titular de Tu Contenido o tienes permiso para usarlo, incluida cualquier música que subas, y que no vulnera los derechos de autor ni otros derechos de nadie, ni su privacidad. Si Tu Contenido muestra o menciona a otras personas, eres responsable de contar con su permiso, y no debes incluir más datos suyos de los que necesita un regalo personal.",
        "La música de biblioteca del editor es nuestra y solo puede usarse dentro de los regalos creados en el Servicio. También puedes añadir gratis a cualquier regalo una canción del catálogo de Apple Music: el regalo la muestra junto a un enlace «Escúchala en Apple Music» a la canción completa y el crédito «Avance por cortesía de Apple Music», y su avance de 30 segundos solo suena cuando quien ve el regalo lo toca, y una sola vez. No vendemos canciones ni avances. Los avances, las portadas y las canciones pertenecen a Apple y a los titulares de los derechos, y los enlaces a canciones llevan a YouTube, Spotify o Apple Music: se reproducen desde esos servicios según sus condiciones y pueden dejar de funcionar si el proveedor los retira.",
        "El asistente de escritura opcional usa un modelo de IA para proponerte borradores a partir de los datos que le das. Los borradores pueden ser incorrectos o inadecuados, así que léelos antes de usarlos. Lo que publiques es Tu Contenido y es responsabilidad tuya.",
        ...(g ? [GROUP.es.content] : []),
      ],
    },
    {
      heading: "4. Uso aceptable",
      paragraphs: [
        "No uses el Servicio para publicar ni enviar nada ilegal, difamatorio, acosador, amenazante o de odio; material sexualmente explícito; nada que sexualice o ponga en peligro a menores; contenido que infrinja la propiedad intelectual o la privacidad de alguien, incluidas fotos o datos personales de otras personas compartidos sin su permiso; ni nada pensado para engañar, como páginas de phishing, estafas o spam disfrazados de regalo.",
        "No intentes romper, sobrecargar, extraer datos de forma masiva ni hacer ingeniería inversa del Servicio; saltarte el pago, los límites de uso o la seguridad; publicar reseñas o reacciones de forma automatizada; ni acceder a regalos, salas de juego, cuentas o datos que no son tuyos. Los códigos de las salas de juego son cortos, así que cualquiera que tenga uno puede intentar entrar: no los compartas en público.",
        "Si se incumplen estas normas, podemos retirar contenido, limitar funciones, suspender o cerrar cuentas y comunicar el contenido ilegal a las autoridades cuando la ley lo exija o lo permita. La sección 13 explica cómo lo hacemos y cómo puedes impugnar una decisión.",
      ],
    },
    {
      heading: "5. Regalos: enlaces, programación, reacciones y almacenamiento",
      paragraphs: [
        "Cualquiera que tenga el enlace de un regalo publicado puede abrirlo. Los enlaces son difíciles de adivinar, pero no secretos: trátalos como una carta privada que entregas en mano. Cuando se comparte un enlace en una app de mensajería o en una red social, la vista previa puede mostrar el título del regalo o el nombre del destinatario.",
        "Con un desbloqueo puedes añadir una contraseña, que el destinatario necesitará para abrir el regalo, o programarlo: hasta la hora que elijas, el enlace muestra una pantalla de espera con tu nombre y la hora de apertura. Puedes editar un regalo publicado y los cambios aparecen en el mismo enlace. Puedes borrar un regalo en cualquier momento: el enlace deja de funcionar al instante y se eliminan sus archivos.",
        "Los destinatarios no necesitan cuenta. Pueden enviar una reacción al remitente: un emoji y, si quieren, una nota breve y un mensaje de voz de hasta 20 segundos. Las reacciones las ve el remitente del regalo, que además recibe por correo el emoji y la nota, y nadie más, salvo que el destinatario marque la casilla aceptando que podamos mostrar la reacción en nuestra web sin su nombre: entonces, una vez aprobada por nosotros, y salvo que el remitente nos pida que no, podemos mostrar su emoji y su nota (nunca el mensaje de voz) en nuestra web. Las reacciones deben respetar la sección 4.",
        "Los destinatarios también pueden pedirnos, en la página que abre «Guardar este regalo» al final de un regalo, que les enviemos por correo el enlace del regalo y, si quieren, que les avisemos antes del cumpleaños del remitente, de su aniversario o de San Valentín. Hasta que confirmen su dirección no enviamos nada más que un correo pidiéndoles que lo hagan, y cada correo posterior trae un enlace para dejar de recibirlos.",
        "Si nos pides que te recordemos una fecha, como un cumpleaños, te escribimos tres veces cada año antes de esa fecha: 7 días, 2 días y 1 día antes, hasta que se haga un regalo para ese día, nos digas «este año no» o quites el recordatorio, desde la página de tu cuenta o con los enlaces de los correos. Si pides recordatorios cada mes del día en que empezasteis, el día antes de cada uno te preguntamos si quieres que te lo recordemos, y solo te lo recordamos si dices que sí, hasta que los detengas, desde la página de tu cuenta o con el enlace de cualquiera de esos correos.",
        "Los borradores guardados en tu cuenta que no se editan durante 7 días se borran automáticamente, junto con sus archivos (un regalo despublicado porque su pago se reembolsó o se revirtió: a los 90 días, sección 10). El Servicio no es un servicio de almacenamiento ni de copias de seguridad: guarda tus propias copias de las fotos, los vídeos y las palabras que te importan.",
        "Nuestro objetivo es que los enlaces funcionen indefinidamente, pero no podemos prometer disponibilidad ininterrumpida. Podemos retirar un regalo si incumple estos términos o la ley, si lo borras, si se cierra tu cuenta o si se reembolsa o se revierte el pago que lo desbloqueó (sección 10). Si alguna vez dejamos de ofrecer el Servicio, avisaremos por correo a los titulares de cuentas con al menos 90 días de antelación.",
      ],
    },
    {
      heading: "6. Qué vendemos: precios y pago",
      paragraphs: [
        "Todo lo que vendemos se paga una sola vez, salvo Ethos for Two, una suscripción que se renueva hasta que la cancelas (sección 7). En algunos periodos vendemos Ethos for Two como un pase de un año, en un solo pago: nuestra página de precios y la página de pago de Stripe siempre indican cuál de los dos estás comprando. Nada más se renueva ni se te vuelve a cobrar salvo que decidas comprarlo de nuevo.",
        `Nuestros precios, con el IVA incluido: una plantilla, ${P.es("single")}; tres plantillas a tu elección, ${P.es("pick3")}; «Todo», ${P.es("everything")}; «Hazlo especial», ${P.es("extras")}; una nota con fotos, ${P.es("photos")}; Ethos for Two, ${M.es("monthly")} al mes o ${M.es("yearly")} al año o, como pase de un año, ${P.es("pass")} por 365 días; un pack de juegos, ${P.es("pack")}${g ? GROUP.es.price : ""}.`,
        "Desbloqueos: una plantilla, tres plantillas a tu elección o «Todo», que incluye todas las plantillas de regalo, también las que añadamos más adelante, mientras ofrezcamos plantillas de regalo. Cada desbloqueo cubre las plantillas indicadas, con todos sus extras de pago y sin el pie. «Todo» cubre solo las plantillas de regalo: no incluye los packs de juegos, Ethos for Two ni nada más que vendamos por separado.",
        "«Hazlo especial»: para La carta o Constelaciones, desbloquea las partes de pago de esa plantilla (las fotos, una carta más larga, vídeo, mensajes de voz, la programación, una contraseña y quitar el pie), igual que lo haría un desbloqueo de esa plantilla.",
        "Una nota con fotos: para La carta, permite que la nota corta gratuita lleve hasta cinco de tus fotos. No desbloquea nada más: la nota mantiene su límite de longitud y el pie de Ethos. Tampoco caduca. Si más adelante compras «Hazlo especial» para la misma plantilla, lo que pagaste por la nota con fotos se descuenta de su precio. Puede que la ofrezcamos a unos visitantes y a otros no mientras la probamos.",
        ...(g ? [GROUP.es.sold] : []),
        "Packs de juegos: rondas y cartas extra para nuestros juegos; cada pack se compra por separado. Ethos for Two: una suscripción para dos personas, mensual o anual, con citas y viajes guardados sin límite y compartidos entre los dos, todas las plantillas de regalo y todos los packs de juegos, mientras esté activa (sección 7). Tarjetas regalo: ahora mismo no están a la venta (sección 8).",
        "Los desbloqueos, «Hazlo especial» y los packs de juegos no caducan: permanecen en tu cuenta mientras exista tu cuenta y mantengamos el Servicio. Son personales e intransferibles.",
        "Añadir todas las plantillas al pagar. Cuando compras una plantilla o «Hazlo especial», puede que te ofrezcamos una casilla para añadir todas las demás plantillas por la diferencia entre ese precio y el de «Todo», de modo que en total pagues exactamente el precio de «Todo». Nunca está marcada de antemano. Si la marcas, tu compra es «Todo».",
        `Un segundo regalo al pagar. Cuando compras una plantilla, puede que te ofrezcamos una casilla para añadir una segunda plantilla, entre unas pocas que te sugerimos, por ${SECOND.es}, para otro cumpleaños, un aniversario o cualquier otro día. Nunca está marcada de antemano, no se puede añadir junto con todas las plantillas y se desbloquea en tu cuenta al momento, igual que una plantilla comprada por separado.`,
        `Dos regalos más. Justo después de pagar un regalo, puede que te ofrezcamos dos regalos más por ${P.es("pair")}, en un solo pago. Si llegas desde uno de nuestros correos de recordatorio, puede que te los ofrezcamos con el propio regalo, en el mismo pago, por el precio del regalo más ${P.es("pair")}. Se añaden a tu cuenta como dos regalos listos para hacer, con cualquier plantilla, y no caducan. Un regalo se usa cuando envías con él un regalo en una plantilla que tu cuenta aún no tiene: esa plantilla pasa a ser tuya para siempre, igual que una plantilla comprada por separado. Si no has usado un regalo, escríbenos a ${E.email} en los 30 días siguientes a la compra y te devolvemos su precio: todo si no has usado ninguno, la mitad si ya has usado uno de los dos. Si los compraste con un regalo en el mismo pago, lo que se devuelve así es la parte de los dos (${P.es("pair")}); el regalo que pagaste con ellos sigue las reglas de una plantilla comprada por separado. Si los compras en la página de pago de Stripe, marcas la casilla de la sección 9, y un regalo ya usado deja de poder cancelarse, salvo en lo que prevé la sección 10 para el contenido defectuoso. Si los compras con Apple Pay o Google Pay en nuestra página, no hay casilla que marcar, así que conservas el derecho de desistimiento de 14 días de la sección 9 aunque ya hayas usado un regalo: escríbenos a ${E.email} en los 14 días siguientes a la compra y te devolvemos el precio entero. Pasados esos 14 días, siguen valiendo los 30 días de arriba para un regalo que no hayas usado.`,
        "Comprar en Etsy. Nuestras plantillas también se venden en nuestra tienda de Etsy. Allí cobra Etsy, al precio y con los impuestos que muestra Etsy, según sus propias condiciones, y las cancelaciones y los reembolsos se gestionan a través de Etsy. Al enviar el regalo, escribes en nuestra web el número de pedido de Etsy: comprobamos con Etsy que el pedido está pagado y para qué es, y desbloquea esa plantilla en la cuenta que elijas, una vez por cada artículo comprado, igual que una plantilla comprada aquí. Si Etsy cancela o reembolsa el pedido, la plantilla se retira.",
        `Pasar a Todo. Si has iniciado sesión y ya compraste plantillas sueltas, tres plantillas o «Hazlo especial», puedes pasar a «Todo» por su precio menos lo que nos pagaste por esas compras, y nunca por menos de ${P.es("upgrade")}. El precio se calcula y se muestra antes de pagar.`,
        `Respuestas gratis. Cuando recibes un regalo que alguien ha pagado, hecho con una de nuestras plantillas de pago, el botón para devolver el detalle que aparece al final te permite hacer un regalo de respuesta con la misma plantilla, gratis. La respuesta gratuita lleva el pie «${BRAND.watermark.es}» y ningún extra de pago; si quieres añadir extras o quitar el pie, pagas el precio habitual de esa plantilla. Cada regalo pagado da para una respuesta gratuita, solo a través de su botón, y una respuesta gratuita no da para otra.`,
        "Precios personales y códigos de descuento. A veces enviamos a alguien por correo un precio personal para un regalo: una plantilla premium o «Hazlo especial». Solo sirve con el enlace de ese correo, para una compra, hasta la hora que indica el correo, y no junto con todas las plantillas ni con un segundo regalo. La hoja de pago lo muestra como tu precio personal antes de pagar, y eso es lo que se cobra. Los únicos códigos de descuento son los de nuestros creadores (abajo), que se escriben en «¿Código de descuento?» en nuestra hoja de pago, nunca en la página de pago de Stripe; el precio que la hoja muestra entonces es lo que se cobra. Un código de descuento no se combina con un precio personal.",
        ...(REGIONAL_ON ? [REGIONAL.es.terms] : []),
        `Creadores. Algunas personas que publican sobre ${B} forman parte de nuestro programa de creadores: si compras después de escribir el código de descuento de un creador en nuestra hoja de pago, o después de llegar a través de su enlace personal (que lleva el mismo código), tienes un ${CREATOR_DISCOUNT_PCT} % de descuento en regalos, «Hazlo especial», tres plantillas, todas las plantillas y packs de juegos, y le pagamos una comisión a ese creador. El código no se aplica a Ethos for Two, a las tarjetas regalo, a las mejoras, a la nota con fotos ni a los dos regalos más. Un código solo funciona mientras su creador siga en el programa. Los creadores deben dejar claro en sus publicaciones que les pagamos.`,
        `Si eres creador del programa, te pagamos el ${CREATOR_COMMISSION_PCT} % de lo que recibimos por cada venta hecha con tu código o a través de tu enlace personal, calculado sin el IVA y descontando reembolsos y contracargos: una venta que se reembolsa o se revierte no genera comisión. En Ethos for Two solo cuenta como venta su primer pago: las renovaciones no generan comisión. Pagamos cada mes, cuando lo que se te debe supera los ${CREATOR_PAYOUT_MIN_EUR} €; las cantidades menores se suman al mes siguiente. Solo cuentan las ventas hechas con tu código o a través de tu enlace personal, y tus propias compras no generan comisión, aunque las hagas con tu propio enlace. Debes tener 18 años o más, decir en cada publicación que te pagamos y respetar la sección 4. Podemos sacarte del programa, o pedirte que retires una publicación, si incumple estos términos o la ley; la comisión ya generada por ventas auténticas se paga igualmente. La página del programa de creadores, y lo que acordemos contigo por correo, establecen el resto.`,
        `Los precios se muestran en nuestra web antes de pagar. Para los consumidores son precios finales, con el IVA incluido cuando corresponde. ${CHARGED.es} Si pagas en otra moneda, Stripe puede convertir el precio al pagar, a su propio tipo de cambio y quizá con una comisión de conversión: el importe que aparece en la página de pago de Stripe, antes de confirmar, es el que pagas. Tu banco puede cobrar sus propias comisiones por pagos en moneda extranjera. Si alguna vez te cobramos más que el precio que te mostramos, te devolveremos la diferencia.`,
        "Cómo funciona una compra: eliges qué comprar en nuestra web y pasas a la página de pago de Stripe (Stripe Checkout), donde ves el importe final, puedes revisar o corregir tus datos, o volver atrás, y marcas la casilla que describe la sección 9 antes de pagar. En Ethos for Two, la página indica además, justo encima del botón, por cuánto se renueva, cada cuánto y cómo cancelarla. El contrato se celebra cuando Stripe confirma el pago, y añadimos lo que has comprado a tu cuenta en ese mismo momento (el código de una tarjeta regalo te lo enviamos por correo). Te enviamos por correo una confirmación de la compra (en Ethos for Two, el correo de bienvenida), Stripe puede enviarte su propio recibo y tus compras aparecen en la página de tu cuenta. Los pagos los procesa Stripe; nunca vemos ni guardamos los datos completos de tu tarjeta. El cargo aparece en tu extracto con «ETHOS» en la descripción.",
      ],
    },
    {
      heading: "7. Ethos for Two",
      paragraphs: [
        `Ethos for Two es una suscripción para dos personas: tú, que la pagas, y otra persona a la que invitas. Puede ser mensual, por ${M.es("monthly")} al mes, o anual, por ${M.es("yearly")} al año, con el IVA incluido, y un solo pago cubre a los dos.`,
        "Mientras está activa, os da a los dos citas y viajes guardados sin límite, compartidos entre los dos y editables desde vuestros dos móviles; todas las plantillas de regalo, con todos sus extras de pago, y todos los packs de juegos; un correo el día antes de cada cita guardada que tenga fecha; y la opción de abrir una cita entera en Apple Maps o Google Maps. Te enviamos por correo un enlace de invitación; la otra persona se une abriéndolo e iniciando sesión en su propia cuenta (crearla es gratis).",
        "Se renueva automáticamente al final de cada mes o de cada año, al precio que se mostraba cuando te suscribiste y con cargo al medio de pago que usaste, hasta que la canceles. En la suscripción anual te escribimos una semana antes de cada renovación con la fecha y el importe.",
        "Puedes cancelarla en cualquier momento desde la página de tu cuenta, o desde la página de facturación de Stripe que se abre desde ella. Cancelar detiene las renovaciones: la suscripción sigue activa hasta el final del mes o del año que has pagado, después termina y no se cobra nada más. El resto de ese periodo no se reembolsa, salvo según las secciones 9 y 10. Cancelar no es desistir: la sección 9 explica tu derecho a desistir en un plazo de 14 días.",
        "Si no se puede cobrar una renovación, Stripe vuelve a intentarlo durante los días siguientes y te avisamos por correo. La suscripción sigue activa hasta 7 días después del final del periodo mientras lo intenta, y termina si el pago sigue sin completarse. Puedes pasar de mensual a anual cuando quieras desde la página de tu cuenta: el cambio es inmediato y lo que queda del mes que has pagado se descuenta del primer año. El paso de anual a mensual se hace en la renovación: lo hacemos un par de días antes de que termine tu año y descontamos lo que queda de él de tu primer pago mensual, así que no pierdes nada.",
        "Compartirla con tu pareja. Otra cuenta puede unirse a tu suscripción. Mientras la compartís, cada uno puede ver y editar las citas y los viajes guardados del otro, y ve su nombre. Tu pareja puede salir, y tú puedes quitarla, en cualquier momento desde la página de la cuenta: se deja de compartir al instante, lo que desbloquea la suscripción se retira de su cuenta, cada uno conserva las citas que guardó y tu enlace de invitación cambia, para que puedas invitar a otra persona. Si eliminas tu cuenta, la suscripción termina para los dos (sección 15); si tu pareja elimina la suya, sigue contigo.",
        "Cambios de precio. Si cambiamos el precio de Ethos for Two, una suscripción que ya tienes mantiene su precio hasta una renovación que llegue al menos 30 días después de que te lo hayamos comunicado por correo, y puedes cancelarla antes sin pagar nada más. Un precio nuevo nunca se aplica a un periodo que ya has pagado.",
        "Cuando termina, lo que desbloqueaba deja de estar disponible para los dos en regalos y juegos nuevos. Los regalos que publicasteis mientras estaba activa siguen en línea tal cual; para publicar regalos nuevos con plantillas o extras de pago, o para cambiar los extras de pago de uno ya publicado, hace falta un desbloqueo o volver a tener Ethos for Two. Lo que cualquiera de los dos haya comprado por separado, como «Todo», sigue siendo suyo, y también vuestras citas y viajes guardados (sección 11). Si se reembolsa o su pago se revierte, termina para los dos en ese momento (sección 10).",
        `El pase de un año. En algunos periodos vendemos Ethos for Two como un pase: ${P.es("pass")}, en un solo pago, durante 365 días desde que se confirma el pago, con todo lo anterior. No se renueva solo y nunca te volvemos a cobrar salvo que tú lo decidas. Catorce días antes de que termine, escribimos a quien lo compró con la fecha de fin y cómo seguir. Mientras el pase esté a la venta, al renovarlo se suman 365 días desde el día en que termina el pase actual, al precio que se muestre entonces, así que renovar antes no te hace perder nada; si no lo renuevas, no pasa nada y no se cobra nada.`,
        "Al suscribirte o comprar el pase, pides en el pago que empiece de inmediato, con la casilla que describe la sección 9, y aun así puedes desistir en un plazo de 14 días. Una renovación del pase comprada antes de que termine tu pase actual solo empieza cuando ese pase termina. Las suscripciones compradas en nuestra app para iPhone las vende y las cobra Apple, según sus condiciones: se gestionan y se cancelan en los ajustes de tu iPhone, y Apple se encarga de sus renovaciones y reembolsos. Lo que incluyen, y compartirlas con tu pareja, funciona como describe esta sección.",
      ],
    },
    {
      heading: "8. Tarjetas regalo",
      paragraphs: [
        "Ahora mismo no vendemos tarjetas regalo. Esta sección se aplica a cualquier código de tarjeta regalo que hayamos emitido y a las tarjetas regalo que vendamos en el futuro.",
        "Una tarjeta regalo «Regálalo todo» es un código que enviamos por correo a quien la compra, para que lo entregue como quiera. Quien lo canjee en el Servicio, con la sesión iniciada en su propia cuenta, recibe «Todo» en esa cuenta, como si lo hubiera comprado (sección 6).",
        "Un código puede canjearse una sola vez, en un plazo de 24 meses desde la compra; después caduca. No puede canjearse por dinero, revenderse, dividirse ni usarse para ninguna otra cosa. Una cuenta que ya tiene «Todo» no puede canjearlo, así que el código no se gasta y se puede regalar a otra persona.",
        "Trata el código como si fuera dinero: cualquiera que lo tenga puede canjearlo. Si un código no se ha canjeado y crees que otra persona lo tiene, escríbenos y podremos anularlo y enviarte uno nuevo.",
        "Reembolsos: puedes cambiar de opinión en un plazo de 14 días desde la compra, siempre que el código no se haya canjeado: te devolvemos el importe íntegro y anulamos el código. Una vez canjeado no se reembolsa, salvo según la sección 10. Un código que caduca sin usarse no se reembolsa.",
      ],
    },
    {
      heading: "9. Tu derecho de desistimiento (consumidores de la UE y del Reino Unido)",
      paragraphs: [
        "Si eres consumidor en la UE o en el Reino Unido, por lo general tienes derecho a desistir de una compra en un plazo de 14 días desde el día en que la hiciste, sin dar ninguna explicación. En Ethos for Two, los 14 días cuentan desde el día en que te suscribes o compras el pase.",
        "Los desbloqueos, «Hazlo especial», el paso a «Todo» y los packs de juegos son contenido digital que suministramos en cuanto se confirma el pago. Tu derecho de desistimiento termina al empezar el suministro solo si se cumple todo lo siguiente: antes de pagar, aceptaste expresamente que empezáramos a suministrarlo de inmediato, dentro de los 14 días; reconociste que por ello perderías tu derecho de desistimiento; y te lo confirmamos por escrito, por ejemplo en el correo de confirmación de la compra. En ese caso no puedes desistir una vez que está en tu cuenta, pero conservas tus derechos si es defectuoso (sección 10). Las tarjetas regalo son distintas: conservas el derecho de desistimiento durante 14 días mientras el código no se haya canjeado (sección 8).",
        "Ethos for Two, ya sea mensual, anual o el pase de un año, es un servicio digital, y conservas el derecho a desistir de él dentro de esos 14 días. Como pediste que empezara de inmediato, si desistes te devolvemos lo que pagaste menos un importe proporcional a los días que estuvo activo hasta que nos lo comunicaste; si pagaste sin marcar la casilla, te devolvemos el importe íntegro. Cancelar, que detiene las renovaciones (sección 7), no es desistir: conservas la suscripción hasta el final del periodo que has pagado, y ese periodo no se reembolsa.",
        `Así lo pedimos. En la página de pago de Stripe, antes de poder pagar, marcas una casilla. En los desbloqueos, «Hazlo especial», el paso a «Todo» y los packs de juegos dice: «${consent("es").unlock}» En Ethos for Two, mensual: «${consent("es").monthly}» Anual: «${consent("es").yearly}» Como pase de un año: «${consent("es").pass}» Marcarla es tu solicitud expresa (y, en el contenido digital, tu reconocimiento), y el correo con el recibo, o en Ethos for Two el de bienvenida, lo repite. En una tarjeta regalo, la casilla dice: «${consent("es").giftcard}» En dos regalos más: «${consent("es").pair}» (con Apple Pay o Google Pay en nuestra página no se marca nada: conservas el derecho de desistimiento de 14 días, aunque ya hayas usado un regalo, y además se aplican los 30 días de la sección 6).`,
        "Si, de forma excepcional, la página de Stripe no puede mostrar la casilla, un aviso justo encima del botón de pagar o de suscribirse dice lo mismo en su lugar. Como no has marcado nada, ese aviso no te obliga: conservas el derecho a desistir durante 14 días, igual que en las compras hechas antes de que nuestra página de pago tuviera la casilla, y tu recibo te lo indica. En Ethos for Two, te devolvemos entonces el importe íntegro.",
        `Siempre que conserves el derecho de desistimiento, comunícanoslo de forma clara antes de que terminen los 14 días: nuestra página «Desistir de una compra», enlazada en el pie de nuestra web y desde la página de tu cuenta, abre un correo para nosotros con lo que necesitamos, o puedes escribir a ${E.email} con el correo con el que pagaste y lo que compraste. Puedes usar este modelo de formulario, aunque no es obligatorio: «A la atención de ${E.name}, ${E.address.replace("Latvia", "Letonia")}, ${E.email}: por la presente le comunico que desisto de mi contrato de suministro del siguiente contenido o servicio digital: [lo que compraste]. Comprado o suscrito el: [fecha]. Nombre: [ ]. Correo usado en la compra: [ ]. Fecha: [ ].»`,
        "Te confirmamos por correo que hemos recibido tu comunicación y te hacemos el reembolso en un plazo de 14 días desde que la recibamos, con el mismo medio de pago y sin ningún coste para ti: todo lo que pagaste o, en Ethos for Two si pediste que empezara de inmediato, lo que pagaste menos los días que estuvo activo. Retiramos de tu cuenta lo que compraste, y la sección 10 explica qué pasa entonces con los regalos que lo usan. Ethos for Two termina en ese momento para los dos y no se vuelve a cobrar; si pagaste por los días que estuvo activo, los regalos que publicasteis en esos días siguen en línea.",
      ],
    },
    {
      heading: "10. Defectos, reembolsos y contracargos",
      paragraphs: [
        `Si algo que has comprado, o un regalo, no funciona como se describe, tienes los derechos legales que corresponden al contenido y los servicios digitales: que se ponga en conformidad o, si no podemos hacerlo en un plazo razonable, una reducción del precio o el reembolso. Escríbenos a ${E.email}.`,
        "Nuestra garantía. Además de esos derechos, si un regalo que has pagado no se abre o no se reproduce bien en el móvil o el ordenador de quien lo recibe y no podemos arreglarlo, avísanos en los 30 días siguientes a la compra y te devolvemos el importe íntegro. También reembolsamos una compra duplicada (por ejemplo, si se te cobró dos veces o compraste un desbloqueo que tu cuenta ya tenía). Fuera de estos casos, de las secciones 8 y 9 y de tus derechos legales, no reembolsamos una compra porque hayas cambiado de opinión.",
        "Los reembolsos se hacen a través de Stripe al medio de pago que usaste; cuándo aparecen depende de tu banco.",
        "Cuando un pago se reembolsa por completo, o tu banco lo revierte (un contracargo), lo que pagaba se retira de la cuenta a la que se añadió. En Ethos for Two, el reembolso completo del periodo en curso, o un contracargo de cualquiera de sus pagos, pone fin a la suscripción para los dos en ese momento y detiene sus renovaciones; reembolsar un periodo anterior no cambia nada más. Los regalos que necesitan lo retirado se despublican y se guardan en tus borradores durante 90 días, y los que solo pagaban por quitar el pie vuelven a mostrarlo. Si un contracargo se resuelve a nuestro favor, lo que retiró vuelve solo y esos regalos se publican de nuevo. Contacta con nosotros antes de impugnar un pago: normalmente podemos solucionarlo antes.",
      ],
    },
    {
      heading: "11. Citas, planes, viajes y sitios",
      paragraphs: [
        "Citas, los planes y las herramientas a distancia son gratuitos y sirven solo como información e inspiración. La información de los sitios procede de OpenStreetMap (teselas del mapa de OpenFreeMap, detalles de Nominatim y Overpass); la previsión y la hora de la puesta de sol, de Open-Meteo; y las fotografías, de Wikimedia Commons, con el crédito de sus autores. La elaboran otros y puede estar incompleta, desactualizada o equivocada, sobre todo en cuanto a horarios, precios, accesibilidad y si un sitio sigue abierto.",
        `Citas y viajes guardados. Planear una cita y enviarla como enlace no requiere cuenta, y el plan se queda en tu navegador. Si quieres conservarlo, puedes guardarlo en tu cuenta: una cuenta gratuita guarda hasta ${FREE_SAVED_DATES} citas y viajes, y con Ethos for Two no hay límite (sección 7). Si una suscripción termina, no se borra nada: las ${FREE_SAVED_DATES} que se cambiaron más recientemente siguen siendo editables, y las demás se pueden seguir consultando hasta que borres algunas o vuelvas a tener Ethos for Two. Nunca borramos una cita o un viaje guardado salvo que lo hagas tú o elimines tu cuenta. Con Ethos for Two recibes un correo el día antes de cada cita guardada que tenga fecha, y puedes desactivarlo en cada cita.`,
        "Consulta siempre con el local antes de ir y usa tu propio criterio en cuanto a seguridad, tiempo, desplazamientos y normas locales. No gestionamos, inspeccionamos ni avalamos ningún local, no hacemos reservas y no somos parte de nada que acuerdes con un local o con otra persona. En la medida en que la ley lo permita, no respondemos de los locales, sus servicios, eventos o reservas, ni de lo que ocurra en una cita.",
        "Los enlaces de un sitio (cómo llegar, fotos y reseñas, Tripadvisor, Google, Yelp, la web del local) abren otros servicios sujetos a sus propias condiciones. Cuando mostramos una valoración de Tripadvisor o de Google, es suya, se muestra con su nombre y un enlace a la fuente, y no la controlamos ni la comprobamos.",
        "Enlaces de afiliado. Algunos enlaces son de afiliado, como los botones para buscar vuelos, entradas o alquiler de coches para un viaje, que llevan a webs de socios a través de Travelpayouts, una red de afiliación. Si reservas o compras a través de uno, puede que el socio nos pague una comisión; no te cuesta nada más ni cambia el precio. Lo indicamos junto a esos enlaces, y los enlaces que hay dentro de un regalo nunca son de afiliado. La reserva es un contrato entre tú y el socio, según sus condiciones: no vendemos viajes, no somos parte de la reserva y no podemos gestionar cambios ni reembolsos de ella.",
        "Cómo se ordenan los sitios: por nuestra «puntuación para citas», que tiene en cuenta la distancia al punto buscado, el tipo de sitio y su cocina, lo completa que está su ficha en el mapa (por ejemplo, si indica web u horario), si es una cadena o solo para llevar, las estrellas que le han dado las parejas en el Servicio (ponderadas para que unas pocas reseñas no pesen demasiado) y si existe una fotografía real del sitio. También puedes ordenar por valoración, distancia o precio. Nadie paga por la posición de un sitio.",
      ],
    },
    {
      heading: "12. Reseñas",
      paragraphs: [
        "Si has iniciado sesión, puedes reseñar un sitio: estrellas, lo que costó para dos, la ocasión y un texto breve. Puedes publicar una reseña por sitio y editarla o borrarla cuando quieras. Las reseñas son públicas: cualquiera puede leerlas, junto con tu nombre de pila (o «Alguien» si tu perfil no tiene nombre).",
        "Normas de las reseñas: escribe solo sobre sitios en los que hayas estado, con honestidad y desde tu propia experiencia. Nada de difamación ni de afirmaciones falsas sobre un local o una persona; nada de insultos, odio o acoso; ningún dato personal de otras personas, como nombres del personal o datos de contacto; nada de publicidad ni autopromoción; ninguna reseña de tu propio negocio o de la competencia, ni reseñas a cambio de dinero, descuentos u otras ventajas; nada ilegal.",
        "No comprobamos que quien reseña haya visitado el sitio. Para que las reseñas sean auténticas exigimos una cuenta, permitimos una reseña por persona y sitio, limitamos la frecuencia de publicación y retiramos las reseñas que resulten falsas. Los enlaces y los números de teléfono se eliminan automáticamente del texto, y el texto escrito en mayúsculas se pasa a minúsculas. Todas las reseñas publicadas cuentan para la valoración de un sitio; no pagamos por reseñas ni las retiramos por ser negativas.",
        "Al publicar una reseña nos concedes una licencia mundial, no exclusiva y gratuita para publicarla con tu nombre de pila en el Servicio y contarla en valoraciones y clasificaciones mientras siga publicada. Podemos retirar o limitar una reseña que incumpla estas normas o la ley. Cualquiera puede denunciar una reseña (sección 13).",
      ],
    },
    {
      heading: "13. Denuncia de contenido ilegal y cómo moderamos",
      paragraphs: [
        `Punto de contacto. Nuestro punto único de contacto según el Reglamento de Servicios Digitales de la UE, tanto para usuarios como para las autoridades, la Comisión Europea y la Junta Europea de Servicios Digitales, es ${E.email}. Puedes escribirnos en inglés, español o letón.`,
        `Cómo denunciar contenido. Si crees que un regalo, una reseña, una reacción o cualquier otro contenido del Servicio es ilegal o incumple estos términos, escribe a ${E.email} indicando: el enlace al regalo, o al sitio y la reseña en cuestión; por qué crees que es ilegal o incumple nuestras normas; tu nombre y tu correo (no hacen falta si denuncias material de abuso sexual infantil); y una declaración de que crees de buena fe que tu denuncia es exacta y completa. Los titulares de derechos pueden enviar por la misma vía sus avisos sobre derechos de autor: nuestra página de derechos de autor (${BRAND.domain}/es/legal/copyright) explica qué debe incluir un aviso y cómo responder a uno. Cerramos las cuentas de quienes infringen derechos de autor de forma reiterada.`,
        ...(g ? [GROUP.es.report] : []),
        "Qué pasa después. Te confirmamos que hemos recibido la denuncia, revisamos el contenido sin demoras indebidas, con diligencia y objetividad, y te comunicamos lo que hemos decidido y cómo puedes impugnarlo. Las decisiones las toma una persona, no un sistema automatizado. Si un contenido hace pensar que la vida o la seguridad de alguien corre peligro, avisamos a las autoridades.",
        "Si actuamos sobre tu contenido o tu cuenta. No revisamos los regalos ni las reseñas antes de que se publiquen y no tenemos una obligación general de supervisarlos. Si retiramos o limitamos tu contenido, o suspendemos o cerramos tu cuenta, te diremos (si tenemos tu correo) qué hemos hecho y durante cuánto tiempo, por qué (la ley o la norma de estos términos), si fue a raíz de una denuncia y cómo puedes impugnarlo, salvo que la ley nos lo impida.",
        `Cómo impugnar una decisión. En un plazo de seis meses puedes pedirnos que revisemos cualquier decisión de moderación, tanto si publicaste el contenido como si lo denunciaste, respondiendo a nuestro mensaje o escribiendo a ${E.email}. Lo volveremos a estudiar, lo corregiremos si nos equivocamos y te diremos el resultado. También puedes acudir a los tribunales. Podemos dejar de tramitar las denuncias de quien envíe repetidamente denuncias manifiestamente infundadas y suspender las cuentas que publiquen repetidamente contenido manifiestamente ilegal.`,
      ],
    },
    {
      heading: "14. Nuestra propiedad intelectual",
      paragraphs: [
        `El Servicio, sus plantillas, animaciones, código, diseño, marca, ilustraciones y música de biblioteca pertenecen a ${E.name} o a sus licenciantes. Publicar un regalo no te da ninguna propiedad sobre una plantilla. No puedes copiar plantillas ni revender o sublicenciar el acceso al Servicio. El pie «${BRAND.watermark.es}» de los regalos gratuitos y de las respuestas gratuitas solo puede quitarse desbloqueando la plantilla.`,
        "No puedes usar una herramienta automatizada, incluido un sistema de IA, un programa de extracción de datos o un bot, ni hacer que alguien la use por ti, para copiar, extraer o reproducir las plantillas, las animaciones, el diseño, el código, los textos u otro contenido del Servicio; para averiguar cómo están hechos; ni para crear, entrenar o mejorar un producto o servicio que compita con el Servicio o lo imite. Nos reservamos nuestros derechos frente a la minería de textos y datos del Servicio conforme al artículo 4.3 de la Directiva (UE) 2019/790. Los buscadores y los asistentes de IA pueden leer nuestras páginas públicas para mostrarlas en sus resultados, responder a una pregunta sobre Ethos y enlazarnos; eso no permite nada más.",
        "Los datos del mapa son © colaboradores de OpenStreetMap y están disponibles bajo la Open Database License; las fotografías de los sitios pertenecen a sus autores y se usan con las licencias que las acompañan.",
      ],
    },
    {
      heading: "15. Fin de la relación",
      paragraphs: [
        "Puedes borrar regalos concretos en cualquier momento, y tu cuenta desde la página de tu cuenta. Al eliminar tu cuenta se borran de inmediato tus regalos, archivos, reacciones, reseñas, recordatorios, citas y viajes guardados y desbloqueos (las copias de seguridad caducan en un plazo de 30 días), y no se puede deshacer. También se cancela en ese momento la suscripción a Ethos for Two que pagues en nuestra web, sin reembolsar el tiempo que quede; si te suscribiste en nuestra app para iPhone, cancélala antes en los ajustes de tu iPhone, porque solo Apple puede hacerlo. Lo que hayas comprado no se reembolsa al eliminar la cuenta, salvo en los casos de las secciones 8, 9 y 10. Conservamos un registro de cada compra, ya sin vincularlo a ti, durante el tiempo que exige la normativa fiscal (consulta nuestra Política de privacidad).",
        "Podemos suspender o cerrar una cuenta que incumpla estos términos o la ley de forma grave o reiterada, o cuando sea necesario para proteger el Servicio o a otras personas. Cuando sea razonable te avisaremos antes, y te explicaremos el motivo como se indica en la sección 13.",
      ],
    },
    {
      heading: "16. Garantías y responsabilidad",
      paragraphs: [
        "Prestamos el Servicio con una diligencia y un cuidado razonables, y lo que pagas se corresponderá con su descripción. Aparte de eso y de tus derechos legales, no damos otras garantías: en particular, no garantizamos que el Servicio esté siempre disponible o sin errores, y las partes gratuitas del Servicio se ofrecen tal cual.",
        "Nada en estos términos excluye ni limita nuestra responsabilidad por muerte o daños personales causados por nuestra negligencia, por fraude, por daños causados de forma intencionada o por negligencia grave, por tus derechos legales como consumidor ni por nada que no pueda excluirse o limitarse según la ley que te sea aplicable.",
        "Con esa salvedad, no respondemos de pérdidas que no fueran razonablemente previsibles cuando usaste el Servicio, de pérdidas empresariales (el Servicio es para uso personal) ni de pérdidas que podrías haber evitado razonablemente, por ejemplo guardando copias de tus propias fotos y textos. Para cualquier otra reclamación relacionada con el Servicio, nuestra responsabilidad total frente a ti se limita a 100 € o al importe que nos hayas pagado en los 12 meses anteriores a la reclamación, lo que sea mayor.",
      ],
    },
    {
      heading: "17. Cambios en el Servicio y en estos términos",
      paragraphs: [
        "Podemos cambiar, añadir o retirar plantillas y funciones por motivos válidos, como la seguridad, requisitos legales, el mantenimiento del Servicio o su mejora. Cuando mejoramos una plantilla, los regalos creados con ella muestran la versión mejorada. Si retiramos una plantilla, dejamos de ofrecerla para regalos nuevos, y los regalos ya publicados con ella siguen funcionando. Si un cambio afecta de forma no menor a tu acceso o al uso de algo que has pagado, te avisaremos con antelación y podrás resolver el contrato sobre ello sin coste en un plazo de 30 días y recibir un reembolso proporcional.",
        "Podemos actualizar estos términos. Avisaremos por correo a los titulares de cuentas de los cambios relevantes con al menos 14 días de antelación; si no estás de acuerdo, puedes dejar de usar el Servicio y eliminar tu cuenta antes de esa fecha. Si sigues usando el Servicio después, se aplicarán los nuevos términos. Los cambios nunca te quitan derechos que ya tengas por compras realizadas.",
      ],
    },
    {
      heading: "18. Ley aplicable, reclamaciones y conflictos",
      paragraphs: [
        "Estos términos se rigen por las leyes de la República de Letonia. Si eres consumidor, esto no te priva de la protección de las normas imperativas del país en el que resides. Puedes presentar una reclamación ante los tribunales de Letonia o del país en el que resides, y nosotros solo podemos demandarte ante los tribunales del país en el que resides. Si no eres consumidor, los tribunales de Letonia tienen competencia exclusiva.",
        `Si algo va mal, escríbenos primero a ${E.email}: intentamos responder en un plazo de 14 días. Si no conseguimos resolver tu reclamación, puedes dirigirte al Centro de Protección de los Derechos del Consumidor de Letonia (Patērētāju tiesību aizsardzības centrs, PTAC, ptac.gov.lv) o a la autoridad de consumo o al organismo de resolución extrajudicial de conflictos de tu país. Para reclamaciones transfronterizas dentro de la UE, puede ayudarte el Centro Europeo del Consumidor de tu país.`,
      ],
    },
    {
      heading: "19. Disposiciones generales",
      paragraphs: [
        "Si un tribunal declara nula una parte de estos términos, el resto sigue siendo válido. Si no ejercemos un derecho de inmediato, no renunciamos a él. Podemos transferir el Servicio y estos términos a otra empresa que se haga cargo de él, siempre que no se reduzcan tus derechos; te lo comunicaremos y podrás resolver el contrato si no estás de acuerdo. Estos términos y el proceso de compra están disponibles en inglés y en español. La versión vigente está siempre en esta página, y tus compras quedan registradas en la página de tu cuenta.",
      ],
    },
    {
      heading: "20. Contacto",
      paragraphs: [`${E.name} · N.º de registro ${E.regNo} · IVA ${E.vat} · ${E.address.replace("Latvia", "Letonia")} · ${E.email}`],
    },
  ],
});

const privacyEn = (g: boolean): LegalDoc => ({
  title: "Privacy Policy",
  intro: `${E.name} (“we”), registration number ${E.regNo}, ${E.address}, is the controller of the personal data processed through ${B}: the website, gifts, purchases (Ethos for Two and gift cards included), the Dates map, plans, trips and saved dates, reviews, games, reminders, the waitlist, the creator program and our emails. This policy explains what we collect, why, who else is involved, how long we keep it, and your rights under the General Data Protection Regulation (GDPR). Questions and requests: ${E.email}.`,
  sections: [
    {
      heading: "1. Data from people who make gifts or buy",
      paragraphs: [
        "Account data: your email address; your name, if your Google or Apple account shares it; your language; your sign-in history, including the time and IP address of sign-ins; and, if you sign in with Google or Apple, the identifier and basic profile details (such as your name and a link to your profile picture) that they share.",
        "Gift content: the names, title, message, photos and captions, music you choose or upload, voice messages, video clips, song links, dates, places and other details you add, plus the gift's settings; a password is stored only as a secure hash. Photos are resized and re-encoded on your device before upload, which removes their metadata, such as where they were taken. Video and audio files are uploaded as they are, so any metadata they contain stays in them.",
        "Drafts: while you edit, your draft is kept in your browser's storage on your device and, if you're signed in, saved to your account, where photos upload as soon as you add them.",
        "Purchase data: what you bought, when, the amount and currency, the payment status, the link that brought you to us (such as one of our posts, a creator's personal link or the button at the end of a gift), and Stripe's identifiers for the transaction. Stripe collects your payment details and email address; your card details go straight to Stripe and we never receive them. What we send Stripe with a checkout names what you're buying, your language, that link, the ID of your account with us and whether you asked for the checkout reminder, never a gift, a name or a note. If you accepted cookies in our banner, it also carries Meta's and TikTok's identifiers for your ad click and your browser, and your browser's user agent, so the purchase can be reported to them (section 7). We record the box you ticked at checkout (the sentence itself), asking for your purchase to be unlocked, or Ethos for Two to start, straight away, and when: it's how we show what you asked for (Terms, section 9). If you arrived through a creator's personal link, the creator's code is recorded with the purchase. If you make a free reply, we record that its link has been used, and for which gift, so that each link gives one free reply. For a gift card, we keep its code, the name and note you add for the recipient, and when and by which account it was redeemed. If you bought in our Etsy shop and type the order number, our servers ask Etsy about that order (whether it's paid, canceled or refunded, and what it's for) and keep the order number, the item and its price; we receive no payment details and nothing of your Etsy account. We ask Etsy again each day for 100 days whether the order was refunded.",
        ...(REGIONAL_ON ? [REGIONAL.en.privacy] : []),
        "Ethos for Two: whether it's monthly, yearly or a pass; when it started, the period paid for and when it ends; whether it renews and whether a payment is outstanding; its invite code and, once the other person joins, which account joined; and a record of each payment. For a subscription, Stripe keeps a customer record for you (your name and email address, your billing address or country, and the card you pay with, which only Stripe sees) with the subscription's status and invoices, and we keep Stripe's identifiers for the customer and the subscription. For a membership bought in our iPhone app, we keep Apple's transaction identifiers, which reach us through RevenueCat.",
        "Searches and helpers: when you search for a song, our servers send your search words to Apple's iTunes Search; when you paste a song link, they ask YouTube or Spotify for its title and cover. If you use “Help me write it”, what you type into it, with the occasion and the names on the gift, is sent to Anthropic to write the drafts; we don't store it. If you use the help chat, what you type into it is sent to Anthropic to answer you, and we keep the conversation for 30 days to check and improve the answers; if you ask our team to reply, we email them the conversation with the address you give and, if an account uses that address, its purchases and gifts, so they can help without asking you for them.",
        "Emails we send, and how to stop each one. Sign-in links and codes, and a welcome email when your account is made: only when you sign in or sign up. Receipts: one for each purchase, with a gift card's code or the Ethos for Two invite link when you buy one (for an Ethos for Two subscription, the welcome email is the confirmation); they are part of the purchase and can't be switched off.",
        "Gift notifications, to the person who made the gift: when it is published or scheduled, when it is opened for the first time, when a scheduled gift opens, and when a reaction arrives. Deleting the gift stops them; to stop them for a gift you keep, reply to one of them or write to us.",
        "Ethos for Two, to the person who pays: a welcome email with your plan and the invite link, which confirms your membership; for a yearly membership, an email a week before each renewal; an email if a payment doesn't go through or your bank asks you to confirm it; and one when the membership has ended (never after a refund or a withdrawal). These are service emails, part of the contract. For a one-year pass: the welcome email and one email 14 days before it ends, with the date and how to carry on; it comes once for each pass year, and to stop it, reply to it or write to us.",
        "Reminders: if you ask us to remind you of a date, we store the name you give, the occasion, the day and month, your language, the gift's template, the year and which of its three emails we last sent you, and the currency of the page you saved it on, linked to your account, and email you seven days, two days and one day before the date each year, until a gift is made for that day, you tell us “not this year” or you remove the reminder. For monthly reminders, we store the name you give, the day you got together, your language, and which monthly dates we asked you about, you said yes to and reminded you of; nothing is ever sent to the person you name. Each reminder email suggests one template for the occasion and may say what one gift costs in that currency, or that it is already paid for. If you have made a gift for that person before, it may say that the new gift is started with your photos: they are put in when you open it, signed in, in your own browser, and the email itself never includes a photo, a word or anything else from a gift you made. You can remove a reminder, or stop the monthly ones, from your account page or with the link in each email.",
        "Date reminders: while you have Ethos for Two, a saved date with a day set sends you and your partner an email the day before, each in your own language, with its stops and notes. You can turn it off for each date in My dates, or with the link in the email.",
        "The checkout reminder: only if you ask for it and then leave without paying, we send you one email with a link back to that checkout. You ask by ticking the box on Stripe's checkout page agreeing to hear from us, where Stripe shows one. It is never ticked for you, and you can pay without ticking it. It is one email, not a series: at most one to an address in any week, however many checkouts are left unpaid, and none if you've paid since. It has an unsubscribe link (your mail app may also show its own unsubscribe button); if you use it, we keep a one-way hash of your address (not the address itself) on a list we check before sending it, and ticking the box again on a later checkout doesn't take you off it.",
        "Offers inside our emails: a receipt for single templates, three templates or “Make it special” may say what “Everything” would now cost you, and the emails about a first opening or a reaction may suggest a template for your next gift. If your address is on the unsubscribe list, we leave these out; to be added without a checkout reminder, reply to any of our emails or write to us.",
        "Offer emails: emails that are only an offer, such as early access to a sale or a personal price for your next gift (Terms, section 6). We send them if you tick the box asking for them on the screen you send a gift from (it is never ticked for you), and to customers whose billing address, given when they paid us, is in the United States. For the box, we record that you ticked it, the sentence itself, when, and your language. A personal price's link names your account by its random ID and says when the price ends; once you open it, your browser keeps it in a cookie until then (section 12). We send offer emails through Mailchimp, which receives your email address, your language and the links in each email. Every offer email has a link to unsubscribe; unsubscribing, or unticking the box, stops them. Apart from these, the emails above and the one launch email to people on the Ethos for Two waitlist (section 6), we send no other emails and no newsletters.",
        ...(g ? [GROUP.en.data] : []),
      ],
    },
    {
      heading: "2. Data about people who open a gift",
      paragraphs: [
        "When a gift is opened, we record a pseudonymous visitor code, the type of device (iPhone or iPad, Android, computer or other), the time, and how much of the gift was watched, so the sender can see it arrived. The code is a one-way hash of your IP address and browser details together with the gift and the date; we don't store your IP address with it. Your browser keeps a note for 24 hours so that reloading doesn't count as a new open.",
        "If you send a reaction, the emoji, note and voice message you choose to send are stored and shown to the sender, who also receives the emoji and the note by email. If you also tick the box agreeing that Ethos may show the reaction on its site without your name, we record that you did and when. We may then show its emoji and note on our site (never your voice message, your name or anything from the gift), only after we have read and approved it, not before seven days after you sent it, and never if the sender has asked us not to (the email telling them about it has a link to say so). To take it back, write to us with the gift's link. If a gift has a password, your browser keeps it, encrypted, in a cookie for up to a year so you don't have to type it again. We don't ask recipients for their name, and ask for an email address only if you want to keep the gift (below).",
        "Keeping a gift: if you tap “Keep this gift” and give us your email address, we first send one email asking you to confirm it, which names nobody; nothing else is sent until you do, and if you haven't within seven days, we delete it. Once you confirm, we email you the gift's link and, if you ticked them, a reminder nine days before the sender's birthday, your anniversary or Valentine's Day, each year. These emails may name the sender by the first name the gift shows. We store your address and a one-way hash of it (to limit how many confirmations an address can be sent), the gift it's for, your language, the sentence you agreed to, when we asked and when you confirmed, and for each reminder the sender's first name as the gift shows it, the occasion, the day and month and the year we last emailed you. Apart from that first name and the gift's link, they include nothing from the gift; each reminder suggests one template. Every email has a link to unsubscribe, which deletes your address and reminders at once; the confirmation email also has a link to never be emailed about a kept gift again, which puts a one-way hash of the address on our unsubscribe list.",
        "Some templates ask to use your microphone (for example to “blow out” candles) or your phone's motion sensors. That input is analysed on your device only; it isn't recorded or sent to us. If a gift includes a song from Apple Music or a song link, your browser loads the song's cover directly from Apple, YouTube or Spotify, which receive your IP address; an Apple Music preview is loaded from Apple only if you tap to hear it, and tapping a link opens that service under its own privacy policy.",
      ],
    },
    {
      heading: "3. Dates, maps, plans, trips and long distance",
      paragraphs: [
        "The Dates pages, plans and long-distance tools work without an account. To show places near you we need a location: a town you type, which our servers look up with Photon (run by komoot); the rough, city-level location our hosting provider works out from your connection, which we use only to open the map on your city and don't store; or, only if you press “Near me” and your browser agrees, your device's position. Your browser rounds a position to a grid of about a hundred metres before anything is sent to our servers. We don't store positions or link them to you, although, like any request, they can appear briefly in our host's technical logs. A search made with “Near me” is never written into the page's address. Your browser remembers the last area you searched, on your device only.",
        "The map is drawn from OpenFreeMap: your browser downloads map tiles directly from tiles.openfreemap.org, which therefore receives your IP address, as any website you visit does. Photographs of places load directly from Wikimedia's servers, which also receive your IP address. To find places and show a place's details, the forecast or a town's name, our servers ask OpenFreeMap, Nominatim (run by the OpenStreetMap Foundation), public Overpass servers, Open-Meteo, Photon and Wikimedia (Wikipedia, Wikidata and Commons) and, where we have turned them on, Tripadvisor and Google for their ratings. Those requests carry only rounded coordinates, a place's name or the text you searched for, never your name, your IP address or anything about your device.",
        "A plan you build is kept in your browser's local storage and is sent to us only if you save it to your account. When you share it, the plan travels inside the link itself, in the part after the “#”, which browsers don't send to servers: whoever has the link can read the plan, and we can't. Treat the link like the invitation it is. Links you follow from a place (directions, photos and reviews, Tripadvisor, Google, Yelp, a venue's website) open other services under their own privacy policies.",
        "Saved dates and trips: if you save a date or a trip, we store it with your account: its title, the day, the places with their names and positions, the times, the notes and names you typed, and who last changed it and when. We keep it until you delete it or your account. While you share Ethos for Two, your partner can read and change your saved dates and trips and sees your name, and you see theirs; that stops as soon as you no longer share it.",
        "Partner links: buttons to search flights, tickets or car hire go through Travelpayouts' redirect (tpm.lv) to the partner's site, such as Aviasales, Tiqets or Auto Europe. Only when you tap one does your browser go to them: they then receive your IP address and what any website receives, and the partner sets its own cookies, on its own site, to credit the booking to us. We don't load their scripts or set any cookie for them on our site, and what you search for or book there is between you and them, under their privacy policies.",
      ],
    },
    {
      heading: "4. Reviews",
      paragraphs: [
        "If you post a review, we store the place (its OpenStreetMap ID, name and position), your stars, cost, occasion and text, the language and the dates, linked to your account. Reviews are public: anyone can read them, with your first name (from your profile, for example from Google) or “Somebody”. Reviews are shown without any account ID, so nobody else can tell which reviews came from the same account, and we never show your email address. You can edit or delete a review at any time, and deleting your account deletes your reviews.",
      ],
    },
    {
      heading: "5. Games",
      paragraphs: [
        "Two-phone games use a room: a live channel on Supabase's realtime service, named after the room code. The names you enter, who is in the room, and the moves and drawings pass through Supabase's servers to the other phone in real time; they are not stored in our database, and the room disappears when both players leave. The names you enter are shown to the other player and remembered on your device for next time, and a random player ID is kept in your browser tab. In Memory, the photos you pick stay in your browser and are never uploaded. One-phone games run entirely on your device.",
      ],
    },
    {
      heading: "6. The waitlist and the creator program",
      paragraphs: [
        `If you joined the waitlist for Ethos for Two, we store your email address, your language and when you joined. We use it only to send you one email when it launches. You can ask to be removed at any time by writing to ${E.email}.`,
        "If you join our creator program, we store your name, your contact details, your code (the part of your personal link that names you), your commission rate, the payout details you give us (such as a bank account or a payment service), the commissions we've paid you, and the sales made through your link: how many, their amounts, refunds and dates. We use them to run the program, to pay you and for our accounts. We show you totals only, never who bought.",
        "If you type a creator's discount code or arrive through their personal link and buy, the creator's code, and what it took off, are recorded with your purchase so that we can pay their commission. Nothing is stored on your device for this: only the open tab remembers the link, and forgets it when it is closed or reloaded. The creator never learns who you are.",
      ],
    },
    {
      heading: "7. Analytics, error reports and logs",
      paragraphs: [
        "On every page, including gift pages, we use Vercel Web Analytics and Speed Insights to count visits and measure how fast pages load. They don't use cookies. They record things such as the page, the referring site, the approximate country, and the type of browser, device and operating system. Before anything is sent, gift links are shortened to “/g/[shortId]” and query strings are removed, except the ones that say where a visit came from (“ref” and “utm_”).",
        "We also count a few named steps in the same cookieless analytics: opening the editor, starting a free template's gift, seeing the publish screen, tapping to pay, ticking the box to pay with Apple Pay or Google Pay and whether that button then appeared or its sheet was closed, completing a purchase, choosing to send a letter free as a short note or being asked to shorten it first, being shown what would leave a gift before it is sent free and choosing to keep its photos or every word of its letter, seeing an offer for a free template's extras or a game pack, ticking the box to add every template, tapping a partner link, saving a reminder, saving a date or a trip, seeing Ethos for Two offered where a saved date needs it, opening a whole date in Maps, starting a reply, tapping “Keep this gift” and asking for its link, moving through or skipping the “How it works” tour, and tapping a button on a city page. These events carry no personal data: at most a template, a product or plan, a game or pack, a partner, a maps app, a city page, a tour step, where a button sat, how many reminders were asked for, how many photos a gift held or how long its letter was (a number, never the words), and yes-or-no facts such as whether you were signed in or a member, never who you are, a gift, a saved date or what's in them. A creator's link is counted the same way, by its code in the page address. So is a visit that reaches us from an AI assistant's answer, a Pinterest pin or an Instagram link: we count that it came from there, and nothing else about it.",
        "When you buy, we record with your purchase where the visit that led to it came from, to see which of our pages and links lead to sales: the first page you opened (its address without anything after “?” or “#”, and a private page, such as a gift, only by its section, never its address), the site or app that sent you (its name only, such as google.com), the campaign tags in the link you arrived through (utm_source, utm_medium and utm_campaign) and which platform's click identifier it carried (Meta, TikTok, Google, Microsoft or Pinterest; never the identifier itself). Without your consent to cookies nothing is stored on your device for this: only the open tab remembers its first page, and forgets it when it is closed or reloaded. If you accepted cookies, your browser also keeps your first visit for 30 days (section 12), so a purchase you come back to make is still counted to it. We keep this in our own database with the purchase, not at Stripe; for a checkout that isn't paid, we delete it after 30 days.",
        "Microsoft Clarity (heatmaps and session recordings) runs only if you accept cookies in our banner, and never on gift pages, checkout, the dashboard or the account page. It records how you use our other pages, including the editor: clicks, taps, scrolling, mouse movements and what appears on screen. In the editor, what you type and upload is masked in these recordings, so the gift you're writing isn't captured. It uses cookies and is told not to use advertising storage. You can withdraw your consent at any time with “Stop cookies” in the footer: we then stop Clarity and delete its cookies.",
        "The Meta pixel (Meta Platforms Ireland, for our ads on Facebook and Instagram) and the TikTok pixel (TikTok Technology Limited, Ireland, for our ads on TikTok) also run only if you accept cookies in our banner. They never run on gift pages, checkout, the dashboard or the account page, nor on sign-in or any page whose address opens something: a gift card code, a For Two invite, a shared plan or trip, your saved dates. On our other pages they tell Meta and TikTok which page you're on (its address, the page you came from and your browser's details), which template you look at or open in the editor and whether it's free or premium, when you see a price, when you tap to pay, and when you buy: the amount, the currency and what you bought. We use this to see which of our ads lead to purchases and to show our ads again to people who opened a gift and didn't buy it; Meta and TikTok use it to show our ads to people likely to be interested, and can link it to your account with them if you have one. They set their own cookies (section 12). We switch off their automatic collection (taps, form fields and page details) where they let us, and stop them sending anything from the pages above.",
        "When you buy after accepting, our server also reports that purchase to Meta (its Conversions API) and TikTok (its Events API), so it still counts once if your browser didn't report it: the amount, the currency and what you bought, your email address as a one-way hash (SHA-256) and, to Meta, your country the same way, their identifiers for your ad click and your browser, and your browser's user agent. Never your name, your address, a gift or anything in it. If you didn't accept, no purchase of yours is reported. You can withdraw your consent at any time with “Stop cookies” in the footer: we then stop the pixels, delete their cookies, and report none of your later purchases.",
        "The Google Ads tag (Google Ireland Limited, for our ads on Google) runs under the same consent and stays off the same pages. When it loads, once each time you open or reload one of our other pages, it tells Google that page's address, your browser's details and Google's identifiers for your ad click and your browser. After that it reports one thing, when you buy: the amount, the currency and a reference for the purchase (so one purchase is counted once), with the address of the page you're on at that moment. It isn't told which templates you open in the editor, when you see a price or when you tap to pay. We use this to see which of our Google ads lead to purchases; Google can link it to your account with them if you have one. It sets its own cookies (section 12). Our server reports nothing to Google. “Stop cookies” in the footer stops the tag and deletes its cookies too.",
        "If something breaks in your browser, the page reports the error to our own server: the error message and a code, the page path (with no query string, and with gift links shortened), the template and your browser's user agent. It goes into our hosting logs and nowhere else.",
        "Like any website, our host logs technical details of each request, such as IP address, browser, the address requested and the time, to run and secure the Service. To prevent abuse, we also count requests from each IP address (or, for the writing helper, each account) for up to an hour.",
      ],
    },
    {
      heading: "8. Why we use data, and our legal bases",
      paragraphs: [
        "To provide what you ask for (accounts and sign-in; creating, hosting and delivering gifts; passing reactions and view statistics to senders; purchases, Ethos for Two and gift cards; saved dates, and sharing them with your partner; service emails; reminders you ask for; reviews; game rooms; the writing helper; the Dates features; and, if you're a creator, running the program and paying you): performance of our contract with you (Art. 6(1)(b) GDPR). Where we have no contract with you, for example when you open a gift someone sent you, our legitimate interest, and the sender's, in delivering the gift and its reactions (Art. 6(1)(f)).",
        "To keep the Service secure and working, prevent fraud and abuse, keep reviews genuine, enforce our terms, fix errors, measure use with cookieless analytics, see which pages and links lead to purchases, mention related offers in the service emails we send you anyway, send offer emails to our customers in the United States, and establish or defend legal claims: our legitimate interests (Art. 6(1)(f)). You can object to this (section 13), and to offer emails at any time with the unsubscribe link in each one.",
        "Microsoft Clarity, the Meta and TikTok pixels and the purchase reports to them, the Google Ads tag, keeping your first visit in your browser, the waitlist and checkout reminder emails, the offer emails you ask for, the emails about a gift you keep, and showing your reaction on our site: your consent (Art. 6(1)(a)), given in our cookie banner, on the waitlist form, with the box on Stripe's checkout page, with the box for offer emails, on the page “Keep this gift” opens (and confirmed by email), or with the box when you send a reaction. You can withdraw it at any time (for emails, with the unsubscribe link; for a reaction, by writing to us); withdrawing doesn't affect what happened before.",
        ...(g ? [GROUP.en.basis] : []),
        "To meet legal obligations, such as accounting and tax rules (which is why purchase records and creators' payouts are kept) and consumer law (which is why we keep the record of your request to unlock a purchase straight away), and to handle reports and orders under the Digital Services Act: Art. 6(1)(c).",
      ],
    },
    {
      heading: "9. Who we share data with",
      paragraphs: [
        "Service providers that process data for us under data-processing agreements: Vercel (hosting, content delivery, logs, cookieless analytics and the approximate location of your connection); Supabase (database, sign-in, file storage and game rooms; our project is hosted in the EU, in Ireland); Stripe (payments and subscriptions); Resend (sending our emails); Mailchimp (sending our offer emails); RevenueCat (purchases made in our iPhone app); Microsoft (Clarity, only with your consent); and Anthropic (the writing helper and the help chat, only when you use them).",
        "Companies that act as independent controllers under their own privacy policies: Stripe, for its own fraud-prevention and legal duties; Apple, for purchases and subscriptions made in our iPhone app, which it sells and bills; Etsy, for purchases made in our Etsy shop, which it sells and bills; Google or Apple, if you sign in with them; Travelpayouts and the travel partners it links to, only when you tap a partner link; and the map, data and media services named in sections 1 to 3, which receive your IP address when your browser loads something directly from them (map tiles, photographs, song previews and covers). Our servers send them no personal data.",
        "Meta Platforms Ireland (Facebook and Instagram) and TikTok Technology Limited (Ireland), only if you accept cookies in our banner: the pixels and the purchase reports described in section 7. For collecting that data and sending it to them, each of them and we are joint controllers; what they do with it afterwards is under their own privacy policies, and requests about that go to them.",
        "Google Ireland Limited, only if you accept cookies in our banner: the Google Ads tag described in section 7. Google and we are each a controller of that data in our own right; what Google does with it is under its own privacy policy, and requests about that go to Google.",
        "We don't sell or rent personal data, and we use it for advertising only as section 7 describes: the Meta and TikTok pixels and purchase reports and the Google Ads tag, with your consent. Creators see how many sales were made through their link and their value, never who bought. We disclose data to authorities only where the law requires it. If the Service or our company passes to a new owner, your data may go with it, under this policy.",
      ],
    },
    {
      heading: "10. Transfers outside the EEA",
      paragraphs: [
        "Some of these providers are based in the United States or may access data from outside the European Economic Area. Where they do, the transfer is covered by the EU–US Data Privacy Framework, for providers certified under it, or by the European Commission's Standard Contractual Clauses. You can ask us for details.",
      ],
    },
    {
      heading: "11. How long we keep data",
      paragraphs: [
        "Your account: until you delete it. Drafts saved to your account: deleted automatically after 7 days without edits (90 days for a gift unpublished because its payment was refunded or reversed). Uploaded files that no gift uses: deleted after 24 hours; once a gift has been opened, older versions of its files that it no longer uses are deleted too.",
        "Published and scheduled gifts, their files, view records and reactions: until you delete the gift or your account. Deleting removes the files from storage and the records from our database straight away; copies in routine backups expire within 30 days.",
        "Reviews, and saved dates and trips: until you delete them or your account. Waitlist: until we've sent the launch email (then deleted within three months), until you ask us to remove you, or at most 24 months after you joined if it hasn't launched. Reminders: until you remove them or delete your account. A kept gift: an address never confirmed, seven days; a confirmed one, with its reminders, until you unsubscribe or the gift is deleted. Offer emails: the record of your yes until you untick the box, unsubscribe or delete your account. The unsubscribe list: the hash of your address, for as long as we send the checkout reminder, offers inside our emails, offer emails or emails about kept gifts.",
        ...(g ? [GROUP.en.kept] : []),
        "Purchases: accounting and tax law require us to keep a record of every sale (generally for five years in Latvia, and up to ten years for VAT records). When you delete your account, your purchases stay in our database for that long, but no longer linked to you: what was bought, when, the amount, the creator's code if there was one, where the visit that led to it came from (section 7), the record of your request to unlock it straight away, a gift card's details and Stripe's identifiers. Ethos for Two's records (its plan, its dates and a record of each payment) are kept the same way, and so is the customer record Stripe keeps for a subscription, which is then deleted. Creator program: for as long as you take part, then for as long as accounting and tax law requires for the commissions we paid.",
        "Logs and security: rate-limit counters, up to 1 hour; hosting logs and error reports, up to 30 days; sign-in and security records, up to 12 months. Microsoft keeps Clarity data for the periods it sets, currently up to 13 months; Meta and TikTok keep what the pixels and the purchase reports send them for the periods their own policies set, and Google keeps what its tag sends it for the periods its policy sets. Data stored in your browser (section 12) stays until it expires or you clear it.",
      ],
    },
    {
      heading: "12. Cookies and similar technologies",
      paragraphs: [
        "Necessary cookies, which don't need consent: the sign-in cookies set by Supabase (sb-…-auth-token), which keep you signed in until you sign out or the session ends; auth_next, which remembers where to take you after signing in (10 minutes); ETHOS_LOCALE, which remembers your language (1 year); ethos_gift_…, which remembers, encrypted, a gift password you entered (1 year, only on that gift's page); ethos_offer, which keeps a personal price you opened from one of our offer emails, until that price ends; ethos_start_from, which keeps which of your gifts a reminder email's “Open my gift” starts the new one from (its ID, never what is in it), so the gallery starts from it too (2 hours); and ethos_reminder_for, which keeps which of your reminders that email was for (its ID only), so the gift you make from it stops that reminder's emails (10 days).",
        "Browser storage on your device that makes features work: your cookie choice (ethos-consent); editor drafts and their media; your last Dates search area, your plan, which saved date it's linked to, and the airport you last searched flights from; game names and a player ID; the reference numbers of payments made in this browser (ethos:paid-here, the last 10), which the editor sends us when your gift has something to pay for, so it can tell you if you've already paid for it on another account; a 24-hour note of gifts you've opened; a note, kept until you close the tab, that you started a gift of your own after receiving one, so it is counted only once; and short-lived notes when you reply to a gift you received, start a gift from a trip, sign in to save a plan (so it saves itself once you're back), or come back from paying (so the purchase is counted once, and, if you accepted cookies, kept in that tab until the ad pixels report it). Apart from those reference numbers, none of this is sent to us by itself.",
        "Analytics and advertising cookies, only with your consent: Microsoft Clarity's cookies (_clck and _clsk) and a session-storage entry; the Meta pixel's _fbp (90 days) and, when you arrive from one of our ads, _fbc (90 days); and the TikTok pixel's _ttp and _tt_enable_cookie (13 months), its session cookies (ttcsid…) and, when you arrive from one of our ads, ttclid; and the Google Ads tag's _gcl_au (90 days) and, when you arrive from one of our Google ads, _gcl_aw (90 days). When you arrive from one of our ads, we also keep which ad it was in your browser's storage (ethos-ref, 7 days), so a purchase you come back to make is still counted to that ad; saying no, or stopping cookies later, removes it. In the same way, we keep your first visit in your browser's storage (ethos-first-visit, 30 days): the first page you opened, the site that sent you and the link's campaign tags, so a purchase you come back to make is counted to it (section 7); saying no, or stopping cookies later, removes it. We keep which sections of the site you opened (gifts, dates, trips, long distance, games) and the day you last opened each in your browser's storage (ethos-rooms, 30 days), so we can count how many visitors use more than one section; only a signal that you used two is sent, never the list, and saying no, or stopping cookies later, removes it. While we try out a change to a page, we also keep which version of it you were shown in your browser's storage (ethos-free-tier, ethos-pay-sheet, ethos-letter-keep), so you meet the same one when you come back; saying no, or stopping cookies later, removes it. If you tick the box to pay with Apple Pay or Google Pay on the pay sheet, Stripe's payment script loads on our page and sets the cookies Stripe needs to take the payment safely and stop fraud (__stripe_mid, 1 year; __stripe_sid, 30 minutes); they come with the payment you asked for, so they don't wait for the cookie question. Stripe's checkout pages, Google's or Apple's sign-in pages and the travel partners' sites you reach through a partner link set their own cookies on their own sites. You can change your choice at any time with “Allow cookies” or “Stop cookies” in the footer.",
      ],
    },
    {
      heading: "13. Your rights",
      paragraphs: [
        `You have the right to access your data and get a copy, to have it corrected or erased, to restrict its use, to data portability, to object to processing based on our legitimate interests, and to withdraw consent at any time. Your account page lets you download your data (account, gifts, purchases, unlocks, Ethos for Two, saved dates and trips, gift cards you bought, reminders, views, reactions, reviews and waitlist sign-up, as a JSON file) and delete your account, and your reminders page lists and removes your reminders; for anything else, write to ${E.email}.${g ? GROUP.en.export : ""}`,
        "We answer within one month, or within three months for complex requests, in which case we'll tell you why. It's free, and we may ask you to confirm your identity first. We don't make decisions about you based solely on automated processing that have legal or similarly significant effects.",
        "You can complain to the Latvian Data State Inspectorate (Datu valsts inspekcija, dvi.gov.lv) or to the supervisory authority where you live or work. We'd welcome the chance to help first.",
        "Recipients who want a reaction or view record removed can write to us with the gift link; we'll remove it and tell the sender it was withdrawn. If a gift or review contains information about you that you want taken down, you can also report it as section 13 of our Terms of Service explains.",
      ],
    },
    {
      heading: "14. Children",
      paragraphs: [
        "The Service isn't directed at children. You must be at least 16 to create an account, post a review or buy, and we don't knowingly collect data from younger children; if we learn that an account belongs to someone under 16, we delete it. Photos and names of children may appear in gifts made by their family: the sender is responsible for having the right to share them, should include only what the gift needs, and should leave out anything that could identify or locate a child to strangers, such as a school or an address. Remember that anyone with the link can open a gift.",
        ...(g ? [GROUP.en.children] : []),
      ],
    },
    {
      heading: "15. Security",
      paragraphs: [
        "Data is encrypted in transit and at rest. Uploaded files live in private storage and are served through signed links that expire, and gift passwords are stored only as secure hashes. Access to production systems is limited to people who need it and protected with multi-factor authentication. No system is perfectly secure: if a breach puts your data at risk, we'll act at once and inform you and the authorities as the law requires.",
      ],
    },
    {
      heading: "16. Changes and contact",
      paragraphs: [`We'll post updates here and email account holders about material changes. Contact: ${E.name}, ${E.address}, ${E.email}.`],
    },
  ],
});

const privacyEs = (g: boolean): LegalDoc => ({
  title: "Política de privacidad",
  intro: `${E.name} («nosotros»), número de registro ${E.regNo}, ${E.address.replace("Latvia", "Letonia")}, es el responsable del tratamiento de los datos personales que se recogen a través de ${B}: la web, los regalos, las compras (incluidos Ethos for Two y las tarjetas regalo), el mapa de Citas, los planes, los viajes y las citas guardadas, las reseñas, los juegos, los recordatorios, la lista de espera, el programa de creadores y nuestros correos. Esta política explica qué recogemos, para qué, quién más interviene, cuánto tiempo lo conservamos y los derechos que tienes según el Reglamento General de Protección de Datos (RGPD). Preguntas y solicitudes: ${E.email}.`,
  sections: [
    {
      heading: "1. Datos de quienes crean regalos o compran",
      paragraphs: [
        "Datos de cuenta: tu correo electrónico; tu nombre, si tu cuenta de Google o Apple lo comparte; tu idioma; tu historial de inicios de sesión, con la hora y la dirección IP; y, si inicias sesión con Google o Apple, el identificador y los datos básicos de perfil (como tu nombre y el enlace a tu foto de perfil) que compartan.",
        "Contenido del regalo: los nombres, el título, el mensaje, las fotos y sus pies, la música que eliges o subes, los mensajes de voz, los vídeos, los enlaces a canciones, las fechas, los lugares y demás datos que añades, además de los ajustes del regalo; la contraseña se guarda solo como hash seguro. Las fotos se redimensionan y recodifican en tu dispositivo antes de subirse, lo que elimina sus metadatos, como el lugar donde se hicieron. Los archivos de vídeo y audio se suben tal cual, así que conservan los metadatos que contengan.",
        "Borradores: mientras editas, el borrador se guarda en el almacenamiento de tu navegador, en tu dispositivo, y, si has iniciado sesión, en tu cuenta, donde las fotos se suben en cuanto las añades.",
        "Datos de compra: qué compraste, cuándo, el importe y la moneda, el estado del pago, el enlace por el que llegaste (por ejemplo, una de nuestras publicaciones, el enlace personal de un creador o el botón del final de un regalo) y los identificadores de Stripe de la transacción. Stripe recoge tus datos de pago y tu correo; los datos de tu tarjeta van directamente a Stripe y nunca los recibimos. Lo que enviamos a Stripe con un pago indica qué compras, tu idioma, ese enlace, el identificador de tu cuenta con nosotros y si pediste el aviso de un pago sin terminar, nunca un regalo, un nombre ni una nota. Si aceptaste las cookies en nuestro aviso, también lleva los identificadores de Meta y de TikTok de tu clic en un anuncio y de tu navegador, y el agente de usuario de tu navegador, para poder comunicarles la compra (sección 7). Registramos la casilla que marcaste al pagar (la frase exacta), pidiendo que tu compra se desbloqueara, o que Ethos for Two empezara, de inmediato, y cuándo: así demostramos lo que pediste (Términos, sección 9). Si llegaste a través del enlace personal de un creador, el código del creador queda registrado con la compra. Si haces una respuesta gratuita, registramos que se ha usado su enlace, y para qué regalo, de modo que cada enlace dé para una sola respuesta gratuita. En el caso de una tarjeta regalo guardamos su código, el nombre y la nota que añades para quien la recibe, y cuándo y con qué cuenta se canjeó. Si compraste en nuestra tienda de Etsy y escribes el número de pedido, nuestros servidores preguntan a Etsy por ese pedido (si está pagado, cancelado o reembolsado, y para qué es) y guardan el número de pedido, el artículo y su precio; no recibimos datos de pago ni nada de tu cuenta de Etsy. Durante 100 días volvemos a preguntar a Etsy cada día si el pedido se reembolsó.",
        ...(REGIONAL_ON ? [REGIONAL.es.privacy] : []),
        "Ethos for Two: si es mensual, anual o un pase; cuándo empezó, el periodo pagado y cuándo termina; si se renueva y si hay un pago pendiente; su código de invitación y, cuando la otra persona se une, qué cuenta se unió; y un registro de cada pago. En una suscripción, Stripe guarda una ficha de cliente tuya (tu nombre y tu correo, tu dirección de facturación o tu país y la tarjeta con la que pagas, que solo ve Stripe) con el estado de la suscripción y sus facturas, y nosotros guardamos los identificadores de Stripe del cliente y de la suscripción. En una suscripción comprada en nuestra app para iPhone, guardamos los identificadores de transacción de Apple, que nos llegan a través de RevenueCat.",
        "Búsquedas y asistentes: cuando buscas una canción, nuestros servidores envían las palabras que buscas a iTunes Search, de Apple; cuando pegas el enlace de una canción, piden a YouTube o Spotify su título y su portada. Si usas «Ayúdame a escribirlo», lo que escribes en ese diálogo, junto con la ocasión y los nombres del regalo, se envía a Anthropic para redactar los borradores; nosotros no lo guardamos. Si usas el chat de ayuda, lo que escribes en él se envía a Anthropic para responderte, y guardamos la conversación 30 días para revisar y mejorar las respuestas; si pides que te responda nuestro equipo, se la enviamos por email junto con la dirección que nos des y, si una cuenta usa esa dirección, sus compras y regalos, para que puedan ayudarte sin pedírtelos.",
        "Los correos que enviamos y cómo dejar de recibir cada uno. Enlaces y códigos de acceso, y un correo de bienvenida cuando se crea tu cuenta: solo cuando inicias sesión o te registras. Recibos: uno por cada compra, con el código de la tarjeta regalo o el enlace de invitación de Ethos for Two cuando compras uno (en una suscripción a Ethos for Two, la confirmación es el correo de bienvenida); forman parte de la compra y no se pueden desactivar.",
        "Avisos del regalo, para quien lo hizo: cuando se publica o se programa, cuando se abre por primera vez, cuando se abre un regalo programado y cuando llega una reacción. Al borrar el regalo dejan de llegar; para dejar de recibirlos de un regalo que conservas, responde a uno de ellos o escríbenos.",
        "Ethos for Two, a quien la paga: un correo de bienvenida con tu plan y el enlace de invitación, que confirma tu suscripción; en la suscripción anual, un correo una semana antes de cada renovación; un correo si un pago no se completa o tu banco te pide confirmarlo; y otro cuando la suscripción ha terminado (nunca después de un reembolso o un desistimiento). Son correos del servicio y forman parte del contrato. Con el pase de un año: el correo de bienvenida y un correo 14 días antes de que termine, con la fecha y cómo seguir; llega una vez por cada año de pase y, para dejar de recibirlo, respóndele o escríbenos.",
        "Recordatorios: si nos pides que te recordemos una fecha, guardamos el nombre que indicas, la ocasión, el día y el mes, tu idioma, la plantilla del regalo, el año y cuál de sus tres correos te enviamos por última vez, y la moneda de la página en la que lo guardaste, vinculados a tu cuenta, y te escribimos 7 días, 2 días y 1 día antes de esa fecha cada año, hasta que se haga un regalo para ese día, nos digas «este año no» o quites el recordatorio. Para los recordatorios de cada mes, guardamos el nombre que indicas, el día en que empezasteis, tu idioma y por qué fechas mensuales te preguntamos, a cuáles dijiste que sí y de cuáles te avisamos; a la persona que nombras nunca le enviamos nada. Cada correo de recordatorio propone una plantilla para la ocasión y puede decir cuánto cuesta un regalo en esa moneda, o que ya está pagado. Si ya hiciste un regalo para esa persona, puede decir que el nuevo está empezado con tus fotos: se ponen cuando lo abres, con tu sesión iniciada, en tu propio navegador, y el correo nunca incluye una foto, una palabra ni nada más de un regalo que hayas hecho. Puedes quitar un recordatorio, o detener los de cada mes, desde la página de tu cuenta o con el enlace de cada correo.",
        "Recordatorios de citas: mientras tienes Ethos for Two, una cita guardada con fecha os envía a ti y a tu pareja un correo el día antes, a cada uno en su idioma, con sus paradas y sus notas. Puedes desactivarlo en cada cita desde Mis citas, o con el enlace del correo.",
        "El aviso de un pago sin terminar: solo si lo pides y después te vas sin pagar, te enviamos un correo con un enlace para volver a ese pago. Lo pides marcando, donde Stripe la muestra, la casilla de su página de pago aceptando recibir correos nuestros. Nunca viene marcada, y puedes pagar sin marcarla. Es un solo correo, no una serie: como mucho uno por dirección a la semana, aunque dejes varios pagos sin terminar, y ninguno si ya has pagado. Incluye un enlace para darte de baja (puede que tu app de correo también muestre su propio botón para darte de baja); si lo usas, guardamos un hash unidireccional de tu dirección (no la dirección) en una lista que consultamos antes de enviarlo, y volver a marcar la casilla en otro pago no te saca de ella.",
        "Ofertas dentro de nuestros correos: el recibo de plantillas sueltas, de tres plantillas o de «Hazlo especial» puede indicar lo que te costaría ahora «Todo», y los correos de la primera apertura o de una reacción pueden proponerte una plantilla para tu próximo regalo. Si tu dirección está en la lista de bajas, las quitamos; para entrar en ella sin haber recibido un aviso de pago sin terminar, responde a cualquiera de nuestros correos o escríbenos.",
        "Correos de ofertas: correos que solo traen una oferta, como el acceso anticipado a unas rebajas o un precio personal para tu próximo regalo (Términos, sección 6). Los enviamos si marcas la casilla que los pide en la pantalla desde la que envías un regalo (nunca viene marcada), y a los clientes cuya dirección de facturación, dada al pagarnos, está en Estados Unidos. De la casilla guardamos que la marcaste, la frase misma, cuándo y tu idioma. El enlace de un precio personal nombra tu cuenta por su ID aleatorio y dice cuándo termina el precio; cuando lo abres, tu navegador lo guarda en una cookie hasta entonces (sección 12). Enviamos los correos de ofertas a través de Mailchimp, que recibe tu dirección de correo, tu idioma y los enlaces de cada correo. Cada correo de ofertas incluye un enlace para darte de baja; darte de baja, o desmarcar la casilla, los detiene. Aparte de estos, los correos de arriba y el único correo de lanzamiento para quienes se apuntaron a la lista de espera de Ethos for Two (sección 6), no enviamos ningún otro correo ni boletines.",
        ...(g ? [GROUP.es.data] : []),
      ],
    },
    {
      heading: "2. Datos de quienes abren un regalo",
      paragraphs: [
        "Cuando se abre un regalo registramos un código de visitante seudonimizado, el tipo de dispositivo (iPhone o iPad, Android, ordenador u otro), la hora y cuánto se vio del regalo, para que el remitente sepa que ha llegado. El código es un hash unidireccional de tu dirección IP y los datos de tu navegador junto con el regalo y la fecha; no guardamos tu dirección IP con él. Tu navegador guarda una nota durante 24 horas para que recargar la página no cuente como una nueva apertura.",
        "Si envías una reacción, el emoji, la nota y el mensaje de voz que decidas enviar se guardan y los ve el remitente, que además recibe por correo el emoji y la nota. Si además marcas la casilla aceptando que Ethos pueda mostrar la reacción en su web sin tu nombre, registramos que lo hiciste y cuándo. Entonces podemos mostrar su emoji y su nota en nuestra web (nunca tu mensaje de voz, tu nombre ni nada del regalo), solo después de haberla leído y aprobado, no antes de siete días desde que la enviaste, y nunca si el remitente nos ha pedido que no (el correo que le avisa trae un enlace para decirlo). Para retirarla, escríbenos con el enlace del regalo. Si un regalo tiene contraseña, tu navegador la guarda cifrada en una cookie hasta un año para que no tengas que volver a escribirla. No pedimos a los destinatarios su nombre, y solo pedimos un correo si quieres guardar el regalo (abajo).",
        "Guardar un regalo: si tocas «Guardar este regalo» y nos das tu correo, primero te enviamos un correo pidiéndote que lo confirmes, sin nombrar a nadie; hasta que lo hagas no enviamos nada más, y si no lo has hecho en siete días, lo borramos. Cuando lo confirmas, te enviamos el enlace del regalo y, si los marcaste, un aviso nueve días antes del cumpleaños del remitente, de vuestro aniversario o de San Valentín, cada año. Estos correos pueden nombrar al remitente por el nombre de pila que muestra el regalo. Guardamos tu dirección y un hash irreversible de ella (para limitar cuántas confirmaciones puede recibir una dirección), el regalo al que se refiere, tu idioma, la frase que aceptaste, cuándo te lo pedimos y cuándo lo confirmaste, y de cada aviso el nombre de pila del remitente tal como aparece en el regalo, la ocasión, el día y el mes y el año en que te escribimos por última vez. Aparte de ese nombre de pila y del enlace del regalo, no incluyen nada del regalo; cada aviso sugiere una plantilla. Cada correo trae un enlace para darte de baja, que borra en ese momento tu dirección y tus avisos; el correo de confirmación trae además un enlace para no recibir nunca más correos sobre regalos guardados, que pone un hash irreversible de la dirección en nuestra lista de bajas.",
        "Algunas plantillas piden usar el micrófono (por ejemplo, para «soplar» las velas) o los sensores de movimiento del móvil. Esa información se analiza solo en tu dispositivo; no se graba ni se nos envía. Si un regalo incluye una canción de Apple Music o el enlace a una canción, tu navegador carga la portada directamente desde Apple, YouTube o Spotify, que reciben tu dirección IP; el avance de Apple Music solo se carga desde Apple si tocas para escucharlo, y al tocar un enlace se abre ese servicio, sujeto a su propia política de privacidad.",
      ],
    },
    {
      heading: "3. Citas, mapas, planes, viajes y distancia",
      paragraphs: [
        "Las páginas de Citas, los planes y las herramientas a distancia funcionan sin cuenta. Para mostrarte sitios cerca necesitamos una ubicación: una ciudad que escribas, que nuestros servidores buscan con Photon (de komoot); la ubicación aproximada, a nivel de ciudad, que nuestro proveedor de alojamiento deduce de tu conexión, que solo usamos para abrir el mapa en tu ciudad y no guardamos; o, únicamente si pulsas «Cerca de mí» y tu navegador lo permite, la posición de tu dispositivo. Tu navegador redondea la posición a una cuadrícula de unos cien metros antes de enviar nada a nuestros servidores. No guardamos posiciones ni las vinculamos a ti, aunque, como cualquier petición, pueden aparecer brevemente en los registros técnicos de nuestro proveedor de alojamiento. Una búsqueda hecha con «Cerca de mí» nunca se escribe en la dirección de la página. Tu navegador recuerda la última zona que buscaste, solo en tu dispositivo.",
        "El mapa se dibuja con OpenFreeMap: tu navegador descarga las teselas directamente de tiles.openfreemap.org, que por tanto recibe tu dirección IP, como cualquier web que visitas. Las fotografías de los sitios se cargan directamente desde los servidores de Wikimedia, que también reciben tu dirección IP. Para encontrar sitios y mostrar sus detalles, la previsión del tiempo o el nombre de una ciudad, nuestros servidores consultan OpenFreeMap, Nominatim (de la Fundación OpenStreetMap), los servidores públicos de Overpass, Open-Meteo, Photon y Wikimedia (Wikipedia, Wikidata y Commons) y, cuando los hemos activado, Tripadvisor y Google para sus valoraciones. Esas peticiones solo llevan coordenadas redondeadas, el nombre de un sitio o el texto que has buscado, nunca tu nombre, tu dirección IP ni nada sobre tu dispositivo.",
        "El plan que montas se guarda en el almacenamiento local de tu navegador y solo se nos envía si lo guardas en tu cuenta. Cuando lo compartes, el plan viaja dentro del propio enlace, en la parte que va después de «#», que los navegadores no envían a los servidores: quien tenga el enlace puede leer el plan, y nosotros no. Trata el enlace como la invitación que es. Los enlaces que sigas desde un sitio (cómo llegar, fotos y reseñas, Tripadvisor, Google, Yelp, la web del local) abren otros servicios con sus propias políticas de privacidad.",
        "Citas y viajes guardados: si guardas una cita o un viaje, lo guardamos con tu cuenta: su título, el día, los sitios con sus nombres y posiciones, las horas, las notas y los nombres que escribiste, y quién lo cambió por última vez y cuándo. Lo conservamos hasta que lo borras o eliminas tu cuenta. Mientras compartís Ethos for Two, tu pareja puede ver y cambiar tus citas y viajes guardados y ve tu nombre, igual que tú con los suyos; eso termina en cuanto dejáis de compartirla.",
        "Enlaces de socios: los botones para buscar vuelos, entradas o alquiler de coches pasan por la redirección de Travelpayouts (tpm.lv) hasta la web del socio, como Aviasales, Tiqets o Auto Europe. Tu navegador solo va a ellos si tocas uno: entonces reciben tu dirección IP y lo que recibe cualquier web, y el socio instala sus propias cookies, en su propia web, para atribuirnos la reserva. No cargamos sus scripts ni instalamos ninguna cookie suya en nuestra web, y lo que busques o reserves allí queda entre tú y ellos, según sus políticas de privacidad.",
      ],
    },
    {
      heading: "4. Reseñas",
      paragraphs: [
        "Si publicas una reseña, guardamos el sitio (su identificador de OpenStreetMap, su nombre y su posición), tus estrellas, el precio, la ocasión y el texto, el idioma y las fechas, vinculados a tu cuenta. Las reseñas son públicas: cualquiera puede leerlas, con tu nombre de pila (tomado de tu perfil, por ejemplo de Google) o «Alguien». Las reseñas se muestran sin ningún identificador de cuenta, así que nadie más puede saber qué reseñas proceden de la misma cuenta, y nunca mostramos tu correo. Puedes editar o borrar una reseña en cualquier momento, y al eliminar tu cuenta se borran tus reseñas.",
      ],
    },
    {
      heading: "5. Juegos",
      paragraphs: [
        "Los juegos para dos móviles usan una sala: un canal en directo del servicio en tiempo real de Supabase, con el nombre del código de la sala. Los nombres que escribes, quién está en la sala y las jugadas y los dibujos pasan por los servidores de Supabase hasta el otro móvil en tiempo real; no se guardan en nuestra base de datos, y la sala desaparece cuando se van los dos jugadores. Los nombres que escribes se muestran al otro jugador y se recuerdan en tu dispositivo para la próxima vez, y en la pestaña del navegador se guarda un identificador de jugador aleatorio. En Memory, las fotos que eliges se quedan en tu navegador y nunca se suben. Los juegos de un solo móvil funcionan por completo en tu dispositivo.",
      ],
    },
    {
      heading: "6. La lista de espera y el programa de creadores",
      paragraphs: [
        `Si te apuntaste a la lista de espera de Ethos for Two, guardamos tu correo, tu idioma y cuándo te apuntaste. Solo lo usamos para enviarte un correo cuando se lance. Puedes pedirnos que te borremos en cualquier momento escribiendo a ${E.email}.`,
        "Si te unes a nuestro programa de creadores, guardamos tu nombre, tus datos de contacto, tu código (la parte de tu enlace personal que te identifica), tu porcentaje de comisión, los datos de pago que nos des (como una cuenta bancaria o un servicio de pagos), las comisiones que te hemos pagado y las ventas hechas a través de tu enlace: cuántas, sus importes, los reembolsos y sus fechas. Los usamos para gestionar el programa, pagarte y llevar nuestra contabilidad. Solo te mostramos totales, nunca quién compró.",
        "Si escribes el código de descuento de un creador o llegas a través de su enlace personal y compras, el código del creador, y lo que descontó, quedan registrados con tu compra para que podamos pagarle su comisión. Para eso no se guarda nada en tu dispositivo: solo la pestaña abierta recuerda el enlace, y lo olvida al cerrarla o recargarla. El creador nunca sabe quién eres.",
      ],
    },
    {
      heading: "7. Analítica, informes de errores y registros",
      paragraphs: [
        "En todas las páginas, también en las de los regalos, usamos Vercel Web Analytics y Speed Insights para contar visitas y medir la velocidad de carga. No usan cookies. Registran datos como la página, la web de procedencia, el país aproximado y el tipo de navegador, dispositivo y sistema operativo. Antes de enviar nada, los enlaces de los regalos se acortan a «/g/[shortId]» y se eliminan los parámetros de la dirección, salvo los que indican de dónde viene la visita («ref» y «utm_»).",
        "También contamos algunos pasos concretos en esa misma analítica sin cookies: abrir el editor, empezar el regalo de una plantilla gratuita, ver la pantalla de publicar, tocar para pagar, marcar la casilla para pagar con Apple Pay o Google Pay y si después apareció ese botón o se cerró su hoja, completar una compra, elegir enviar una carta gratis como nota corta o que se te pida acortarla antes, ver qué saldría de un regalo antes de enviarlo gratis y elegir conservar sus fotos o cada palabra de su carta, ver una oferta de los extras de una plantilla gratuita o de un pack de juegos, marcar la casilla para añadir todas las plantillas, tocar un enlace de socio, guardar un recordatorio, guardar una cita o un viaje, ver la oferta de Ethos for Two cuando una cita guardada la necesita, abrir una cita entera en Mapas, empezar una respuesta, tocar «Guardar este regalo» y pedir su enlace, avanzar o saltarse la guía «Cómo funciona» y tocar un botón en la página de una ciudad. Estos eventos no llevan datos personales: como mucho una plantilla, un producto o un plan, un juego o un pack, un socio, una app de mapas, la página de una ciudad, un paso de la guía, dónde estaba el botón, cuántos avisos se pidieron, cuántas fotos tenía un regalo o cuánto medía su carta (un número, nunca las palabras) y datos de sí o no, como si habías iniciado sesión o tienes Ethos for Two; nunca quién eres, un regalo, una cita guardada ni lo que contienen. El enlace de un creador se cuenta igual, por su código en la dirección de la página. También una visita que nos llega desde la respuesta de un asistente de IA, un pin de Pinterest o un enlace de Instagram: contamos que vino de ahí, y nada más de ella.",
        "Cuando compras, guardamos con tu compra de dónde vino la visita que llevó a ella, para ver qué páginas y enlaces nuestros llevan a ventas: la primera página que abriste (su dirección sin lo que va después de «?» o «#», y una página privada, como la de un regalo, solo por su sección, nunca su dirección), la web o app que te envió (solo su nombre, como google.com), las etiquetas de campaña del enlace por el que llegaste (utm_source, utm_medium y utm_campaign) y de qué plataforma era el identificador de clic que llevaba (Meta, TikTok, Google, Microsoft o Pinterest; nunca el identificador). Sin tu consentimiento a las cookies no se guarda nada en tu dispositivo para esto: solo la pestaña abierta recuerda su primera página, y la olvida al cerrarla o recargarla. Si aceptaste las cookies, tu navegador también guarda tu primera visita durante 30 días (sección 12), para que una compra que hagas al volver siga contando para ella. Lo guardamos en nuestra propia base de datos junto con la compra, no en Stripe; si un pago no se completa, lo borramos a los 30 días.",
        "Microsoft Clarity (mapas de calor y grabaciones de sesión) solo funciona si aceptas las cookies en nuestro aviso, y nunca en las páginas de los regalos, el pago, el panel ni la página de tu cuenta. Registra cómo usas nuestras demás páginas, incluido el editor: clics, toques, desplazamientos, movimientos del ratón y lo que aparece en pantalla. En el editor, lo que escribes y subes queda oculto en esas grabaciones, así que el regalo que estás escribiendo no se captura. Usa cookies y está configurado para no usar almacenamiento publicitario. Puedes retirar tu consentimiento en cualquier momento con «Quitar cookies» en el pie de página: entonces detenemos Clarity y borramos sus cookies.",
        "El píxel de Meta (Meta Platforms Ireland, para nuestros anuncios en Facebook e Instagram) y el píxel de TikTok (TikTok Technology Limited, Irlanda, para nuestros anuncios en TikTok) también funcionan solo si aceptas las cookies en nuestro aviso. Nunca funcionan en las páginas de los regalos, el pago, el panel ni la página de tu cuenta, ni al iniciar sesión ni en ninguna página cuya dirección abra algo: el código de una tarjeta regalo, una invitación de For Two, un plan o un viaje compartido, tus citas guardadas. En nuestras demás páginas les dicen a Meta y a TikTok en qué página estás (su dirección, la página de la que vienes y los datos de tu navegador), qué plantilla miras o abres en el editor y si es gratuita o premium, cuándo ves un precio, cuándo tocas para pagar y cuándo compras: el importe, la moneda y lo que compraste. Lo usamos para ver qué anuncios nuestros llevan a compras y para volver a mostrar nuestros anuncios a quien abrió un regalo y no lo compró; Meta y TikTok lo usan para mostrar nuestros anuncios a personas a las que probablemente les interesen, y pueden vincularlo a tu cuenta con ellos si la tienes. Instalan sus propias cookies (sección 12). Desactivamos su recogida automática (toques, campos de formularios y datos de la página) donde nos lo permiten, e impedimos que envíen nada desde las páginas anteriores.",
        "Cuando compras después de aceptar, nuestro servidor también comunica esa compra a Meta (su API de conversiones) y a TikTok (su API de eventos), para que cuente una sola vez aunque tu navegador no la haya comunicado: el importe, la moneda y lo que compraste, tu correo electrónico como hash de un solo sentido (SHA-256) y, a Meta, tu país de la misma forma, sus identificadores de tu clic en un anuncio y de tu navegador, y el agente de usuario de tu navegador. Nunca tu nombre, tu dirección, un regalo ni nada de lo que contiene. Si no aceptaste, no se comunica ninguna compra tuya. Puedes retirar tu consentimiento en cualquier momento con «Quitar cookies» en el pie de página: entonces detenemos los píxeles, borramos sus cookies y no comunicamos ninguna de tus compras posteriores.",
        "La etiqueta de Google Ads (Google Ireland Limited, para nuestros anuncios en Google) funciona con el mismo consentimiento y queda fuera de las mismas páginas. Cuando se carga, una vez cada vez que abres o recargas una de nuestras otras páginas, le dice a Google la dirección de esa página, los datos de tu navegador y los identificadores de Google de tu clic en el anuncio y de tu navegador. Después solo comunica una cosa, cuando compras: el importe, la moneda y una referencia de la compra (para que una compra se cuente una sola vez), junto con la dirección de la página en la que estás en ese momento. No se le dice qué plantillas abres en el editor, cuándo ves un precio ni cuándo pulsas para pagar. Lo usamos para ver cuáles de nuestros anuncios en Google llevan a compras; Google puede vincularlo a tu cuenta con ellos si tienes una. Instala sus propias cookies (sección 12). Nuestro servidor no comunica nada a Google. «Quitar cookies» en el pie de página también detiene la etiqueta y borra sus cookies.",
        "Si algo falla en tu navegador, la página informa del error a nuestro propio servidor: el mensaje de error y un código, la ruta de la página (sin parámetros y con los enlaces de los regalos acortados), la plantilla y el agente de usuario de tu navegador. Va a los registros de nuestro alojamiento y a ningún otro sitio.",
        "Como cualquier web, nuestro proveedor de alojamiento registra datos técnicos de cada petición, como la dirección IP, el navegador, la dirección solicitada y la hora, para prestar el Servicio y protegerlo. Para evitar abusos, además contamos las peticiones de cada dirección IP (o, en el asistente de escritura, de cada cuenta) durante un máximo de una hora.",
      ],
    },
    {
      heading: "8. Para qué usamos los datos y con qué base legal",
      paragraphs: [
        "Para darte lo que pides (cuentas e inicio de sesión; crear, alojar y entregar regalos; hacer llegar las reacciones y las estadísticas de visualización a los remitentes; compras, Ethos for Two y tarjetas regalo; las citas guardadas y compartirlas con tu pareja; correos del servicio; los recordatorios que pides; reseñas; salas de juego; el asistente de escritura; las funciones de Citas; y, si eres creador, gestionar el programa y pagarte): la ejecución de nuestro contrato contigo (art. 6.1.b RGPD). Cuando no tenemos un contrato contigo, por ejemplo cuando abres un regalo que te han enviado, nuestro interés legítimo, y el del remitente, en entregar el regalo y sus reacciones (art. 6.1.f).",
        "Para mantener el Servicio seguro y en funcionamiento, prevenir el fraude y los abusos, que las reseñas sean auténticas, hacer cumplir nuestros términos, corregir errores, medir el uso con analítica sin cookies, ver qué páginas y enlaces llevan a compras, mencionar ofertas relacionadas en los correos del servicio que te enviamos de todos modos, enviar correos de ofertas a nuestros clientes en Estados Unidos y formular o defender reclamaciones: nuestros intereses legítimos (art. 6.1.f). Puedes oponerte (sección 13), y a los correos de ofertas en cualquier momento con el enlace para darte de baja de cada uno.",
        "Microsoft Clarity, los píxeles de Meta y de TikTok y los avisos de compra que les enviamos, la etiqueta de Google Ads, guardar tu primera visita en tu navegador, la lista de espera, los avisos de pagos sin terminar, los correos de ofertas que pides, los correos sobre un regalo que guardas y mostrar tu reacción en nuestra web: tu consentimiento (art. 6.1.a), dado en nuestro aviso de cookies, en el formulario de la lista de espera, con la casilla de la página de pago de Stripe, con la casilla de los correos de ofertas, en la página que abre «Guardar este regalo» (y confirmado por correo) o con la casilla al enviar una reacción. Puedes retirarlo en cualquier momento (en los correos, con el enlace para darte de baja; en una reacción, escribiéndonos); retirarlo no afecta a lo ya hecho.",
        ...(g ? [GROUP.es.basis] : []),
        "Para cumplir obligaciones legales, como las normas contables y fiscales (por eso se conservan los registros de compras y de pagos a creadores) y la normativa de consumo (por eso conservamos el registro de tu solicitud de desbloquear una compra de inmediato), y tramitar denuncias y órdenes según el Reglamento de Servicios Digitales: art. 6.1.c.",
      ],
    },
    {
      heading: "9. Con quién compartimos los datos",
      paragraphs: [
        "Proveedores que tratan datos por encargo nuestro, con contratos de encargo del tratamiento: Vercel (alojamiento, distribución de contenidos, registros, analítica sin cookies y ubicación aproximada de tu conexión); Supabase (base de datos, inicio de sesión, almacenamiento de archivos y salas de juego; nuestro proyecto está alojado en la UE, en Irlanda); Stripe (pagos y suscripciones); Resend (envío de nuestros correos); Mailchimp (envío de nuestros correos de ofertas); RevenueCat (compras hechas en nuestra app para iPhone); Microsoft (Clarity, solo con tu consentimiento); y Anthropic (el asistente de escritura y el chat de ayuda, solo cuando los usas).",
        "Empresas que actúan como responsables independientes, con sus propias políticas de privacidad: Stripe, para sus propias obligaciones legales y de prevención del fraude; Apple, en las compras y suscripciones hechas en nuestra app para iPhone, que vende y cobra ella; Etsy, en las compras hechas en nuestra tienda de Etsy, que vende y cobra ella; Google o Apple, si inicias sesión con ellos; Travelpayouts y los socios de viajes a los que enlaza, solo cuando tocas un enlace de socio; y los servicios de mapas, datos y contenidos mencionados en las secciones 1 a 3, que reciben tu dirección IP cuando tu navegador carga algo directamente de ellos (teselas del mapa, fotografías, avances y portadas de canciones). Nuestros servidores no les envían datos personales.",
        "Meta Platforms Ireland (Facebook e Instagram) y TikTok Technology Limited (Irlanda), solo si aceptas las cookies en nuestro aviso: los píxeles y los avisos de compra descritos en la sección 7. Cada uno de ellos y nosotros somos corresponsables de recoger esos datos y enviárselos; lo que hagan con ellos después se rige por sus propias políticas de privacidad, y las solicitudes al respecto se dirigen a ellos.",
        "Google Ireland Limited, solo si aceptas las cookies en nuestro aviso: la etiqueta de Google Ads descrita en la sección 7. Google y nosotros somos, cada uno por su cuenta, responsables de esos datos; lo que Google haga con ellos se rige por su propia política de privacidad, y las solicitudes al respecto se dirigen a Google.",
        "No vendemos ni alquilamos datos personales, y solo los usamos para publicidad como describe la sección 7: los píxeles de Meta y de TikTok, los avisos de compra y la etiqueta de Google Ads, con tu consentimiento. Los creadores ven cuántas ventas se han hecho a través de su enlace y su importe, nunca quién compró. Solo comunicamos datos a las autoridades cuando la ley lo exige. Si el Servicio o nuestra empresa pasan a otro titular, tus datos pueden transmitirse con ellos, sujetos a esta política.",
      ],
    },
    {
      heading: "10. Transferencias fuera del EEE",
      paragraphs: [
        "Algunos de estos proveedores tienen su sede en Estados Unidos o pueden acceder a los datos desde fuera del Espacio Económico Europeo. En ese caso, la transferencia se ampara en el Marco de Privacidad de Datos UE-EE. UU., para los proveedores adheridos a él, o en las cláusulas contractuales tipo de la Comisión Europea. Puedes pedirnos más información.",
      ],
    },
    {
      heading: "11. Cuánto tiempo conservamos los datos",
      paragraphs: [
        "Tu cuenta: hasta que la eliminas. Borradores guardados en tu cuenta: se borran automáticamente tras 7 días sin editarse (90 días si es un regalo despublicado porque su pago se reembolsó o se revirtió). Archivos subidos que ningún regalo usa: se borran a las 24 horas; cuando un regalo ya se ha abierto, también se borran las versiones anteriores de sus archivos que ya no usa.",
        "Regalos publicados y programados, sus archivos, los registros de visualización y las reacciones: hasta que borras el regalo o tu cuenta. Al borrarlos, los archivos se eliminan del almacenamiento y los registros de nuestra base de datos en ese momento; las copias de seguridad rutinarias caducan en un plazo de 30 días.",
        "Reseñas, y citas y viajes guardados: hasta que los borras o eliminas tu cuenta. Lista de espera: hasta que enviemos el correo del lanzamiento (después la borramos en un plazo de tres meses), hasta que nos pidas que te borremos o, como máximo, 24 meses después de apuntarte si no se ha lanzado. Recordatorios: hasta que los quitas o eliminas tu cuenta. Un regalo guardado: una dirección sin confirmar, siete días; una confirmada, con sus avisos, hasta que te das de baja o se borra el regalo. Correos de ofertas: el registro de tu sí, hasta que desmarcas la casilla, te das de baja o eliminas tu cuenta. La lista de bajas: el hash de tu dirección, mientras enviemos avisos de pagos sin terminar, ofertas dentro de nuestros correos, correos de ofertas o correos sobre regalos guardados.",
        ...(g ? [GROUP.es.kept] : []),
        "Compras: la normativa contable y fiscal nos obliga a conservar un registro de cada venta (en general, cinco años en Letonia y hasta diez años para los registros del IVA). Si eliminas tu cuenta, tus compras se quedan en nuestra base de datos durante ese tiempo, pero ya sin vincularse a ti: qué se compró, cuándo, el importe, el código del creador si lo hubo, de dónde vino la visita que llevó a ella (sección 7), el registro de tu solicitud de desbloquearla de inmediato, los datos de una tarjeta regalo y los identificadores de Stripe. Los registros de Ethos for Two (su plan, sus fechas y un registro de cada pago) se conservan igual, y también la ficha de cliente que Stripe guarda para una suscripción, que después se borra. Programa de creadores: mientras participes y, después, durante el tiempo que exija la normativa contable y fiscal para las comisiones que te pagamos.",
        "Registros y seguridad: contadores de límite de uso, hasta 1 hora; registros del alojamiento e informes de errores, hasta 30 días; registros de inicio de sesión y de seguridad, hasta 12 meses. Microsoft conserva los datos de Clarity durante los plazos que fija, actualmente hasta 13 meses; Meta y TikTok conservan lo que les envían los píxeles y los avisos de compra durante los plazos que fijan sus propias políticas, y Google conserva lo que le envía su etiqueta durante los plazos que fija la suya. Lo que se guarda en tu navegador (sección 12) permanece hasta que caduca o lo borras.",
      ],
    },
    {
      heading: "12. Cookies y tecnologías similares",
      paragraphs: [
        "Cookies necesarias, que no requieren consentimiento: las cookies de sesión de Supabase (sb-…-auth-token), que mantienen tu sesión iniciada hasta que la cierras o caduca; auth_next, que recuerda adónde llevarte después de iniciar sesión (10 minutos); ETHOS_LOCALE, que recuerda tu idioma (1 año); ethos_gift_…, que recuerda, cifrada, la contraseña de un regalo que has introducido (1 año, solo en la página de ese regalo); ethos_offer, que guarda un precio personal que has abierto desde uno de nuestros correos de ofertas, hasta que ese precio termina; ethos_start_from, que guarda desde qué regalo tuyo empieza el nuevo cuando tocas «Abrir mi regalo» en un correo de recordatorio (su ID, nunca lo que contiene), para que la galería empiece también desde él (2 horas); y ethos_reminder_for, que guarda de qué recordatorio tuyo era ese correo (solo su ID), para que el regalo que hagas desde él detenga los correos de ese recordatorio (10 días).",
        "Almacenamiento del navegador, en tu dispositivo, que hace funcionar el Servicio: tu elección sobre cookies (ethos-consent); los borradores del editor y sus archivos; tu última zona de búsqueda en Citas, tu plan, la cita guardada a la que está vinculado y el aeropuerto desde el que buscaste vuelos la última vez; los nombres de los juegos y un identificador de jugador; los números de referencia de los pagos hechos en este navegador (ethos:paid-here, los 10 últimos), que el editor nos envía cuando tu regalo tiene algo que pagar, para avisarte si ya lo has pagado en otra cuenta; una nota de 24 horas de los regalos que has abierto; una nota, hasta que cierras la pestaña, de que has empezado un regalo propio después de recibir uno, para contarlo una sola vez; y notas breves cuando respondes a un regalo que has recibido, empiezas un regalo a partir de un viaje, inicias sesión para guardar un plan (para que se guarde solo al volver) o vuelves después de pagar (para contar la compra una sola vez y, si aceptaste las cookies, guardarla en esa pestaña hasta que los píxeles de anuncios la comuniquen). Salvo esos números de referencia, nada de esto se nos envía por sí solo.",
        "Cookies analíticas y publicitarias, solo con tu consentimiento: las cookies de Microsoft Clarity (_clck y _clsk) y una entrada en el almacenamiento de sesión; las del píxel de Meta, _fbp (90 días) y, cuando llegas desde uno de nuestros anuncios, _fbc (90 días); y las del píxel de TikTok, _ttp y _tt_enable_cookie (13 meses), sus cookies de sesión (ttcsid…) y, cuando llegas desde uno de nuestros anuncios, ttclid; y las de la etiqueta de Google Ads: _gcl_au (90 días) y, cuando llegas desde uno de nuestros anuncios en Google, _gcl_aw (90 días). Cuando llegas desde uno de nuestros anuncios, también guardamos qué anuncio fue en el almacenamiento de tu navegador (ethos-ref, 7 días), para que una compra que hagas al volver siga contando para ese anuncio; si dices que no, o quitas las cookies más tarde, se borra. Del mismo modo, guardamos tu primera visita en el almacenamiento de tu navegador (ethos-first-visit, 30 días): la primera página que abriste, la web que te envió y las etiquetas de campaña del enlace, para que una compra que hagas al volver cuente para ella (sección 7); si dices que no, o quitas las cookies más tarde, se borra. Guardamos qué secciones de la web has abierto (regalos, citas, viajes, relaciones a distancia, juegos) y el día en que abriste cada una por última vez en el almacenamiento de tu navegador (ethos-rooms, 30 días), para contar cuántas personas usan más de una sección; solo se envía un aviso de que has usado dos, nunca la lista, y si dices que no, o quitas las cookies más tarde, se borra. Mientras probamos un cambio en una página, guardamos también qué versión de ella te mostramos en el almacenamiento de tu navegador (ethos-free-tier, ethos-pay-sheet, ethos-letter-keep), para que encuentres la misma cuando vuelvas; si dices que no, o quitas las cookies más tarde, se borra. Si marcas la casilla para pagar con Apple Pay o Google Pay en la hoja de pago, el script de pago de Stripe se carga en nuestra página e instala las cookies que Stripe necesita para cobrar con seguridad y evitar el fraude (__stripe_mid, 1 año; __stripe_sid, 30 minutos); van con el pago que has pedido, así que no esperan a la pregunta sobre cookies. Las páginas de pago de Stripe, las de inicio de sesión de Google o Apple y las webs de los socios de viajes a las que llegas con un enlace de socio instalan sus propias cookies en sus propios sitios. Puedes cambiar tu elección en cualquier momento con «Aceptar cookies» o «Quitar cookies» en el pie de página.",
      ],
    },
    {
      heading: "13. Tus derechos",
      paragraphs: [
        `Tienes derecho a acceder a tus datos y obtener una copia, a rectificarlos o suprimirlos, a limitar su tratamiento, a la portabilidad, a oponerte al tratamiento basado en nuestros intereses legítimos y a retirar tu consentimiento en cualquier momento. En la página de tu cuenta puedes descargar tus datos (cuenta, regalos, compras, desbloqueos, Ethos for Two, citas y viajes guardados, tarjetas regalo que has comprado, recordatorios, visualizaciones, reacciones, reseñas y la inscripción en la lista de espera, en un archivo JSON) y eliminar tu cuenta, y en la de recordatorios puedes verlos y quitarlos; para todo lo demás, escribe a ${E.email}.${g ? GROUP.es.export : ""}`,
        "Respondemos en el plazo de un mes, o de tres meses en solicitudes complejas, en cuyo caso te explicaremos por qué. Es gratuito, y puede que antes te pidamos que confirmes tu identidad. No tomamos decisiones sobre ti basadas únicamente en tratamientos automatizados que produzcan efectos jurídicos o te afecten de forma similarmente significativa.",
        "Puedes presentar una reclamación ante la Inspección Estatal de Datos de Letonia (Datu valsts inspekcija, dvi.gov.lv) o ante la autoridad de control del lugar donde vives o trabajas. Nos gustaría tener antes la oportunidad de ayudarte.",
        "Los destinatarios que quieran que se elimine una reacción o un registro de visualización pueden escribirnos con el enlace del regalo; lo eliminaremos e informaremos al remitente de que se ha retirado. Si un regalo o una reseña contiene información sobre ti que quieres que se retire, también puedes denunciarlo como explica la sección 13 de nuestros Términos del servicio.",
      ],
    },
    {
      heading: "14. Menores",
      paragraphs: [
        "El Servicio no está dirigido a menores. Debes tener al menos 16 años para crear una cuenta, publicar una reseña o comprar, y no recogemos a sabiendas datos de menores de esa edad; si sabemos que una cuenta pertenece a alguien menor de 16 años, la eliminamos. En los regalos que hace su familia pueden aparecer fotos y nombres de menores: el remitente es responsable de tener derecho a compartirlos, debe incluir solo lo que el regalo necesita y evitar cualquier dato que permita a desconocidos identificar o localizar a un menor, como su colegio o su dirección. Recuerda que cualquiera que tenga el enlace puede abrir un regalo.",
        ...(g ? [GROUP.es.children] : []),
      ],
    },
    {
      heading: "15. Seguridad",
      paragraphs: [
        "Los datos se cifran en tránsito y en reposo. Los archivos subidos se guardan en almacenamiento privado y se sirven mediante enlaces firmados que caducan, y las contraseñas de los regalos se guardan solo como hashes seguros. El acceso a los sistemas de producción está limitado a quienes lo necesitan y protegido con autenticación multifactor. Ningún sistema es perfectamente seguro: si una brecha pone en riesgo tus datos, actuaremos de inmediato y te informaremos a ti y a las autoridades como exige la ley.",
      ],
    },
    {
      heading: "16. Cambios y contacto",
      paragraphs: [`Publicaremos las actualizaciones aquí y avisaremos por correo a los titulares de cuentas de los cambios relevantes. Contacto: ${E.name}, ${E.address.replace("Latvia", "Letonia")}, ${E.email}.`],
    },
  ],
});

/**
 * The monthly idea (lib/lifecycle/monthly-idea.ts), in the terms and the privacy policy: what it is,
 * that the free version comes with it, and how to stop it. It ships switched off (MONTHLY_IDEA_EMAILS
 * unset), and a document must not describe an email nobody gets: like the group cards' paragraphs,
 * these are part of the documents only when `legalDocs(…, true)` is asked for, which the two pages do
 * while the setting is on. Off, both documents are word for word what they were.
 *
 * Each change is written against the paragraph as it reads today: `after` is the sentence or words the
 * new text follows (or replaces, with `replace`), `before` a new paragraph's next one. If a paragraph
 * is reworded and a change no longer finds its place, it throws, so tests/unit/legal.test.ts fails
 * instead of a document silently missing a part.
 */
type IdeaEdit = { doc: "terms" | "privacy"; section: number; only?: readonly LegalIdeaMode[] } & (
  | { find: string; after: string }
  | { find: string; replace: string }
  | { paragraphAfter: string; text: string }
  | { paragraphBefore: string; text: string }
);

/** The setting the documents describe (lib/lifecycle/monthly-idea.ts IdeaMode, without "off"). */
export type LegalIdeaMode = "optin" | "buyers" | "all";

/**
 * Who gets it, as the opening of the two paragraphs that describe it: everyone who sends a gift
 * ("all", the owner's choice); people who have bought from us, and anyone who ticks the offers box
 * where it mentions this email ("buyers"); or only those who tick that box ("optin").
 */
const IDEA_WHO: Record<LegalIdeaMode, Record<GiftLocale, { terms: string; privacy: string }>> = {
  all: {
    en: { terms: "After you send a gift, we email you", privacy: "after you send a gift, we email you" },
    es: { terms: "Después de enviar un regalo, te enviamos por correo", privacy: "después de enviar un regalo, te enviamos por correo" },
  },
  buyers: {
    en: {
      terms: "If you have bought from us, or you tick the box for offer emails where it mentions this email, then after you send a gift we email you",
      privacy: "if you have bought from us, or you tick the box for offer emails where it mentions this email, then after you send a gift we email you",
    },
    es: {
      terms: "Si nos has comprado algo, o marcas la casilla de los correos de ofertas donde se menciona este correo, después de enviar un regalo te enviamos por correo",
      privacy: "si nos has comprado algo, o marcas la casilla de los correos de ofertas donde se menciona este correo, después de enviar un regalo te enviamos por correo",
    },
  },
  optin: {
    en: { terms: "If you tick the box for offer emails and it mentions this email, we also send you", privacy: "if you tick the box for offer emails and it mentions this email, we also send you" },
    es: {
      terms: "Si marcas la casilla de los correos de ofertas y en ella se menciona este correo, también te enviamos",
      privacy: "si marcas la casilla de los correos de ofertas y en ella se menciona este correo, también te enviamos",
    },
  },
};

/**
 * How the screen a gift is sent from tells them, and how they turn it off there, as each setting
 * really does it: the line with "Don't send these" after a send that starts it ("all", and a buyer's
 * send in "buyers"), or the offers box itself, whose untick stops it (lib/lifecycle/monthly-idea.ts
 * permitted reads the box in every setting).
 */
const IDEA_TOLD: Record<LegalIdeaMode, Record<GiftLocale, string>> = {
  all: {
    en: "We tell you so on the screen you send the gift from, with a button to turn it off there.",
    es: "Te lo decimos en la pantalla desde la que envías el regalo, con un botón para desactivarlo allí mismo.",
  },
  buyers: {
    en: "We tell you so on the screen you send the gift from, with a button there to turn it off; if it came with the box, unticking the box turns it off too.",
    es: "Te lo decimos en la pantalla desde la que envías el regalo, con un botón para desactivarlo allí mismo; si llegó con la casilla, desmarcarla también lo desactiva.",
  },
  optin: {
    en: "The box says so on the screen you send the gift from, and unticking it there turns it off.",
    es: "La casilla lo dice en la pantalla desde la que envías el regalo, y desmarcarla allí lo desactiva.",
  },
};

export const IDEA_LEGAL: Record<GiftLocale, IdeaEdit[]> = {
  en: [
    {
      doc: "terms",
      section: 1,
      only: ["all"],
      find: "(up to 500 characters, without photos).",
      after:
        " The free version comes with one email a month from us, with a gift idea, for a year after your last gift; you can stop it in any of those emails or on your account's reminders page, and stopping it never takes down a gift you've sent (section 5).",
    },
    {
      doc: "terms",
      section: 5,
      paragraphAfter: "If you ask us to remind you of a date",
      text: "{who} one gift idea a month, for a year after your last gift, on about the day of the month your gift went out (for a gift you scheduled, the day it opens). {told}{free} You can stop these emails with the link in any of them or on your account's reminders page; they stay off if you send another gift, and nothing happens to the gifts you've sent.",
    },
    {
      doc: "terms",
      section: 6,
      find: "and not together with every template or a second gift.",
      after:
        " The first monthly idea email (section 5) may carry one, once per account: it is lower than the usual price, lasts seven days, and can't be combined with a personal price from an offer email or with two more gifts.",
    },
    {
      doc: "privacy",
      section: 1,
      paragraphBefore: "Offer emails: ",
      text: "The monthly idea: {who} one gift idea a month, for a year after your last gift, and tell you so on the screen you send it from. For this we store, linked to your account: the day you last sent a gift, your language, that gift's template (only so the idea is a different one), the sentence you were shown or ticked and when, the last month we wrote to you, whether the one-time price was sent or used, and your stop if you gave one. The email names nobody and never includes anything from a gift you made; it has no tracking pixel, and we don't record who opens it or who taps its links. If you buy after tapping one, we note with that purchase that it came from this email, and whether the one-time price was used. We send it through Resend. Stop it with the link in any of these emails, on the screen you send a gift from, or on your account's reminders page; it then stays off, also if you send another gift, and your gifts stay online.",
    },
    {
      doc: "privacy",
      section: 8,
      only: ["all"],
      find: "send offer emails to our customers in the United States",
      after: ", send the monthly idea to people who have sent a gift (they are told when they send it, and can turn it off there or in any email)",
    },
    {
      doc: "privacy",
      section: 8,
      only: ["buyers"],
      find: "send offer emails to our customers in the United States",
      after: ", send the monthly idea to customers who have sent a gift (they are told when they send it, and can turn it off there or in any email)",
    },
    { doc: "privacy", section: 8, find: "and to offer emails at any time with the unsubscribe link in each one.", replace: "and to offer emails and the monthly idea at any time with the link in each one." },
    { doc: "privacy", section: 8, find: "the offer emails you ask for", replace: "the offer emails you ask for and, where the box for offer emails you ticked names it, the monthly idea" },
    {
      doc: "privacy",
      section: 11,
      find: "or delete your account. The unsubscribe list:",
      replace: "or delete your account. The monthly idea: its record, until you delete your account; if you stop it, we keep that it is stopped, so that sending another gift doesn't start it again. The unsubscribe list:",
    },
    { doc: "privacy", section: 11, find: "offer emails or emails about kept gifts", replace: "offer emails, the monthly idea or emails about kept gifts" },
    { doc: "privacy", section: 12, find: "from one of our offer emails", replace: "from one of our emails" },
    { doc: "privacy", section: 13, find: "reminders, views", replace: "reminders, the monthly idea, views" },
  ],
  es: [
    {
      doc: "terms",
      section: 1,
      only: ["all"],
      find: "(hasta 500 caracteres, sin fotos).",
      after:
        " La versión gratuita incluye un correo nuestro al mes, con una idea de regalo, durante un año desde tu último regalo; puedes dejar de recibirlo desde cualquiera de esos correos o desde la página de recordatorios de tu cuenta, y dejar de recibirlo nunca retira un regalo que ya has enviado (sección 5).",
    },
    {
      doc: "terms",
      section: 5,
      paragraphAfter: "Si nos pides que te recordemos una fecha",
      text: "{who} una idea de regalo al mes, durante un año desde tu último regalo, más o menos el día del mes en que salió tu regalo (si lo programaste, el día en que se abre). {told}{free} Puedes dejar de recibir estos correos con el enlace de cualquiera de ellos o desde la página de recordatorios de tu cuenta; siguen desactivados aunque envíes otro regalo, y a los regalos que has enviado no les pasa nada.",
    },
    {
      doc: "terms",
      section: 6,
      find: "ni con un segundo regalo.",
      after:
        " El primer correo de la idea del mes (sección 5) puede traer uno, una sola vez por cuenta: es más bajo que el precio habitual, dura siete días y no se puede combinar con el precio personal de un correo de ofertas ni con dos regalos más.",
    },
    {
      doc: "privacy",
      section: 1,
      paragraphBefore: "Correos de ofertas: ",
      text: "La idea del mes: {who} una idea de regalo al mes, durante un año desde tu último regalo, y te lo decimos en la pantalla desde la que lo envías. Para ello guardamos, vinculado a tu cuenta: el día en que enviaste tu último regalo, tu idioma, la plantilla de ese regalo (solo para que la idea sea otra), la frase que se te mostró o que marcaste y cuándo, el último mes en que te escribimos, si el precio de un solo uso se envió o se usó, y tu baja si la pediste. El correo no nombra a nadie y nunca incluye nada de un regalo que hayas hecho; no lleva píxel de seguimiento y no registramos quién lo abre ni quién pulsa sus enlaces. Si compras después de pulsar uno, anotamos con esa compra que vino de este correo y si se usó el precio de un solo uso. Lo enviamos a través de Resend. Puedes dejar de recibirlo con el enlace de cualquiera de estos correos, en la pantalla desde la que envías un regalo o en la página de recordatorios de tu cuenta; a partir de ahí sigue desactivado aunque envíes otro regalo, y tus regalos siguen en línea.",
    },
    {
      doc: "privacy",
      section: 8,
      only: ["all"],
      find: "enviar correos de ofertas a nuestros clientes en Estados Unidos",
      after: ", enviar la idea del mes a quienes han enviado un regalo (se les avisa al enviarlo y pueden desactivarla allí o en cualquier correo)",
    },
    {
      doc: "privacy",
      section: 8,
      only: ["buyers"],
      find: "enviar correos de ofertas a nuestros clientes en Estados Unidos",
      after: ", enviar la idea del mes a los clientes que han enviado un regalo (se les avisa al enviarlo y pueden desactivarla allí o en cualquier correo)",
    },
    {
      doc: "privacy",
      section: 8,
      find: "y a los correos de ofertas en cualquier momento con el enlace para darte de baja de cada uno.",
      replace: "y a los correos de ofertas y a la idea del mes en cualquier momento con el enlace de cada correo.",
    },
    { doc: "privacy", section: 8, find: "los correos de ofertas que pides", replace: "los correos de ofertas que pides y, si la casilla de los correos de ofertas que marcaste la nombra, la idea del mes" },
    {
      doc: "privacy",
      section: 11,
      find: "o eliminas tu cuenta. La lista de bajas:",
      replace: "o eliminas tu cuenta. La idea del mes: su registro, hasta que eliminas tu cuenta; si la desactivas, guardamos que está desactivada para que enviar otro regalo no la vuelva a activar. La lista de bajas:",
    },
    { doc: "privacy", section: 11, find: "correos de ofertas o correos sobre regalos guardados", replace: "correos de ofertas, la idea del mes o correos sobre regalos guardados" },
    { doc: "privacy", section: 12, find: "desde uno de nuestros correos de ofertas", replace: "desde uno de nuestros correos" },
    { doc: "privacy", section: 13, find: "recordatorios, visualizaciones", replace: "recordatorios, la idea del mes, visualizaciones" },
  ],
};

/** In "all" only: the free version is sent by ticking the Terms box. */
const IDEA_FREE: Record<GiftLocale, string> = {
  en: " To send the free version, you tick a box to accept these terms, this paragraph included.",
  es: " Para enviar la versión gratuita, marcas una casilla con la que aceptas estos términos, este párrafo incluido.",
};

/** The document with the monthly idea's changes made (IDEA_LEGAL) for `mode`. Throws when one finds no place. */
function withIdea(doc: LegalDoc, kind: "terms" | "privacy", locale: GiftLocale, mode: LegalIdeaMode): LegalDoc {
  const sections = doc.sections.map((s) => ({ ...s, paragraphs: [...s.paragraphs] }));
  const fill = (text: string) =>
    text.replace("{who}", IDEA_WHO[mode][locale][kind]).replace("{told}", IDEA_TOLD[mode][locale]).replace("{free}", mode === "all" ? IDEA_FREE[locale] : "");
  for (const edit of IDEA_LEGAL[locale].filter((e) => e.doc === kind && (!e.only || e.only.includes(mode)))) {
    const section = sections.find((s) => s.heading.startsWith(`${edit.section}. `));
    if (!section) throw new Error(`monthly idea: no section ${edit.section} in the ${locale} ${kind}`);
    const where = (needle: string) => {
      const i = section.paragraphs.findIndex((p) => p.includes(needle));
      if (i < 0) throw new Error(`monthly idea: “${needle}” not found in ${locale} ${kind} ${edit.section}`);
      return i;
    };
    if ("paragraphAfter" in edit) section.paragraphs.splice(where(edit.paragraphAfter) + 1, 0, fill(edit.text));
    else if ("paragraphBefore" in edit) section.paragraphs.splice(where(edit.paragraphBefore), 0, fill(edit.text));
    else {
      const i = where(edit.find);
      section.paragraphs[i] = section.paragraphs[i].replace(edit.find, "after" in edit ? edit.find + edit.after : edit.replace);
    }
  }
  return { ...doc, sections };
}

/**
 * The date letter (lib/lifecycle/date-letter.ts): one date idea a week by email to addresses that ask
 * for it in the box on the date, trips and long-distance pages and blog posts. It ships switched off
 * (DATE_LETTER unset), and a document must not describe an email nobody gets: like the monthly
 * idea's, these changes are part of the privacy policy only when `legalDocs(…, …, true)` is asked
 * for, which the two pages do while the setting is on. Off, both documents are word for word what
 * they were. They are made before the monthly idea's, and none of their needles is inside one of
 * IDEA_LEGAL's, so both find their places either way (tests/unit/legal.test.ts L2). Shown and
 * changed: docs/marketing/growth-build/reports/letter-legal-changes.md.
 */
type LetterEdit = { section: number } & ({ find: string; after: string } | { find: string; replace: string } | { paragraphBefore: string; text: string });

export const LETTER_LEGAL: Record<GiftLocale, LetterEdit[]> = {
  en: [
    {
      section: 1,
      paragraphBefore: "Offer emails: ",
      text: "The date letter: if you ask for it in the box on our date, trips or long-distance pages or our blog posts, we email you one date idea a week, on Thursdays. We store your email address, your language, the sentence you agreed to, the page you signed up on (its address only), when you asked and when you confirmed, the last week we wrote to you, a day the letter waited so that two of our emails didn’t reach you together, and your stop if you gave one. Unless you are signed in with that address, nothing is sent weekly until you press the button in the confirming email; an address that never confirms is deleted after 30 days. The letter names nobody and has no tracking pixel, and we don’t record who opens it or who taps its links; if you buy after tapping one, we note with that purchase that it came from the letter. We send it through Resend. Every letter has a link that stops it at once (your mail app may also show its own unsubscribe button); we delete your address 30 days after you stop, or straight away if you delete an account with the same address. If you tell us from the confirming email that it wasn’t you, we delete the address and keep only a one-way hash of it on our unsubscribe list, so no optional email from us reaches it again.",
    },
    { section: 1, find: "we send no other emails and no newsletters.", replace: "we send no other emails." },
    { section: 8, find: "the waitlist and checkout reminder emails,", after: " the date letter," },
    { section: 8, find: "on the waitlist form,", after: " in the date letter’s sign-up form," },
    { section: 11, find: "Reminders: until you remove them or delete your account.", after: " The date letter: an address never confirmed, 30 days; a confirmed one, until you stop it, and 30 days after that." },
    { section: 11, find: "emails about kept gifts.", after: " It is also kept while we send the date letter." },
    { section: 13, find: "reviews and waitlist sign-up, as a JSON file", replace: "reviews, waitlist sign-up and date letter sign-up, as a JSON file" },
  ],
  es: [
    {
      section: 1,
      paragraphBefore: "Correos de ofertas: ",
      text: "La carta de citas: si la pides en el formulario de nuestras páginas de citas, de viajes o de relaciones a distancia o de los artículos del blog, te enviamos por correo una idea de cita a la semana, los jueves. Guardamos tu dirección de correo, tu idioma, la frase que aceptaste, la página en la que te apuntaste (solo su dirección), cuándo la pediste y cuándo la confirmaste, la última semana en que te escribimos, un día en que la carta esperó para que no te llegaran dos correos nuestros a la vez, y tu baja si la diste. Salvo que hayas iniciado sesión con esa dirección, no se envía nada cada semana hasta que pulsas el botón del correo de confirmación; una dirección que nunca se confirma se borra a los 30 días. La carta no nombra a nadie ni lleva píxel de seguimiento, y no registramos quién la abre ni quién pulsa sus enlaces; si compras después de pulsar uno, anotamos con esa compra que vino de la carta. La enviamos a través de Resend. Cada carta trae un enlace que la detiene al momento (tu aplicación de correo puede mostrar además su propio botón de baja); borramos tu dirección 30 días después de que la dejes, o enseguida si eliminas una cuenta con la misma dirección. Si desde el correo de confirmación nos dices que no fuiste tú, borramos la dirección y guardamos solo un hash irreversible de ella en nuestra lista de bajas, así que no volverá a recibir ningún correo opcional nuestro.",
    },
    { section: 1, find: "no enviamos ningún otro correo ni boletines.", replace: "no enviamos ningún otro correo." },
    { section: 8, find: "la lista de espera, los avisos de pagos sin terminar,", after: " la carta de citas," },
    { section: 8, find: "en el formulario de la lista de espera,", after: " en el de la carta de citas," },
    { section: 11, find: "Recordatorios: hasta que los quitas o eliminas tu cuenta.", after: " La carta de citas: una dirección sin confirmar, 30 días; una confirmada, hasta que te das de baja, y 30 días más." },
    { section: 11, find: "correos sobre regalos guardados.", after: " También se conserva mientras enviemos la carta de citas." },
    { section: 13, find: "reseñas y la inscripción en la lista de espera, en un archivo JSON", replace: "reseñas y la inscripción en la lista de espera y en la carta de citas, en un archivo JSON" },
  ],
};

/** The id of the date letter's paragraph in the privacy policy: the box's "Privacy" link goes there. */
export const LETTER_ANCHOR = "date-letter";

/** The privacy policy with the date letter's changes made (LETTER_LEGAL). Throws when one finds no place. */
function withLetter(doc: LegalDoc, locale: GiftLocale): LegalDoc {
  const sections = doc.sections.map((s) => ({ ...s, paragraphs: [...s.paragraphs] }));
  for (const edit of LETTER_LEGAL[locale]) {
    const section = sections.find((s) => s.heading.startsWith(`${edit.section}. `));
    if (!section) throw new Error(`date letter: no section ${edit.section} in the ${locale} privacy policy`);
    const where = (needle: string) => {
      const i = section.paragraphs.findIndex((p) => p.includes(needle));
      if (i < 0) throw new Error(`date letter: “${needle}” not found in ${locale} privacy ${edit.section}`);
      return i;
    };
    if ("paragraphBefore" in edit) {
      section.paragraphs.splice(where(edit.paragraphBefore), 0, edit.text);
      // Its anchor, for the box's "Privacy" link (/legal/privacy#date-letter).
      section.ids = { ...section.ids, [edit.text]: LETTER_ANCHOR };
    }
    else {
      const i = where(edit.find);
      section.paragraphs[i] = section.paragraphs[i].replace(edit.find, "after" in edit ? edit.find + edit.after : edit.replace);
    }
  }
  return { ...doc, sections };
}

/**
 * What the privacy policy says about the email about a gift left unsent (lib/lifecycle/unsent-gift.ts)
 * and about "Email me this gift" (app/api/gift/later). Both ship switched off, and a document must
 * not describe an email nobody gets: like the date letter's, these changes are part of the policy
 * only while their switch is on (the privacy page asks legalDocs for them). Off, the policy is word
 * for word what it was. None of their needles is inside one of LETTER_LEGAL's or IDEA_LEGAL's, so
 * all three find their places in any combination (tests/unit/unsent-gift.test.tsx).
 */
export type UnsentLegal = { reminder: boolean; emailMe: boolean };

export const UNSENT_LEGAL: Record<GiftLocale, Record<keyof UnsentLegal, LetterEdit[]>> = {
  en: {
    reminder: [
      { section: 1, paragraphBefore: "Offer emails: ", text: "The reminder about an unsent gift: if you are signed in, work on a gift on a premium template (you add a photo, or spend a couple of minutes on it), leave it unsent, and neither buy anything nor send any gift after starting it, we email you once, about a day later, to say that it is still saved and on which day it will be deleted (unsent gifts are deleted after 7 days untouched). The email names the template and nothing from the gift: no name, photo or word of it. To decide whether to send it we read the gift's template, its dates and how many photos it holds, never what is in them. It is one email for a gift, and at most one to an account in any week. We say so under the sign-in form. It has an unsubscribe link (your mail app may also show its own unsubscribe button); if you use it, we keep a one-way hash of your address (not the address itself) on the list we check before sending, the same one as for the checkout reminder, and send no more of them." },
      { section: 8, find: "send offer emails to our customers in the United States,", after: " remind you once of a gift you left unsent in your account," },
      { section: 8, find: "and to offer emails at any time with the unsubscribe link in each one.", after: " The reminder about an unsent gift carries the same link." },
    ],
    emailMe: [{ section: 1, paragraphBefore: "Offer emails: ", text: "“Email me this gift”: if you aren't signed in and ask for it on the screen a gift is sent from, we send the address you type one email with a link back to that gift's editor. Your gift stays on your device: nothing of it is sent to us. We don't store the address either: the link carries it, encrypted, and works for 7 days. Opening the link signs you in to an account with that address, making one if there is none (which sends the welcome email), and from then on the editor saves the gift to that account, as it does for anyone signed in. We send at most two of these to an address in a day, and to count them we keep a one-way hash of the address for a day. If someone else typed your address, you can ignore the email: nothing is kept unless the link is opened, and its “Never email me” link puts a one-way hash of your address on the list we check before sending." }],
  },
  es: {
    reminder: [
      { section: 1, paragraphBefore: "Correos de ofertas: ", text: "El recordatorio de un regalo sin enviar: si has iniciado sesión, trabajas en un regalo de una plantilla premium (le añades una foto o le dedicas un par de minutos), lo dejas sin enviar y no compras nada ni envías ningún regalo después de empezarlo, te escribimos una vez, alrededor de un día después, para decirte que sigue guardado y qué día se borrará (los regalos sin enviar se borran tras 7 días sin tocarlos). El correo nombra la plantilla y nada del regalo: ni un nombre, ni una foto, ni una palabra. Para decidir si lo enviamos leemos la plantilla del regalo, sus fechas y cuántas fotos tiene, nunca lo que hay en ellas. Es un solo correo por regalo, y como mucho uno por cuenta a la semana. Lo decimos debajo del formulario para iniciar sesión. Incluye un enlace para darte de baja (puede que tu app de correo también muestre su propio botón para darte de baja); si lo usas, guardamos un hash unidireccional de tu dirección (no la dirección) en la lista que consultamos antes de enviar, la misma que para el aviso de un pago sin terminar, y no te enviamos más." },
      { section: 8, find: "enviar correos de ofertas a nuestros clientes en Estados Unidos", after: ", recordarte una vez un regalo que dejaste sin enviar en tu cuenta" },
      { section: 8, find: "y a los correos de ofertas en cualquier momento con el enlace para darte de baja de cada uno.", after: " El recordatorio de un regalo sin enviar trae el mismo enlace." },
    ],
    emailMe: [{ section: 1, paragraphBefore: "Correos de ofertas: ", text: "«Envíame este regalo por correo»: si no has iniciado sesión y lo pides en la pantalla desde la que se envía un regalo, enviamos a la dirección que escribes un correo con un enlace para volver al editor de ese regalo. Tu regalo se queda en tu dispositivo: no nos llega nada de él. Tampoco guardamos la dirección: el enlace la lleva, cifrada, y funciona durante 7 días. Al abrir el enlace entras en una cuenta con esa dirección, que se crea si no existe (y entonces recibes el correo de bienvenida), y desde ese momento el editor guarda el regalo en esa cuenta, como hace con cualquiera que ha iniciado sesión. Enviamos como mucho dos de estos correos a una dirección al día, y para contarlos guardamos un hash unidireccional de la dirección durante un día. Si otra persona escribió tu dirección, puedes ignorar el correo: no se guarda nada si no se abre el enlace, y su enlace «No escribirme nunca» pone un hash unidireccional de tu dirección en la lista que consultamos antes de enviar." }],
  },
};

/** The privacy policy with the unsent-gift emails' changes made (UNSENT_LEGAL). Throws when one finds no place. */
function withUnsent(doc: LegalDoc, locale: GiftLocale, on: UnsentLegal): LegalDoc {
  const edits = [...(on.reminder ? UNSENT_LEGAL[locale].reminder : []), ...(on.emailMe ? UNSENT_LEGAL[locale].emailMe : [])];
  if (edits.length === 0) return doc;
  const sections = doc.sections.map((sec) => ({ ...sec, paragraphs: [...sec.paragraphs] }));
  for (const edit of edits) {
    const section = sections.find((sec) => sec.heading.startsWith(`${edit.section}. `));
    if (!section) throw new Error(`unsent gift: no section ${edit.section} in the ${locale} privacy policy`);
    const where = (needle: string) => {
      const i = section.paragraphs.findIndex((p) => p.includes(needle));
      if (i < 0) throw new Error(`unsent gift: “${needle}” not found in ${locale} privacy ${edit.section}`);
      return i;
    };
    if ("paragraphBefore" in edit) section.paragraphs.splice(where(edit.paragraphBefore), 0, edit.text);
    else {
      const i = where(edit.find);
      section.paragraphs[i] = section.paragraphs[i].replace(edit.find, "after" in edit ? edit.find + edit.after : edit.replace);
    }
  }
  return { ...doc, sections };
}

/**
 * What the privacy policy says about the request for a review that Trustpilot sends for us
 * (lib/lifecycle/review-invite.ts). It ships switched off (REVIEW_INVITE_EMAILS, lib/lifecycle/review-flag.ts),
 * and a document must not describe an email nobody gets: like the unsent-gift emails', these changes
 * are part of the policy only while the switch is on (the privacy page asks legalDocs for them). Off,
 * the policy is word for word what it was. They are made after UNSENT_LEGAL's and before IDEA_LEGAL's,
 * and none of their needles is inside one of LETTER_LEGAL's, UNSENT_LEGAL's or IDEA_LEGAL's, nor
 * does any of their texts land inside one of IDEA_LEGAL's needles, so all of them find their places
 * in any combination (tests/unit/review-invite.test.tsx).
 */
export const REVIEW_LEGAL: Record<GiftLocale, LetterEdit[]> = {
  en: [
    { section: 1, paragraphBefore: "Offer emails: ", text: "The request for a review: a day after a gift of yours goes out (for a gift you scheduled, the day it opens), if you have bought something from us, we ask Trustpilot, an independent review site, to email you once to ask for a review of Ethos. For that we give Trustpilot your email address, the name on your account if it has one, the language of your account and the reference of your purchase, and nothing from the gift. Trustpilot sends the invitation for us and uses those details only for that; a review you write there is under Trustpilot's own privacy policy. It is one request for each account, ever, and we make it only if we told you on the screen you sent a gift from that we email you after a gift (or you ticked a box saying so), and you haven't turned those emails off or unsubscribed from our optional emails. Every buyer that is true of is asked, whatever their gift. We keep that we asked, when, and which gift it followed, until you delete your account, so that we never ask twice." },
    { section: 8, find: "send offer emails to our customers in the United States,", after: " ask you once for a review of Ethos a day after a gift of yours goes out," },
    { section: 8, find: "and to offer emails at any time with the unsubscribe link in each one.", after: " Trustpilot's request for a review has its own unsubscribe link." },
    { section: 9, find: "Mailchimp (sending our offer emails);", after: " Trustpilot (sending the request for a review);" },
    { section: 11, find: "Reminders: until you remove them or delete your account.", after: " The request for a review: that we asked, when, and after which gift, until you delete your account." },
    { section: 11, find: "for as long as we send the checkout reminder,", after: " the request for a review," },
    { section: 13, find: "gift cards you bought,", after: " the request for a review we made for you," },
  ],
  es: [
    { section: 1, paragraphBefore: "Correos de ofertas: ", text: "La petición de una reseña: un día después de que salga un regalo tuyo (si lo programaste, el día en que se abre), si nos has comprado algo, pedimos a Trustpilot, un sitio de reseñas independiente, que te escriba una vez para pedirte una reseña de Ethos. Para eso damos a Trustpilot tu dirección de correo, el nombre de tu cuenta si lo tiene, el idioma de tu cuenta y la referencia de tu compra, y nada del regalo. Trustpilot envía la invitación por encargo nuestro y solo usa esos datos para eso; una reseña que escribas allí queda sujeta a la política de privacidad de Trustpilot. Es una sola petición por cuenta, una sola vez, y solo la hacemos si en la pantalla desde la que enviaste un regalo te dijimos que te escribimos después de un regalo (o marcaste una casilla que lo decía) y no has desactivado esos correos ni te has dado de baja de nuestros correos opcionales. Se la pedimos a todas las personas que han comprado y cumplen eso, sea cual sea su regalo. Guardamos que te la pedimos, cuándo y después de qué regalo, hasta que eliminas tu cuenta, para no pedírtela nunca dos veces." },
    { section: 8, find: "enviar correos de ofertas a nuestros clientes en Estados Unidos", after: ", pedirte una vez una reseña de Ethos un día después de que salga un regalo tuyo" },
    { section: 8, find: "y a los correos de ofertas en cualquier momento con el enlace para darte de baja de cada uno.", after: " La petición de una reseña de Trustpilot trae su propio enlace para darte de baja." },
    { section: 9, find: "Mailchimp (envío de nuestros correos de ofertas);", after: " Trustpilot (envío de la petición de una reseña);" },
    { section: 11, find: "Recordatorios: hasta que los quitas o eliminas tu cuenta.", after: " La petición de una reseña: que te la pedimos, cuándo y después de qué regalo, hasta que eliminas tu cuenta." },
    { section: 11, find: "mientras enviemos avisos de pagos sin terminar,", after: " la petición de una reseña," },
    { section: 13, find: "tarjetas regalo que has comprado,", after: " la petición de una reseña que hicimos por ti," },
  ],
};

/** The privacy policy with the review request's changes made (REVIEW_LEGAL). Throws when one finds no place. */
function withReview(doc: LegalDoc, locale: GiftLocale): LegalDoc {
  const sections = doc.sections.map((sec) => ({ ...sec, paragraphs: [...sec.paragraphs] }));
  for (const edit of REVIEW_LEGAL[locale]) {
    const section = sections.find((sec) => sec.heading.startsWith(`${edit.section}. `));
    if (!section) throw new Error(`review request: no section ${edit.section} in the ${locale} privacy policy`);
    const where = (needle: string) => {
      const i = section.paragraphs.findIndex((p) => p.includes(needle));
      if (i < 0) throw new Error(`review invite: “${needle}” not found in ${locale} privacy ${edit.section}`);
      return i;
    };
    if ("paragraphBefore" in edit) section.paragraphs.splice(where(edit.paragraphBefore), 0, edit.text);
    else {
      const i = where(edit.find);
      section.paragraphs[i] = section.paragraphs[i].replace(edit.find, "after" in edit ? edit.find + edit.after : edit.replace);
    }
  }
  return { ...doc, sections };
}

/**
 * The terms and the privacy policy. `group` adds what they say about group cards (GROUP above): the
 * pages pass groupGiftsEnabled(), so the paragraphs appear on the day group cards go on sale and
 * not before. `idea` adds the monthly idea's (IDEA_LEGAL above) in the same way, as the setting
 * describes it: the pages pass ideaMode(), and "off" (the default) changes nothing. `letter` adds the
 * date letter's (LETTER_LEGAL above) to the privacy policy: the pages pass dateLetterOn(); false (the
 * default) changes nothing. `unsent` adds the two unsent-gift emails' (UNSENT_LEGAL above), each while
 * its own switch is on. `review` adds the review request's (REVIEW_LEGAL above): the privacy page passes
 * reviewInvitesOn(); false (the default) changes nothing.
 */
export function legalDocs(
  group: boolean,
  idea: LegalIdeaMode | "off" = "off",
  letter = false,
  unsent: UnsentLegal = { reminder: false, emailMe: false },
  review = false,
): Record<"terms" | "privacy", Record<GiftLocale, LegalDoc>> {
  const plain = { en: privacyEn(group), es: privacyEs(group) };
  const lettered = letter ? { en: withLetter(plain.en, "en"), es: withLetter(plain.es, "es") } : plain;
  const unsentDone = { en: withUnsent(lettered.en, "en", unsent), es: withUnsent(lettered.es, "es", unsent) };
  const privacy = review ? { en: withReview(unsentDone.en, "en"), es: withReview(unsentDone.es, "es") } : unsentDone;
  const docs = { terms: { en: termsEn(group), es: termsEs(group) }, privacy };
  if (idea === "off") return docs;
  return {
    terms: { en: withIdea(docs.terms.en, "terms", "en", idea), es: withIdea(docs.terms.es, "terms", "es", idea) },
    privacy: { en: withIdea(docs.privacy.en, "privacy", "en", idea), es: withIdea(docs.privacy.es, "privacy", "es", idea) },
  };
}

/** As they read while group cards are switched off, which is how they read today. */
export const LEGAL_DOCS = legalDocs(false);

/**
 * "Withdraw from a purchase" (/legal/withdraw), linked from the footer and the account page: the
 * withdrawal function EU consumer law asks for (CRD art. 11a). It stays for good now: Ethos for Two
 * is a service, so every buyer of it keeps the right for 14 days, tickbox or not. The button is a
 * prefilled email, so a withdrawal needs no account and nothing on our side can fail to record it.
 */
export type WithdrawDoc = LegalDoc & { action: { label: string; subject: string; body: string } };

export const WITHDRAW_DOCS: Record<GiftLocale, WithdrawDoc> = {
  en: {
    title: "Withdraw from a purchase",
    intro: "If you're a consumer in the EU or the UK and the right to cancel still applies to something you bought, you can withdraw from the purchase without giving a reason and get your money back: all of it, or for Ethos for Two, all but the days it ran. This page says when that is, and how.",
    action: {
      label: "Email us to withdraw",
      subject: "Withdrawal from a purchase",
      body: "I withdraw from my contract for the following purchase.\n\nWhat I bought:\nBought on:\nEmail address I paid with:\nName:\n",
    },
    sections: [
      {
        heading: "1. When the right to cancel applies",
        paragraphs: [
          "A gift card whose code hasn't been redeemed: within 14 days of buying it (Terms of Service, section 8).",
          "Templates, “Make it special”, upgrades and game packs you bought without ticking the box on Stripe's checkout page that asks us to unlock them straight away, for example before our checkout had that box, or on the rare occasion Stripe's page couldn't show it: within 14 days of buying, or longer where the law gives you longer. Your receipt email says whether you ticked it. If you're not sure, write to us anyway: we'll check and tell you.",
          "Ethos for Two, monthly, yearly or the one-year pass: within 14 days of subscribing or buying, whether or not you ticked the box. If you asked for it to start straight away, we refund what you paid minus the days it ran until you told us; if you didn't tick the box, or it hadn't started yet (a pass renewal bought ahead), we refund it all (Terms of Service, sections 7 and 9).",
        ],
      },
      {
        heading: "2. When it doesn't",
        paragraphs: [
          "If you ticked that box for templates, “Make it special”, an upgrade or a game pack, you asked us to unlock your purchase straight away and acknowledged that you then lose the right to cancel, so it ended when the purchase reached your account (Terms of Service, section 9). After its 14 days, Ethos for Two can still be canceled at any time: that stops its renewals, and it runs to the end of the period you've paid for (section 7).",
          "Your other rights stay. If something you bought doesn't work as described, we put it right or refund you (section 10). And our guarantee: if a gift you paid for won't open or play properly on the recipient's phone or computer and we can't fix it, tell us within 30 days of buying and we'll refund you in full.",
        ],
      },
      {
        heading: "3. How to withdraw",
        paragraphs: [
          `The button above opens an email to us with the subject filled in and a short form to complete. Send it from the address you paid with, or tell us which address that was, and say what you bought. You don't have to give a reason or use the form: any clear message to ${E.email} before the time runs out is enough.`,
          "We confirm by email that we've received it, and refund you within 14 days, to the same payment method and at no cost to you: everything you paid or, for Ethos for Two you asked to start straight away, all but the days it ran. What you bought is then removed from your account: gifts that need an unlock go back to your drafts (section 10), and a gift card's code stops working. Ethos for Two ends at once for both of you and isn't charged again; if you paid for the days it ran, gifts published in them stay online.",
        ],
      },
    ],
  },
  es: {
    title: "Desistir de una compra",
    intro: "Si eres consumidor en la UE o en el Reino Unido y el derecho de desistimiento sigue aplicándose a algo que has comprado, puedes desistir de la compra sin dar ninguna explicación y recuperar tu dinero: todo o, en Ethos for Two, todo salvo los días que estuvo activo. Esta página explica cuándo y cómo.",
    action: {
      label: "Escríbenos para desistir",
      subject: "Desistimiento de una compra",
      body: "Desisto de mi contrato para la siguiente compra.\n\nQué compré:\nComprado el:\nCorreo con el que pagué:\nNombre:\n",
    },
    sections: [
      {
        heading: "1. Cuándo se aplica el derecho de desistimiento",
        paragraphs: [
          "Una tarjeta regalo cuyo código no se ha canjeado: en los 14 días siguientes a la compra (Términos del servicio, sección 8).",
          "Plantillas, «Hazlo especial», el paso a «Todo» y packs de juegos que hayas comprado sin marcar la casilla de la página de pago de Stripe en la que nos pides que los desbloqueemos de inmediato, por ejemplo antes de que nuestra página de pago tuviera esa casilla, o en la rara ocasión en que la página de Stripe no pudo mostrarla: en los 14 días siguientes a la compra, o durante más tiempo si la ley te lo concede. El correo con el recibo indica si la marcaste. Si no estás seguro, escríbenos de todos modos: lo comprobamos y te lo decimos.",
          "Ethos for Two, mensual, anual o el pase de un año: en los 14 días siguientes a la suscripción o la compra, marcaras o no la casilla. Si pediste que empezara de inmediato, te devolvemos lo que pagaste menos los días que estuvo activo hasta que nos lo comunicaste; si no marcaste la casilla, o aún no había empezado (una renovación del pase comprada por adelantado), te lo devolvemos todo (Términos del servicio, secciones 7 y 9).",
        ],
      },
      {
        heading: "2. Cuándo no se aplica",
        paragraphs: [
          "Si marcaste esa casilla en plantillas, «Hazlo especial», el paso a «Todo» o un pack de juegos, pediste que desbloqueáramos tu compra de inmediato y reconociste que así perdías el derecho de desistimiento, que terminó cuando la compra llegó a tu cuenta (Términos del servicio, sección 9). Pasados sus 14 días, Ethos for Two se puede seguir cancelando en cualquier momento: así se detienen sus renovaciones, y sigue activa hasta el final del periodo que has pagado (sección 7).",
          "Tus demás derechos siguen ahí. Si algo que has comprado no funciona como se describe, lo arreglamos o te devolvemos el dinero (sección 10). Y nuestra garantía: si un regalo que has pagado no se abre o no se reproduce bien en el móvil o el ordenador de quien lo recibe y no podemos arreglarlo, avísanos en los 30 días siguientes a la compra y te devolvemos el importe íntegro.",
        ],
      },
      {
        heading: "3. Cómo desistir",
        paragraphs: [
          `El botón de arriba abre un correo para nosotros con el asunto ya escrito y un breve formulario que rellenar. Envíalo desde la dirección con la que pagaste, o dinos cuál era, e indica qué compraste. No tienes que dar ninguna explicación ni usar el formulario: basta con cualquier mensaje claro a ${E.email} antes de que termine el plazo.`,
          "Te confirmamos por correo que lo hemos recibido y te hacemos el reembolso en un plazo de 14 días, con el mismo medio de pago y sin ningún coste para ti: todo lo que pagaste o, en Ethos for Two si pediste que empezara de inmediato, todo salvo los días que estuvo activo. Después retiramos de tu cuenta lo que compraste: los regalos que necesitan un desbloqueo vuelven a tus borradores (sección 10), y el código de una tarjeta regalo deja de funcionar. Ethos for Two termina en ese momento para los dos y no se vuelve a cobrar; si pagaste por los días que estuvo activo, los regalos publicados en esos días siguen en línea.",
        ],
      },
    ],
  },
};

/**
 * Who receives copyright notices, as 17 U.S.C. § 512(c)(2) wants it shown: name, address, phone and
 * email, the same as in the US Copyright Office's directory (docs/COPYRIGHT.md): change one, change both.
 * The number is the public one, for these notices; the page prints no phone line while `phone` is null.
 */
export const COPYRIGHT_AGENT: { phone: string | null } = { phone: "+1 (332) 283-5656" };

/**
 * Copyright notices and counter-notices (/legal/copyright), linked from the footer and the terms: the
 * notice-and-takedown steps of 17 U.S.C. § 512, beside the Digital Services Act's in terms s.13. The
 * two lists are the statute's own ((c)(3)(A) and (g)(3)); don't shorten them.
 */
export type CopyrightDoc = LegalDoc & { action: { label: string; subject: string; body: string } };

const agentLine = (locale: GiftLocale) => {
  const phone = COPYRIGHT_AGENT.phone ? `${locale === "es" ? "teléfono" : "phone"} ${COPYRIGHT_AGENT.phone}, ` : "";
  return locale === "es"
    ? `Agente designado para avisos de derechos de autor: Copyright Agent, ${E.name}, ${E.address.replace("Latvia", "Letonia")}, ${phone}${E.email}.`
    : `Designated agent for copyright notices: Copyright Agent, ${E.name}, ${E.address}, ${phone}${E.email}.`;
};

export const COPYRIGHT_DOCS: Record<GiftLocale, CopyrightDoc> = {
  en: {
    title: "Copyright",
    intro: `People add their own photos, music, video and words to ${B}. If something here uses your work without permission, tell us and we'll deal with it quickly. This page says what to send, what we do with it, and how to answer if your own content was taken down. It follows the US Digital Millennium Copyright Act (DMCA, 17 U.S.C. § 512), and you can use it wherever you live.`,
    action: {
      label: "Email a copyright notice",
      subject: "Copyright notice",
      body: "1. The work that was copied (a description, or a link to the original):\n\n2. The link on tryethos.io to what copies it, and which part (photo, song, text…):\n\n3. My name, address, phone number and email:\n\n4. I have a good faith belief that the use described above is not authorized by the copyright owner, its agent or the law.\n\n5. The information in this notice is accurate and, under penalty of perjury, I am the owner of the copyright or authorized to act for the owner.\n\n6. Signature (type your full name):\n",
    },
    sections: [
      {
        heading: "1. Where to send a notice",
        paragraphs: [agentLine("en"), "Email is the fastest way. This contact is for copyright only: for anything else that is illegal or breaks our rules, see section 13 of our Terms of Service."],
      },
      {
        heading: "2. What a notice must include",
        paragraphs: [
          "The work you say was copied, or a list of them if there are several.",
          "The link to the gift or page that copies it, and which part of it, so that we can find it.",
          "How to reach you: your name, address, phone number and email.",
          "This statement: “I have a good faith belief that the use described is not authorized by the copyright owner, its agent or the law.”",
          "This statement: “The information in this notice is accurate and, under penalty of perjury, I am the owner of the copyright or authorized to act for the owner.”",
          "Your signature. Typing your full name is enough.",
          "Before you write, consider whether the use could be allowed by law, such as fair use or quotation. Someone who knowingly misrepresents that something infringes can have to pay the damages it causes.",
        ],
      },
      {
        heading: "3. What we do with it",
        paragraphs: [
          "When a notice is complete, we promptly remove the content or block access to it, and tell you. If something is missing, we write back and ask for it.",
          "If we have the email address of the person who posted it, we tell them what was removed and why, and send them the notice, including the name and contact details in it, so that they can answer. If you'd rather they didn't see your own details, send the notice through a representative.",
        ],
      },
      {
        heading: "4. If your content was removed by mistake",
        paragraphs: [
          `If you had the right to use it, or we took down the wrong thing, send a counter-notice to the same address, ${E.email}. It must include:`,
          "What was removed, and the link where it was.",
          "This statement: “I swear, under penalty of perjury, that I have a good faith belief that the material was removed or disabled as a result of mistake or misidentification.”",
          "Your name, address and phone number, and a statement that you consent to the jurisdiction of the US federal district court for the district where you live or, if you live outside the United States, of any district where we may be found, and that you will accept service of process from the person who sent the notice or their agent.",
          "Your signature. Typing your full name is enough.",
          "We send the counter-notice to the person who complained. Unless they tell us they have gone to court over it, we put the content back no sooner than 10 and no later than 14 business days after we received your counter-notice.",
          "You can also ask us to look at the decision again without a counter-notice, as section 13 of our Terms of Service explains. Nothing on this page limits your rights under the law of the country where you live.",
        ],
      },
      {
        heading: "5. Repeat infringers",
        paragraphs: ["We close the accounts of people who repeatedly infringe copyright, in appropriate circumstances. A notice that was withdrawn, or successfully answered with a counter-notice, doesn't count against an account."],
      },
    ],
  },
  es: {
    title: "Derechos de autor",
    intro: `Las personas añaden a ${B} sus propias fotos, música, vídeos y textos. Si algo de lo que hay aquí usa tu obra sin permiso, dínoslo y nos ocuparemos con rapidez. Esta página explica qué enviar, qué hacemos con ello y cómo responder si lo retirado era tuyo. Sigue la ley estadounidense de derechos de autor en internet (DMCA, 17 U.S.C. § 512), y puedes usarla vivas donde vivas.`,
    action: {
      label: "Enviar un aviso por correo",
      subject: "Aviso de derechos de autor",
      body: "1. La obra copiada (una descripción o un enlace al original):\n\n2. El enlace de tryethos.io a lo que la copia, y qué parte (foto, canción, texto…):\n\n3. Mi nombre, dirección, teléfono y correo:\n\n4. Creo de buena fe que el uso descrito no está autorizado por el titular de los derechos, su representante ni la ley.\n\n5. La información de este aviso es exacta y, bajo pena de perjurio, soy el titular de los derechos o estoy autorizado a actuar en su nombre.\n\n6. Firma (escribe tu nombre completo):\n",
    },
    sections: [
      {
        heading: "1. Dónde enviar un aviso",
        paragraphs: [agentLine("es"), "El correo electrónico es la vía más rápida. Este contacto es solo para derechos de autor: para cualquier otra cosa ilegal o que incumpla nuestras normas, consulta la sección 13 de nuestros Términos del servicio."],
      },
      {
        heading: "2. Qué debe incluir un aviso",
        paragraphs: [
          "La obra que dices que se ha copiado, o una lista si son varias.",
          "El enlace al regalo o a la página que la copia, y qué parte es, para que podamos encontrarla.",
          "Cómo contactar contigo: tu nombre, dirección, teléfono y correo.",
          "Esta declaración: «Creo de buena fe que el uso descrito no está autorizado por el titular de los derechos, su representante ni la ley».",
          "Esta declaración: «La información de este aviso es exacta y, bajo pena de perjurio, soy el titular de los derechos o estoy autorizado a actuar en su nombre».",
          "Tu firma. Basta con escribir tu nombre completo.",
          "Antes de escribir, piensa si la ley podría permitir ese uso, como el uso legítimo (fair use) o la cita. Quien afirma a sabiendas y en falso que algo infringe derechos puede tener que pagar los daños que cause.",
        ],
      },
      {
        heading: "3. Qué hacemos con él",
        paragraphs: [
          "Cuando un aviso está completo, retiramos el contenido o bloqueamos el acceso a él sin demora, y te lo decimos. Si falta algo, te escribimos para pedírtelo.",
          "Si tenemos el correo de quien lo publicó, le decimos qué se ha retirado y por qué, y le enviamos el aviso, con el nombre y los datos de contacto que contenga, para que pueda responder. Si prefieres que no vea tus datos, envía el aviso a través de un representante.",
        ],
      },
      {
        heading: "4. Si tu contenido se retiró por error",
        paragraphs: [
          `Si tenías derecho a usarlo, o retiramos lo que no era, envía una contranotificación a la misma dirección, ${E.email}. Debe incluir:`,
          "Qué se retiró y el enlace donde estaba.",
          "Esta declaración: «Juro, bajo pena de perjurio, que creo de buena fe que el material se retiró o se bloqueó por un error o una identificación equivocada».",
          "Tu nombre, dirección y teléfono, y una declaración de que aceptas la jurisdicción del tribunal federal de distrito de Estados Unidos del lugar donde vives o, si vives fuera de Estados Unidos, la de cualquier distrito en el que se nos pueda encontrar, y de que aceptarás las notificaciones judiciales de quien envió el aviso o de su representante.",
          "Tu firma. Basta con escribir tu nombre completo.",
          "Enviamos la contranotificación a quien se quejó. Salvo que nos diga que ha acudido a los tribunales por ello, volvemos a publicar el contenido no antes de 10 ni después de 14 días hábiles desde que recibimos tu contranotificación.",
          "También puedes pedirnos que revisemos la decisión sin una contranotificación, como explica la sección 13 de nuestros Términos del servicio. Nada de esta página limita los derechos que te da la ley del país donde vives.",
        ],
      },
      {
        heading: "5. Infractores reincidentes",
        paragraphs: ["Cerramos las cuentas de quienes infringen derechos de autor de forma reiterada, cuando las circunstancias lo justifican. Un aviso que se retiró, o al que se respondió con éxito con una contranotificación, no cuenta en contra de una cuenta."],
      },
    ],
  },
};
