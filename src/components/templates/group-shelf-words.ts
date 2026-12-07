import { GROUP_CARDS_PATH, groupCardTemplates } from "@/content/group-cards";

/**
 * The gallery's words for group cards: the tile in the row of occasions and where it leads, the
 * shelf's small label, its heading, the line under it, and the badge on a card.
 */
export type GroupShelfWords = { tile: string; href: string; eyebrow: string; title: string; line: string; badge: string };

/**
 * Those words, or nothing while group cards are held back (templates/held.ts), so no page carries
 * them then. Every page with the row of occasions gets them, whatever its own cards: the tile
 * stands in the row on all of them, as every occasion's does. Read on the server and handed to the
 * gallery as props: a group card's words are kept out of what layouts send to the browser
 * (i18n/client-namespaces.ts, GROUP_WORDS.server lists `templates.group`).
 */
export function groupShelfWords(t: (key: `templates.group.${"tile" | "shelfEyebrow" | "shelfTitle" | "shelfLine" | "badge"}`) => string): GroupShelfWords | undefined {
  if (groupCardTemplates().length === 0) return undefined;
  return { tile: t("templates.group.tile"), href: GROUP_CARDS_PATH, eyebrow: t("templates.group.shelfEyebrow"), title: t("templates.group.shelfTitle"), line: t("templates.group.shelfLine"), badge: t("templates.group.badge") };
}
