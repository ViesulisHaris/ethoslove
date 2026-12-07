import { listManifests } from "@/templates/manifests";

/** The group cards' own page: the gallery narrowed to the gifts a group signs, opened by the "Group cards" tile in the row of occasions. */
export const GROUP_CARDS_PATH = "/group-cards";

/**
 * The gifts sold as group cards, in the catalogue's order. Empty while they are held back
 * (templates/held.ts), and then the page is a 404, the row has no tile and the sitemap no line.
 */
export const groupCardTemplates = () => listManifests().filter((m) => m.features.group);
