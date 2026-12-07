import { devices, expect, test, type Locator, type Page } from "@playwright/test";
import { CELEBRATE_GIFTS_LIVE } from "../../src/templates/held";
import { demoData } from "../../src/templates/candle-each/demo-data";

/**
 * A Candle Each, a group card (docs/GROUP.md), played as whoever gets it plays it: a finger on a candle, the wish on
 * its card and down again, every candle, the breath, the line, the sender's letter, the end. In both languages, by
 * keyboard alone, with less motion, on a small phone, a phone on its side and a laptop, and in the editor's still.
 *
 * Held back with the other group gifts (CELEBRATE_GIFTS_LIVE in src/templates/held.ts): found by its slug under
 * `next dev` only, so against a production build (CI) there is nothing to open and the whole file is skipped.
 *
 *   PORT=3420 npx playwright test tests/e2e/candle-each.spec.ts --workers=1 --project=mobile-chrome
 *
 * The cases with three, twelve and twenty-five notes need the demo page's test switch (a server started with
 * NEXT_PUBLIC_E2E=1). Without it the demo ignores the case, and those tests say so and skip.
 */
test.skip(!CELEBRATE_GIFTS_LIVE && !!process.env.CI, "held back: found by its slug under `next dev` only");

const SLUG = "candle-each";
const BASE = process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${process.env.PORT ?? "3000"}`;
const STORAGE = { cookies: [], origins: [{ origin: new URL(BASE).origin, localStorage: [{ name: "ethos-consent", value: "denied" }] }] };

type Watch = { problems: string[] };
function watch(page: Page): Watch {
  const w: Watch = { problems: [] };
  page.on("pageerror", (e) => w.problems.push(`page error: ${e.message.slice(0, 200)}`));
  page.on("console", (m) => {
    if (m.type() === "error" && /template crashed|Maximum update depth|hydrat|Rendered (more|fewer) hooks/i.test(m.text())) w.problems.push(`console: ${m.text().slice(0, 200)}`);
  });
  return w;
}

/** The gift once its cake is there to be touched. */
async function ready(page: Page, root: Locator, candles?: number): Promise<Locator> {
  await expect(root).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText(/someone made this for you|alguien hizo esto para ti/i)).toBeHidden({ timeout: 60_000 });
  if (candles !== undefined) await expect(root.locator("[data-candle]")).toHaveCount(candles, { timeout: 30_000 });
  await expect.poll(() => root.locator('img[data-cake="off"]').evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  return root;
}

const gift = (page: Page) => page.locator('[data-testid="candle-each"]').first();
async function openGift(page: Page, path: string, candles = 9): Promise<Locator> {
  await page.goto(path);
  return ready(page, gift(page), candles);
}

const card = (root: Locator) => root.locator("[data-wish-card]");
const words = (root: Locator) => root.locator("[data-wish-note]");
const signed = (root: Locator) => root.locator("[data-wish-name]");
const count = (root: Locator) => root.locator("[data-count]");
const hint = (root: Locator) => root.locator("[data-hint]");
const lit = (root: Locator) => root.getAttribute("data-lit").then(Number);
const END = /watch again|ver otra vez|verlo otra vez|volver a ver/i;

/** A finger on candle i: on its stick, under the flame it will have. */
async function touch(page: Page, root: Locator, i: number) {
  const box = (await root.locator(`[data-candle="${i}"]`).boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.35);
}

/** The card held up has come to rest. */
async function settled(root: Locator) {
  await expect(card(root)).toBeVisible();
  let last = "";
  await expect
    .poll(
      async () => {
        const b = await card(root).boundingBox();
        const now = b ? [b.x, b.y, b.width, b.height].map((n) => n.toFixed(1)).join() : "";
        const still = now !== "" && now === last;
        last = now;
        return still;
      },
      { intervals: [120], timeout: 6_000 },
    )
    .toBe(true);
}

/** Every word on the card is inside the card's quad, on the screen, and no line runs past its box. */
async function onTheCard(page: Page, root: Locator) {
  await settled(root);
  const quad = (await root.locator("[data-wish-text]").boundingBox())!;
  const paper = (await card(root).boundingBox())!;
  const view = page.viewportSize()!;
  expect(paper.x).toBeGreaterThanOrEqual(-1);
  expect(paper.y).toBeGreaterThanOrEqual(-1);
  expect(paper.x + paper.width).toBeLessThanOrEqual(view.width + 1);
  expect(paper.y + paper.height).toBeLessThanOrEqual(view.height + 1);
  for (const el of [words(root), signed(root), ...(await root.locator("[data-wish-photo]").all())]) {
    const b = (await el.boundingBox())!;
    expect(b.x, "left").toBeGreaterThanOrEqual(quad.x - 2);
    expect(b.y, "top").toBeGreaterThanOrEqual(quad.y - 2);
    expect(b.x + b.width, "right").toBeLessThanOrEqual(quad.x + quad.width + 2);
    expect(b.y + b.height, "foot").toBeLessThanOrEqual(quad.y + quad.height + 2);
  }
  for (const el of [words(root), signed(root)]) expect(await el.evaluate((n) => n.scrollWidth <= n.clientWidth + 1)).toBe(true);
  // the column of words, photo and name stands inside the quad's own box: nothing cut, nothing scrolled
  expect(await root.locator("[data-wish-text] > div").evaluate((n) => n.scrollHeight <= (n.parentElement as HTMLElement).clientHeight + 1)).toBe(true);
  // and no flame is under the card
  for (const flame of await root.locator("[data-flame] img").all()) {
    const f = (await flame.boundingBox())!;
    const apart = f.x + f.width <= paper.x + 2 || f.x >= paper.x + paper.width - 2 || f.y + f.height <= paper.y + 2 || f.y >= paper.y + paper.height - 2;
    expect(apart, "a flame under the card").toBe(true);
  }
}

/** Every candle lit, in order, each card read and put down. `each` looks at the card while it is up. */
async function lightAll(page: Page, root: Locator, n: number, each?: (i: number) => Promise<void>) {
  for (let i = 0; i < n; i++) {
    if ((await root.locator(`[data-candle="${i}"][data-lit]`).count()) === 0) {
      const before = await lit(root);
      await touch(page, root, i);
      // two candles a hair apart: the finger may have lit the other; another touch lights this one
      await expect.poll(() => lit(root)).toBe(before + 1);
    } else await touch(page, root, i);
    await expect(card(root)).toBeVisible();
    if (each) await each(i);
    await card(root).click({ force: true }); // a tap on the card: it is a picture, and the tap lands on what puts it down
    await expect(card(root)).toHaveCount(0);
  }
  // any left unlit because a neighbour was lit in their place
  for (let k = 0; k < 3 && (await lit(root)) < n; k++) {
    for (const el of await root.locator("[data-candle]:not([data-lit])").all()) {
      await el.focus();
      await page.keyboard.press("Enter");
      await expect(card(root)).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(card(root)).toHaveCount(0);
    }
  }
  await expect.poll(() => lit(root)).toBe(n);
}

async function blowAndRead(page: Page, root: Locator) {
  await root.locator("[data-blow]").click();
  await expect(root).toHaveAttribute("data-blown", "", { timeout: 5_000 });
  await expect(root.locator("[data-flame]")).toHaveCount(0);
  const read = root.locator("[data-read-letter]");
  await expect(read).toBeVisible({ timeout: 8_000 });
  await read.click();
  const scroller = root.locator("[data-scroller]");
  await expect(scroller).toBeVisible();
  const end = root.getByRole("button", { name: END });
  for (let i = 0; i < 80 && !(await end.isVisible().catch(() => false)); i++) {
    await scroller.evaluate((el) => el.scrollBy({ top: el.clientHeight * 0.8 }));
    await page.waitForTimeout(120);
  }
  await scroller.evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
  await expect(end).toBeVisible({ timeout: 15_000 });
  return end;
}

for (const locale of ["en", "es"] as const) {
  const path = locale === "en" ? `/demo/${SLUG}` : `/es/demo/${SLUG}`;
  const en = locale === "en";
  const demo = demoData[locale];
  const notes = demo.contributions!;

  test(`${locale}: opens on the dark cake, and nothing lights by itself`, async ({ page }) => {
    const w = watch(page);
    const root = await openGift(page, path);
    await expect(hint(root)).toHaveText(en ? "touch a candle" : "toca una vela");
    await page.waitForTimeout(3000);
    expect(await lit(root)).toBe(0);
    await expect(root.locator("[data-flame]")).toHaveCount(0);
    await expect(root.locator('[data-cake="on"]')).toHaveCSS("opacity", "0");
    // one button a person, named for them, in the card's order
    const names = await root.locator("[data-candle]").evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")));
    expect(names).toEqual(notes.map((n) => (en ? `light ${n.name}’s candle` : `encender la vela de ${n.name}`)));
    // a touch far from the cake lights nothing
    const box = (await root.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + 20);
    await page.mouse.click(box.x + 8, box.y + box.height - 8);
    expect(await lit(root)).toBe(0);
    await expect(card(root)).toHaveCount(0);
    expect(w.problems).toEqual([]);
  });

  test(`${locale}: plays to its end: every candle, every wish, the breath, the line, the letter, and again`, async ({ page }) => {
    test.setTimeout(180_000);
    const w = watch(page);
    const root = await openGift(page, path);
    const seen: string[] = [];
    await lightAll(page, root, notes.length, async () => {
      seen.push((await signed(root).innerText()).trim());
      await onTheCard(page, root);
      await expect(count(root)).toContainText(en ? `of ${notes.length} lit · tap to put it down` : `de ${notes.length} encendidas · toca para dejarla`);
    });
    expect([...seen].sort()).toEqual(notes.map((n) => n.name).sort());
    await expect(root.locator("[data-flame]")).toHaveCount(notes.length);
    await expect(root.locator('[data-cake="on"]')).toHaveCSS("opacity", "1");
    await expect(root.locator("[data-cake-glow]")).toHaveCount(1);
    await expect(count(root)).toHaveText(en ? `${notes.length} of ${notes.length} lit` : `${notes.length} de ${notes.length} encendidas`);
    await expect(hint(root)).toHaveText(en ? "now blow them out" : "ahora sopla las velas");
    await expect(root.locator("[data-blow]")).toHaveText(en ? "blow" : "sopla");
    // a lit candle reads its wish again
    await touch(page, root, 4);
    await expect(signed(root)).toHaveText(notes[4].name);
    await page.keyboard.press("Escape");
    await expect(card(root)).toHaveCount(0);
    // nothing goes out by itself
    await page.waitForTimeout(2000);
    await expect(root.locator("[data-flame]")).toHaveCount(notes.length);

    const end = await blowAndRead(page, root);
    await expect(root.getByText(en ? "Happy birthday, Jonas" : "Feliz cumpleaños, Jonás").first()).toBeAttached();
    await expect(root.getByText(en ? "a letter from Priya" : "una carta de Paula")).toBeAttached();
    // back to the cake: the line is still there, and a candle can be lit again
    await root.locator("[data-back]").click();
    await expect(root.locator("[data-scroller]")).toHaveCount(0);
    await expect(root.locator("[data-title]")).toHaveText(en ? "Happy birthday, Jonas" : "Feliz cumpleaños, Jonás");
    await touch(page, root, 0);
    await expect(signed(root)).toHaveText(notes[0].name);
    await card(root).click({ force: true }); // a tap on the card: it is a picture, and the tap lands on what puts it down
    await expect.poll(() => lit(root)).toBe(1);
    // and "watch again" starts over from the dark
    await root.locator("[data-read-letter]").click();
    await root.locator("[data-scroller]").evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
    await expect(end).toBeVisible({ timeout: 15_000 });
    await end.click();
    await expect.poll(() => lit(root)).toBe(0);
    await expect(root).not.toHaveAttribute("data-blown", "");
    await expect(hint(root)).toHaveText(en ? "touch a candle" : "toca una vela");
    expect(w.problems).toEqual([]);
  });
}

test("other people's words are kept as the contract says: plain, in their own direction, no form, no link out", async ({ page }) => {
  const root = await openGift(page, `/demo/${SLUG}`);
  const notes = demoData.en.contributions!;
  await lightAll(page, root, notes.length, async (i) => {
    for (const el of [words(root), signed(root)]) {
      await expect(el).toHaveAttribute("dir", "auto");
      expect(await el.evaluate((n) => n.children.length)).toBe(0);
      expect(await el.evaluate((n) => getComputedStyle(n).overflowWrap)).toBe("anywhere");
    }
    await expect(root.locator("[data-wish-dialog]").locator("a, form, input, textarea, select")).toHaveCount(0);
    const note = notes.find((n) => n.name === "Mom");
    if (note && (await signed(root).innerText()) === "Mom") {
      const img = root.locator("[data-wish-photo]");
      await expect(img).toHaveAttribute("alt", "Mom’s photo");
      expect(Number(await img.getAttribute("width"))).toBeGreaterThan(0);
      // printed on the paper, not pasted on it
      expect(await img.evaluate((el) => getComputedStyle(el).mixBlendMode)).toBe("multiply");
    }
    expect(i).toBeGreaterThanOrEqual(0);
  });
  await expect(root.locator("a, form, input, textarea")).toHaveCount(0);
});

test("by keyboard alone: a candle, its wish and back, every candle, the breath, the letter", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-chrome", "a keyboard belongs to the laptop");
  test.setTimeout(120_000);
  const w = watch(page);
  const root = await openGift(page, `/demo/${SLUG}`);
  const notes = demoData.en.contributions!;
  await root.locator('[data-candle="0"]').focus();
  for (let i = 0; i < notes.length; i++) {
    const button = root.locator(`[data-candle="${i}"]`);
    await expect(button).toBeFocused();
    // the focus is drawn where a sighted keyboard user can see it
    expect(await button.evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe("none");
    await page.keyboard.press("Enter");
    await expect(signed(root)).toHaveText(notes[i].name);
    // the card takes the focus, and Enter puts it down again, back on its candle
    await expect(root.locator("[data-veil]")).toBeFocused();
    await page.keyboard.press(i % 2 ? "Escape" : "Enter");
    await expect(card(root)).toHaveCount(0);
    await expect(button).toBeFocused();
    await expect(button).toHaveAccessibleName(`read ${notes[i].name}’s wish`);
    if (i < notes.length - 1) await page.keyboard.press("Tab");
  }
  await root.locator("[data-blow]").focus();
  await page.keyboard.press("Enter");
  await expect(root).toHaveAttribute("data-blown", "", { timeout: 5_000 });
  const read = root.locator("[data-read-letter]");
  await expect(read).toBeVisible({ timeout: 8_000 });
  await read.focus();
  await page.keyboard.press("Enter");
  await expect(root.locator("[data-scroller]")).toBeVisible();
  expect(w.problems).toEqual([]);
});

test("with less motion nothing flickers or flares, and it still plays to its end", async ({ browser }, info) => {
  test.skip(info.project.name !== "mobile-chrome", "one browser is enough for this");
  test.setTimeout(120_000);
  const context = await browser.newContext({ ...devices["Pixel 7"], reducedMotion: "reduce", storageState: STORAGE, baseURL: BASE });
  const page = await context.newPage();
  const w = watch(page);
  const root = await openGift(page, `/demo/${SLUG}`);
  await lightAll(page, root, 9);
  await expect(root.locator(".ce-flick, .ce-flare, .ce-glow")).toHaveCount(0);
  await blowAndRead(page, root);
  expect(w.problems).toEqual([]);
  await context.close();
});

const SIZES = [
  { name: "360x640", width: 360, height: 640, beside: false },
  { name: "375x667", width: 375, height: 667, beside: false },
  { name: "390x844", width: 390, height: 844, beside: false },
  { name: "844x390", width: 844, height: 390, beside: true },
  { name: "1280x720", width: 1280, height: 720, beside: true },
] as const;

for (const size of SIZES) {
  test(`${size.name}: the whole cake on the screen, no flat black beside it, and every wish on its card`, async ({ browser }, info) => {
    test.skip(info.project.name !== "mobile-chrome", "the sizes are set here, not by the project");
    test.setTimeout(150_000);
    const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 2, hasTouch: size.width < 900, storageState: STORAGE, baseURL: BASE });
    const page = await context.newPage();
    const w = watch(page);
    const root = await openGift(page, `/demo/${SLUG}`);
    const view = (await root.boundingBox())!;
    const stage = (await root.locator("[data-stage]").boundingBox())!;
    // the whole picture, standing on the foot of the gift
    expect(stage.x).toBeGreaterThanOrEqual(view.x - 1);
    expect(stage.x + stage.width).toBeLessThanOrEqual(view.x + view.width + 1);
    expect(stage.y).toBeGreaterThanOrEqual(view.y - 1);
    expect(Math.abs(stage.y + stage.height - (view.y + view.height))).toBeLessThan(2);
    // wider than the picture: the room goes on past its sides
    if (stage.width < view.width - 4) expect(await root.locator("[data-stage]").evaluate((el) => getComputedStyle(el).maskImage)).toContain("gradient");
    await lightAll(page, root, 9, async () => {
      await onTheCard(page, root);
    });
    expect(w.problems).toEqual([]);
    await context.close();
  });
}

test("the editor's still: before any note is in, the dark three-candle cake, and nothing to press in it", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-chrome", "the editor's phone preview is beside the form on a wide screen");
  test.setTimeout(120_000);
  const w = watch(page);
  await page.goto(`/create/${SLUG}?group=on`);
  const still = page.locator(`[data-template="${SLUG}"][data-mode="preview"]`).first();
  await expect(still).toBeVisible({ timeout: 60_000 });
  // (a new gift holds no notes yet: the editor's still with notes in it is drawn in tests/unit/candle-each.test.tsx)
  await expect(still.locator('img[data-cake="off"][src*="cake-03-off"]')).toBeAttached({ timeout: 30_000 });
  await expect(still.locator("[data-flame]")).toHaveCount(0);
  await expect(still.locator('[data-cake="on"]')).toHaveCSS("opacity", "0");
  await expect(still.locator("[data-wish-card]")).toHaveCount(0);
  await expect(still.locator("button")).toHaveCount(0);
  await expect(still.locator("audio, video")).toHaveCount(0);
  expect(w.problems).toEqual([]);
});

/* ------------------------------------------------------------------------------------------------
 * The test cases (src/templates/_shared/e2e/edge-cases.ts): only on a server with the demo page's test switch.
 * ---------------------------------------------------------------------------------------------- */

const CASES = [
  { name: "notes-3", notes: 3 },
  { name: "notes-12-plain", notes: 12 },
  { name: "notes-25-long", notes: 25 },
  { name: "min", notes: 3 },
  { name: "max", notes: 25 },
] as const;

/** Opens a case; null where the server has no test switch and showed the demo instead. */
async function openCase(page: Page, locale: "en" | "es", name: string, notes: number): Promise<Locator | null> {
  await page.goto(`${locale === "en" ? "" : "/es"}/demo/${SLUG}?e2e=${name}`);
  const root = await ready(page, gift(page));
  await expect(root.locator("[data-candle]").first()).toBeAttached({ timeout: 30_000 });
  return (await root.locator("[data-candle]").count()) === notes ? root : null;
}

for (const locale of ["en", "es"] as const) {
  for (const c of CASES) {
    test(`${locale} ${c.name}: plays to its end, and every name and wish stays on its card`, async ({ page }, info) => {
      test.skip(info.project.name !== "mobile-chrome", "the cases once, on the phone");
      test.skip(locale === "es" && c.name !== "notes-25-long", "Spanish once, at the limits");
      test.setTimeout(300_000);
      const w = watch(page);
      const root = await openCase(page, locale, c.name, c.notes);
      test.skip(!root, "needs the demo page's test switch: a server started with NEXT_PUBLIC_E2E=1");
      await expect(root!).toHaveAttribute("data-candles", String(Math.max(3, c.notes)));
      await lightAll(page, root!, c.notes, async () => {
        await onTheCard(page, root!);
      });
      await blowAndRead(page, root!);
      const told = (type: string) => page.evaluate((t) => ((window as unknown as { __giftEvents?: { type: string }[] }).__giftEvents ?? []).some((e) => e.type === t), type);
      expect(await told("started")).toBe(true);
      await expect.poll(() => told("ended"), { timeout: 10_000 }).toBe(true);
      expect(w.problems).toEqual([]);
    });
  }
}
