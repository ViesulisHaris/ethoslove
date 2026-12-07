import { ClientMessages } from "@/i18n/client-messages";

/**
 * Only there to send the group cards' page its share of the message catalogue (src/i18n/client-namespaces.ts):
 * the gallery's and the occasions' words, as /templates has them. The group cards' own words are not
 * among them; the page reads those on the server and hands them down.
 */
export default async function GroupCardsLayout({ children, params }: LayoutProps<"/[currency]/[locale]/group-cards">) {
  const { locale } = await params;
  return (
    <ClientMessages scope="(marketing)/group-cards/layout" locale={locale}>
      {children}
    </ClientMessages>
  );
}
