import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { roomOf } from "@/components/marketing/rooms";
import { groupShelfWords } from "@/components/templates/group-shelf-words";
import { GROUP_CARDS_PATH, groupCardTemplates } from "@/content/group-cards";
import { pageUpdated } from "@/content/page-dates";
import { SITE } from "@/config/site";
import { CELEBRATE_GIFTS_LIVE, CELEBRATE_GIFT_SLUGS } from "@/templates/held";
import en from "../../messages/en.json";
import es from "../../messages/es.json";

/**
 * The group cards' own page (/group-cards) and its tile in the row of occasions: there while group
 * cards are live (templates/held.ts), and nowhere at all while they are held back. The suite runs
 * both ways (GROUP_GIFTS_ENABLED on and off).
 */
const urls = sitemap().map((entry) => entry.url);
const t = (key: string) => key;

describe("the group cards' page", () => {
  it("lists the group cards, and only them", () => {
    expect(groupCardTemplates().map((m) => m.slug).sort()).toEqual(CELEBRATE_GIFTS_LIVE ? [...CELEBRATE_GIFT_SLUGS].sort() : []);
  });

  it("is in the sitemap in both languages, with a date, only while group cards are live", () => {
    expect(urls.includes(`${SITE.url}${GROUP_CARDS_PATH}`)).toBe(CELEBRATE_GIFTS_LIVE);
    expect(urls.includes(`${SITE.url}/es${GROUP_CARDS_PATH}`)).toBe(CELEBRATE_GIFTS_LIVE);
    expect(Boolean(pageUpdated(GROUP_CARDS_PATH))).toBe(CELEBRATE_GIFTS_LIVE);
  });

  it("the row gets its tile, and where it leads, only while group cards are live", () => {
    const words = groupShelfWords(t);
    if (!CELEBRATE_GIFTS_LIVE) return expect(words).toBeUndefined();
    expect(words).toMatchObject({ tile: "templates.group.tile", href: GROUP_CARDS_PATH });
  });

  it("is in the header's Gifts room", () => {
    expect(roomOf(GROUP_CARDS_PATH)).toBe("gifts");
  });

  it("has its words in both languages, the search result's within what a result shows", () => {
    for (const words of [en.templates.group, es.templates.group]) {
      for (const key of ["tile", "pageTitle", "pageLine", "metaTitle", "metaDescription"] as const) expect(words[key], key).toBeTruthy();
      expect(words.metaTitle.length).toBeLessThanOrEqual(60);
      expect(words.metaDescription.length).toBeLessThanOrEqual(160);
      // A tile's name is two short lines at most.
      expect(words.tile.length).toBeLessThanOrEqual(14);
    }
  });
});
