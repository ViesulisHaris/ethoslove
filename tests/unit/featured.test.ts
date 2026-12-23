import { describe, expect, it } from "vitest";
import { featuredFor, FUNNY_SLUGS, galleryShelves, HOME_PICKS, LATER_SLUGS, NEW_SLUGS, POPULAR_SLUGS, sectionTemplates } from "@/config/featured";
import { listManifests } from "@/templates/manifests";

describe("what the gallery leads with", () => {
  const manifests = listManifests();
  const slugs = new Set(manifests.map((m) => m.slug));

  it("only features templates that exist, and none of them twice", () => {
    for (const slug of [...POPULAR_SLUGS, ...NEW_SLUGS]) expect(slugs.has(slug), slug).toBe(true);
    expect(new Set([...POPULAR_SLUGS, ...NEW_SLUGS]).size).toBe(POPULAR_SLUGS.length + NEW_SLUGS.length);
  });

  it("keeps the best sellers to one row of four, all of them premium", () => {
    expect(POPULAR_SLUGS).toHaveLength(4);
    expect(POPULAR_SLUGS[0]).toBe("bouquet");
    for (const slug of POPULAR_SLUGS) expect(manifests.find((m) => m.slug === slug)?.tier, slug).toBe("premium");
  });

  it("leads what is new with the five winter gifts of December, then the four for a couple", () => {
    expect(NEW_SLUGS).toEqual(["the-ornament", "christmas-cracker", "the-stocking", "build-a-snowman", "northern-lights", "box-of-chocolates", "fireflies", "the-last-piece", "darkroom"]);
  });

  it("shelves every template exactly once: best sellers, new, then the rest in the order given, out of season last", () => {
    const shelves = sectionTemplates(manifests);
    expect(shelves.map((s) => s.id)).toEqual(["popular", "new", "all"]);
    expect(shelves[0].items.map((m) => m.slug)).toEqual([...POPULAR_SLUGS]);
    expect(shelves[1].items.map((m) => m.slug)).toEqual([...NEW_SLUGS]);
    const all = shelves.flatMap((s) => s.items.map((m) => m.slug));
    expect(all).toHaveLength(manifests.length);
    expect(new Set(all).size).toBe(manifests.length);
    const rest = manifests.filter((m) => !featuredFor(m.slug)).map((m) => m.slug);
    const later: readonly string[] = LATER_SLUGS;
    expect(shelves[2].items.map((m) => m.slug)).toEqual([...rest.filter((s) => !later.includes(s)), ...rest.filter((s) => later.includes(s))]);
  });

  it("closes the gallery with the gifts out of season, all of them real and none on another shelf", () => {
    for (const slug of LATER_SLUGS) {
      expect(slugs.has(slug), slug).toBe(true);
      expect(featuredFor(slug), slug).toBeUndefined();
    }
    const last = sectionTemplates(manifests).at(-1)!.items.slice(-LATER_SLUGS.length).map((m) => m.slug);
    expect([...last].sort()).toEqual([...LATER_SLUGS].sort());
    // The Letter is no longer behind them.
    const order = sectionTemplates(manifests).flatMap((s) => s.items.map((m) => m.slug));
    expect(order.indexOf("the-letter")).toBeLessThan(order.indexOf("seance"));
  });

  it("drops a shelf a filter has emptied, heading and all", () => {
    const free = sectionTemplates(manifests.filter((m) => m.tier === "free"));
    expect(free.map((s) => s.id)).toEqual(["all"]);
    expect(sectionTemplates([])).toEqual([]);
    expect(sectionTemplates([{ slug: "not-a-template" }]).map((s) => s.id)).toEqual(["all"]);
  });

  it("gives the group cards a shelf of their own under the best sellers, each gift still listed once", () => {
    const g = { group: { min: 3, max: 25 } };
    const items = [{ slug: "the-letter" }, { slug: "jar", features: g }, { slug: "the-ornament" }, { slug: "bouquet" }, { slug: "cake", features: g }, { slug: "seance" }];
    const shelves = galleryShelves(items);
    expect(shelves.map((s) => s.id)).toEqual(["popular", "group", "new", "all"]);
    expect(shelves[1].items.map((m) => m.slug)).toEqual(["jar", "cake"]);
    expect(shelves.flatMap((s) => s.items.map((m) => m.slug)).sort()).toEqual(items.map((m) => m.slug).sort());
    // With no best seller in the list (a filter took them), the group cards lead.
    expect(galleryShelves([{ slug: "the-letter" }, { slug: "jar", features: g }]).map((s) => s.id)).toEqual(["group", "all"]);
    // A shelf the group cards emptied goes, heading and all; a best seller stays a best seller.
    expect(galleryShelves([{ slug: "jar", features: g }]).map((s) => s.id)).toEqual(["group"]);
    expect(galleryShelves([{ slug: "bouquet", features: g }]).map((s) => s.id)).toEqual(["popular"]);
  });

  it("gives the funny gifts a shelf of their own above the rest, in the list's order, each gift still listed once", () => {
    const funny: readonly string[] = FUNNY_SLUGS;
    for (const slug of funny) {
      expect(slugs.has(slug), slug).toBe(true);
      expect(featuredFor(slug), slug).toBeUndefined();
    }
    expect(new Set(funny).size).toBe(funny.length);
    const items = [{ slug: "the-letter" }, { slug: "arcade" }, { slug: "the-ornament" }, { slug: "bouquet" }, { slug: "the-award" }, { slug: "seance" }];
    const shelves = galleryShelves(items);
    expect(shelves.map((s) => s.id)).toEqual(["popular", "new", "funny", "all"]);
    expect(shelves[2].items.map((m) => m.slug)).toEqual(["the-award", "arcade"]);
    expect(shelves.flatMap((s) => s.items.map((m) => m.slug)).sort()).toEqual(items.map((m) => m.slug).sort());
    // With nothing else left, the funny gifts are the whole gallery.
    expect(galleryShelves([{ slug: "arcade" }]).map((s) => s.id)).toEqual(["funny"]);
    // The real catalogue: every funny gift on the shelf, in the list's order.
    expect(galleryShelves(manifests).find((s) => s.id === "funny")?.items.map((m) => m.slug)).toEqual([...funny]);
  });

  it("leaves the gallery as it was where there is no group card and no funny gift, and shelves the real catalogue once each", () => {
    const funnySlugs: readonly string[] = FUNNY_SLUGS;
    const plain = manifests.filter((m) => !m.features.group && !funnySlugs.includes(m.slug));
    expect(galleryShelves(plain)).toEqual(sectionTemplates(plain));
    const shelves = galleryShelves(manifests);
    const all = shelves.flatMap((s) => s.items.map((m) => m.slug));
    expect(all).toHaveLength(manifests.length);
    expect(new Set(all).size).toBe(manifests.length);
    const group = manifests.filter((m) => m.features.group).map((m) => m.slug);
    expect(shelves.find((s) => s.id === "group")?.items.map((m) => m.slug) ?? []).toEqual(group);
    if (group.length) expect(shelves.map((s) => s.id)).toEqual(["popular", "group", "new", "funny", "all"]);
  });

  it("puts three gifts that exist and are sold under the front page's buttons", () => {
    expect(HOME_PICKS).toHaveLength(3);
    for (const slug of HOME_PICKS) expect(manifests.find((m) => m.slug === slug)?.tier, slug).toBe("premium");
  });

  it("badges a card by the shelf it belongs to", () => {
    expect(featuredFor("bouquet")).toBe("popular");
    expect(featuredFor("the-council")).toBe("popular");
    expect(featuredFor("the-ornament")).toBe("new");
    expect(featuredFor("the-letter")).toBeUndefined();
    expect(featuredFor("vinyl")).toBeUndefined();
  });
});
