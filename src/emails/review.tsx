import { Column, Link, Row, Section, Text } from "@react-email/components";
import { BRAND } from "@/config/brand";
import { EmailLayout, P, Quiet } from "./layout";

type L = "en" | "es";
export type Stars = 1 | 2 | 3 | 4 | 5;
export const STARS: readonly Stars[] = [1, 2, 3, 4, 5];

/**
 * Where a review of Ethos is written: Trustpilot's page for the site's domain, with the stars the
 * reader tapped already chosen. It names nobody: the same five addresses go to everyone.
 */
export const reviewUrl = (stars?: Stars): string => `https://www.trustpilot.com/evaluate/${BRAND.domain}${stars ? `?stars=${stars}` : ""}`;

export function reviewInviteSubject(locale: L): string {
  return locale === "es" ? "¿Qué tal fue tu regalo?" : "How did your gift go?";
}

const muted = "#6F665F";
// The site's rose at rest: the five stars are the same and none is chosen until one is tapped.
const star = "#E58FA9";

const WORDS: Record<L, { preview: string; heading: string; went: string; ask: string; tap: string; low: string; high: string; opens: string; footer: string; out: string; label: (n: Stars) => string }> = {
  en: {
    preview: "One tap, and a sentence if you have one.",
    heading: "How did it go?",
    went: "Your gift went out yesterday.",
    ask: "Would you tell other people what making it was like?",
    tap: "Tap a star to start",
    low: "Bad",
    high: "Excellent",
    opens: "It opens Trustpilot, an independent review site, with your stars chosen. A sentence is enough, and any rating helps.",
    footer: "You're getting this because you sent a gift with Ethos. We ask once.",
    out: "Unsubscribe",
    label: (n) => (n === 1 ? "1 star" : `${n} stars`),
  },
  es: {
    preview: "Un toque, y una frase si la tienes.",
    heading: "¿Qué tal fue?",
    went: "Tu regalo salió ayer.",
    ask: "¿Les cuentas a los demás cómo fue hacerlo?",
    tap: "Toca una estrella para empezar",
    low: "Malo",
    high: "Excelente",
    opens: "Se abre Trustpilot, un sitio de reseñas independiente, con tus estrellas ya elegidas. Con una frase basta, y cualquier valoración ayuda.",
    footer: "Recibes esto porque enviaste un regalo con Ethos. Lo pedimos una sola vez.",
    out: "Darme de baja",
    label: (n) => (n === 1 ? "1 estrella" : `${n} estrellas`),
  },
};

/**
 * The one email that asks for a review (lib/lifecycle/review-invite.ts): a day after someone's gift
 * goes out, once per account. Five stars, each a link; the tap is the whole action.
 *
 * Trustpilot's rules for businesses shape every word of it: everyone is asked the same way and at
 * the same point, the wording leans neither way ("any rating helps", never "if you liked it"), all
 * five stars look alike, and nothing is offered for a review. It names nothing from the gift.
 */
export function ReviewInviteEmail({ locale, unsubscribeUrl }: { locale: L; unsubscribeUrl: string }) {
  const w = WORDS[locale];
  return (
    <EmailLayout lang={locale} preview={w.preview} heading={w.heading} footer={w.footer} footerLink={{ label: w.out, href: unsubscribeUrl }}>
      <P>
        {w.went} {w.ask}
      </P>
      <Section style={{ margin: "6px 0 16px", background: "#FFFFFF", border: "1px solid #E6DFD4", borderRadius: 16, padding: "18px 10px 14px" }}>
        <Text style={{ margin: "0 0 6px", fontSize: 13, lineHeight: 1.4, color: muted, textAlign: "center", letterSpacing: 0.2 }}>{w.tap}</Text>
        <Row>
          {STARS.map((n) => (
            <Column key={n} align="center" style={{ width: "20%", textAlign: "center" }}>
              <Link href={reviewUrl(n)} title={w.label(n)} aria-label={w.label(n)} style={{ display: "inline-block", padding: "6px 4px", fontSize: 44, lineHeight: "48px", color: star, textDecoration: "none" }}>
                ★
              </Link>
            </Column>
          ))}
        </Row>
        <Row>
          <Column style={{ width: "50%", paddingLeft: 12 }}>
            <Text style={{ margin: 0, fontSize: 12, lineHeight: 1.4, color: muted }}>{w.low}</Text>
          </Column>
          <Column style={{ width: "50%", paddingRight: 12 }}>
            <Text style={{ margin: 0, fontSize: 12, lineHeight: 1.4, color: muted, textAlign: "right" }}>{w.high}</Text>
          </Column>
        </Row>
      </Section>
      <Quiet>{w.opens}</Quiet>
    </EmailLayout>
  );
}
