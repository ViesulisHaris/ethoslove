import { expect, test, type Page } from "@playwright/test";

/**
 * The ten gifts of December 2026, played the way a recipient plays them, from the first touch to
 * the end screen: every drag is a drag (scripts/lib/plays). On a phone and on a laptop, in English
 * and in Spanish, and with motion turned down. A gift must never throw, so every test listens for
 * page errors, and every step of the letter must fit the screen it is on.
 */
const SLUGS = ["the-ornament", "the-stocking", "northern-lights", "christmas-cracker", "build-a-snowman", "box-of-chocolates", "darkroom", "the-last-piece", "fireflies", "the-fine-print"] as const;

type Tools = Record<string, unknown>;

const watch = (page: Page) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`${e.name}: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    if (m.location().url.includes("/_vercel/") || m.text().includes("/_vercel/")) return;
    errors.push(`console.error: ${m.text().slice(0, 200)}`);
  });
  return errors;
};

async function play(page: Page, slug: string, { lang = "en", reduce = false }: { lang?: "en" | "es"; reduce?: boolean } = {}) {
  const { hands } = (await import("../../scripts/lib/plays/_hands.mjs")) as { hands: (page: Page, o: Tools) => Tools };
  const { default: run } = (await import(`../../scripts/lib/plays/${slug}.mjs`)) as { default: (tools: Tools) => Promise<void> };
  await page.goto(lang === "es" ? `/es/demo/${slug}` : `/demo/${slug}`);
  // The gift is under its loading screen until its pictures are in.
  await expect(page.getByText(lang === "es" ? /alguien hizo esto para ti/i : /someone made this for you/i)).toBeHidden({ timeout: 40_000 });
  // Built as the live site is (NEXT_PUBLIC_SONG_STRIP=1), a demo opens from the cover a new gift starts with.
  const cover = page.locator("[data-cover]");
  if (await cover.count()) {
    await cover.getByRole("button", { name: /tap to open|toca para abrir/i }).click();
    await expect(cover).toBeHidden({ timeout: 30_000 });
  }
  // A demo's song button waits on this first screen: on nothing the gift asks to be touched.
  const song = page.locator("[data-song-strip]");
  if (await song.count()) {
    const covered = await song.evaluate((pill) => {
      const p = pill.getBoundingClientRect();
      const gift = pill.closest(".gift-root")!;
      // The whole sky takes the finger in Northern Lights, and it does not reach down to the button.
      return [...gift.querySelectorAll("button, [data-cue], [data-testid=hint]")]
        .filter((el) => !pill.contains(el) && getComputedStyle(el).visibility !== "hidden")
        .map((el) => ({ name: el.getAttribute("data-testid") ?? el.getAttribute("aria-label") ?? el.tagName, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && r.left < p.right && r.right > p.left && r.top < p.bottom && r.bottom > p.top)
        .map(({ name }) => name);
    });
    expect.soft(covered, "under the song button").toEqual([]);
  }
  // The keyboard's focus used to scroll the picture up inside its frame.
  await page.evaluate(() => document.querySelectorAll<HTMLElement>(".gift-root button").forEach((b) => b.focus()));
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await run(hands(page, { lang, reduce }));
  expect(await page.locator(`[data-testid="${slug}"]`).evaluate((el) => [el, ...el.querySelectorAll("div")].filter((d) => d.scrollTop > 0 && getComputedStyle(d).overflowY === "hidden").length)).toBe(0);
  await expect(page.locator("[data-template]").first()).toHaveAttribute("data-template", slug);
}

for (const slug of SLUGS) {
  test.describe(`${slug}, played through`, () => {
    test.setTimeout(150_000);

    for (const lang of ["en", "es"] as const) {
      test(`in ${lang === "en" ? "English" : "Spanish"}, from the first touch to the end screen`, async ({ page }) => {
        const errors = watch(page);
        await play(page, slug, { lang });
        await expect(page.getByRole("button", { name: lang === "en" ? /send .* a reaction|reaction/i : /reacci/i }).first()).toBeVisible({ timeout: 20_000 });
        expect(errors).toEqual([]);
      });
    }

    test("with motion turned down it still gets to the end", async ({ page }) => {
      const errors = watch(page);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await play(page, slug, { reduce: true });
      await expect(page.getByRole("button", { name: /send .* a reaction|reaction/i }).first()).toBeVisible({ timeout: 20_000 });
      expect(errors).toEqual([]);
    });
  });
}

/**
 * Two things tapped before the first had reached him: the second one's end knew nothing of the first, so
 * he stood there fully dressed and the gift never went on (22 December 2026).
 */
test("build-a-snowman: everything he wears tapped at once still finishes him", async ({ page }) => {
  test.setTimeout(120_000);
  const errors = watch(page);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/demo/build-a-snowman");
  await expect(page.getByText(/someone made this for you/i)).toBeHidden({ timeout: 40_000 });
  const cover = page.locator("[data-cover]");
  if (await cover.count()) {
    await cover.getByRole("button", { name: /tap to open/i }).click();
    await expect(cover).toBeHidden({ timeout: 30_000 });
  }
  const gift = page.getByTestId("build-a-snowman");
  // a tap rolls a ball by itself, and the next one sets it down
  for (let i = 0; i < 90 && (await gift.getAttribute("data-phase")) !== "dress"; i++) {
    await page.getByTestId("snowball").click({ force: true, timeout: 2_000 }).catch(() => undefined);
    await page.waitForTimeout(500);
  }
  await expect(gift).toHaveAttribute("data-phase", "dress");
  await page.evaluate(() => document.querySelectorAll<HTMLElement>('[data-testid^="put-"]').forEach((b) => b.click()));
  await expect(gift).toHaveAttribute("data-phase", "done", { timeout: 15_000 });
  await expect(page.getByTestId("read")).toBeVisible();
  expect(errors).toEqual([]);
});
