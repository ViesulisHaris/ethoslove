import { Body, Html, Text } from "@react-email/components";

type L = "en" | "es";

/** What Trustpilot reads from the email: its own field names (its guide "Add a structured data snippet for Automatic Feedback Service"). */
export type ReviewSnippet = { recipientEmail: string; recipientName?: string; referenceId: string; locale: "en-US" | "es-ES" };

/**
 * The buyer, as Trustpilot wants them. The name is left out when the account has none (Trustpilot then
 * greets them without one), and it is cut to a length no real name passes. The language picks
 * Trustpilot's page: its Spanish one for a Spanish account, its main one for everyone else.
 */
export function reviewSnippet({ to, name, locale, referenceId }: { to: string; name: string | null; locale: L; referenceId: string }): ReviewSnippet {
  const recipientName = name?.replace(/\s+/g, " ").trim().slice(0, 80);
  return { recipientEmail: to, ...(recipientName ? { recipientName } : {}), referenceId, locale: locale === "es" ? "es-ES" : "en-US" };
}

/**
 * The snippet as it sits in the email. `<` is written as its JSON escape, so nothing in a name can
 * close the script element it sits in; Trustpilot reads the same value either way.
 */
export const snippetJson = (snippet: ReviewSnippet): string => JSON.stringify(snippet, null, 1).replace(/</g, "\\u003c");

/** The subject carries the reference, where Trustpilot also looks for one. Nobody but Trustpilot reads it. */
export const reviewTriggerSubject = (referenceId: string): string => `Review invitation ${referenceId}`;

/**
 * The email that tells Trustpilot to invite one buyer (lib/lifecycle/review-invite.ts). It goes to the
 * business's own Trustpilot address and to nobody else: the buyer never sees it. Trustpilot reads the
 * script element and sends its own invitation; the line of text is for a person who opens it by mistake.
 */
export function ReviewTriggerEmail({ snippet }: { snippet: ReviewSnippet }) {
  return (
    <Html lang="en">
      <Body>
        <Text>A request for Trustpilot to invite one customer of Ethos to write a review. Sent by tryethos.io.</Text>
        <script type="application/json+trustpilot" dangerouslySetInnerHTML={{ __html: snippetJson(snippet) }} />
      </Body>
    </Html>
  );
}
