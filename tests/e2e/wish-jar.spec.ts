import { devices, expect, test, type Locator, type Page } from "@playwright/test";
import { CELEBRATE_GIFTS_LIVE } from "../../src/templates/held";

/**
 * The Wish Jar, a group card (docs/GROUP.md), played as whoever gets it plays it: a finger on the roll standing in the
 * jar's mouth, dragged up and out (or let go low, so it drops back), the sheet unrolling with someone's note on it, put
 * down again, every note, then the sender's letter to its end. In both languages, with three notes and with twenty-five
 * at their limits, by keyboard alone, with less motion, on a small phone, a phone on its side and a laptop, and in the
 * editor's still frame.
 *
 * Held back until group cards are on sale (src/templates/held.ts, CELEBRATE_GIFTS_LIVE) and found by its slug under
 * `next dev` only, so against a production build (CI) the whole file is skipped.
 *
 *   PORT=3420 npx playwright test tests/e2e/wish-jar.spec.ts --workers=1 --project=mobile-chrome
 *
 * The `?e2e=` cases need a server started with the demo page's test switch (NEXT_PUBLIC_E2E=1).
 */
test.skip(!CELEBRATE_GIFTS_LIVE && !!process.env.CI, "held back: found by its slug under `next dev` only");

const SLUG = "wish-jar";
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

const jar = (page: Page) => page.locator(`[data-template="${SLUG}"] [data-testid="wish-jar"]`).first();
const roll = (root: Locator) => root.getByRole("button", { name: /^(pull out a note|sacar una nota)$/i });
const putDown = (root: Locator) => root.getByRole("button", { name: /^(put it down|déjala)$/i });
const letterButton = (root: Locator) => root.locator('[data-testid="wish-letter"]');
const END = /watch again|ver otra vez|verlo otra vez|volver a ver/i;

async function ready(page: Page): Promise<Locator> {
  const root = jar(page);
  await expect(root).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText(/someone made this for you|alguien hizo esto para ti/i)).toBeHidden({ timeout: 60_000 });
  await expect.poll(() => root.locator("img[data-jar]").first().evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0), { timeout: 30_000 }).toBe(true);
  return root;
}
async function openGift(page: Page, path: string): Promise<Locator> {
  await page.goto(path);
  return ready(page);
}
const inJar = async (root: Locator) => Number(await root.getAttribute("data-in-jar"));

/** The sheet once it is open and still. */
async function opened(root: Locator) {
  await expect(root).toHaveAttribute("data-phase", "open", { timeout: 10_000 });
  await expect(root.locator('[data-sheet="open"]')).toBeVisible();
}
async function atRest(root: Locator) {
  await expect(root).toHaveAttribute("data-phase", "rest", { timeout: 10_000 });
}

/**
 * The note, its name and its photo are on the open sheet: inside its paper, nothing running past the side. The sheet
 * unrolls only as far as its words need, so the paper ends where the roll still at its foot begins (`data-foot`, a share
 * of the cut-out's height), not at the cut-out's own foot.
 */
async function onThePaper(root: Locator) {
  const cut = root.locator('[data-sheet="open"]');
  const whole = (await cut.boundingBox())!;
  const foot = Number(await cut.getAttribute("data-foot"));
  expect(foot, "the paper's foot is inside its cut-out").toBeGreaterThan(0);
  expect(foot).toBeLessThanOrEqual(1);
  const paper = { ...whole, height: whole.height * foot };
  // the paper's own margin: the cut-out's box holds a little shadow and the rolled ends
  const inset = { x: paper.width * 0.04, y: paper.height * 0.03 };
  for (const el of await root.locator('[data-testid="wish-note"], [data-testid="wish-name"], [data-testid="wish-photo"]').all()) {
    const box = (await el.boundingBox())!;
    const what = (await el.getAttribute("data-testid")) ?? "";
    expect(box.x, `${what}: left`).toBeGreaterThanOrEqual(paper.x + inset.x - 1);
    expect(box.x + box.width, `${what}: right`).toBeLessThanOrEqual(paper.x + paper.width - inset.x + 1);
    expect(box.y, `${what}: top`).toBeGreaterThanOrEqual(paper.y + inset.y - 1);
    expect(box.y + box.height, `${what}: above the roll`).toBeLessThanOrEqual(paper.y + paper.height - 1);
    if (what !== "wish-photo") expect(await el.evaluate((node) => node.scrollWidth <= node.clientWidth + 1), `${what}: a word wider than its line`).toBe(true);
  }
  // and the writing area inside the paper across (below the roll it is clipped away: nothing is written there)
  const words = (await root.locator('[data-testid="wish-words"]').boundingBox())!;
  expect(words.x).toBeGreaterThanOrEqual(paper.x);
  expect(words.x + words.width).toBeLessThanOrEqual(paper.x + paper.width);
  // a photo is printed in its own shape
  const photo = root.locator('[data-testid="wish-photo"]');
  if (await photo.count()) {
    const shape = await photo.evaluate((el: HTMLImageElement) => ({ own: Number(el.getAttribute("width")) / Number(el.getAttribute("height")), drawn: el.offsetWidth / el.offsetHeight }));
    expect(Math.abs(shape.drawn - shape.own) / shape.own).toBeLessThan(0.03);
  }
}

/** Every note out of the jar, read and put down; `each` runs on each open sheet. */
async function readAll(page: Page, root: Locator, each?: (k: number) => Promise<void>, how: "tap" | "escape" | "button" = "escape") {
  const total = await inJar(root);
  for (let k = 0; k < total; k++) {
    await roll(root).click();
    await opened(root);
    if (each) await each(k);
    if (how === "escape") await page.keyboard.press("Escape");
    else if (how === "button") await putDown(root).click();
    else await root.locator('[data-testid="wish-veil"]').click({ position: { x: 8, y: 8 } });
    await atRest(root);
    expect(await inJar(root)).toBe(total - k - 1);
  }
  await expect(root.locator('[data-testid="wish-hint"]')).toHaveText(/that was all of them|esas eran todas/i);
}

async function readTheLetter(page: Page, root: Locator) {
  await letterButton(root).click();
  const scroller = root.locator("[data-scroller]");
  await expect(scroller).toBeVisible();
  const end = root.getByRole("button", { name: END });
  for (let i = 0; i < 80 && !(await end.isVisible().catch(() => false)); i++) {
    await scroller.evaluate((el) => el.scrollBy({ top: el.clientHeight * 0.8 }));
    await page.waitForTimeout(120);
  }
  await scroller.evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
  await expect(end).toBeVisible({ timeout: 15_000 });
}

/** A finger on the roll, moved up by `rise` px in steps, then let go. */
async function dragRoll(page: Page, root: Locator, rise: number) {
  const box = (await roll(root).boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= 12; i++) {
    await page.mouse.move(x + i * 0.6, y - (rise * i) / 12);
    await page.waitForTimeout(40);
  }
  // held still a moment, so it is a pull and not a flick
  await page.waitForTimeout(200);
  await page.mouse.up();
}

for (const locale of ["en", "es"] as const) {
  const path = `${locale === "en" ? "" : "/es"}/demo/${SLUG}`;

  test(`${locale}: the jar waits for a hand, a roll let go low drops back, one pulled clear opens, and it plays to its end`, async ({ page }) => {
    test.setTimeout(180_000);
    const w = watch(page);
    const root = await openGift(page, path);
    const total = await inJar(root);
    expect(total).toBe(8);
    await expect(root.locator('[data-testid="wish-hint"]')).toHaveText(locale === "en" ? "pull one out" : "saca una");
    // nothing moves on by itself
    await page.waitForTimeout(2500);
    await expect(root).toHaveAttribute("data-phase", "rest");
    expect(await inJar(root)).toBe(total);
    // eight notes fill the jar: it goes down by the same share with every note taken
    await expect(root.locator("img[data-jar]")).toHaveAttribute("data-jar", "jar-u24");

    // let go low: it drops back into the mouth, still unread
    const stage = (await root.boundingBox())!;
    await dragRoll(page, root, stage.height * 0.04);
    await atRest(root);
    expect(await inJar(root)).toBe(total);

    // pulled clear of the jar: out, and the note opens
    await dragRoll(page, root, stage.height * 0.22);
    await opened(root);
    await onThePaper(root);
    await expect(root.locator('[data-testid="wish-name"]')).toHaveText(locale === "en" ? "Martin" : "Martín");
    // a short note: the sheet stops short of the jar's mouth, so no roll stands up there in sight while it is open
    expect(Number(await root.getAttribute("data-end"))).toBeLessThan(15);
    await expect(root.locator("img[data-jar]")).toHaveAttribute("data-jar", "jar-s24");
    await expect(root.locator('[data-testid="wish-count-open"]')).toHaveText(locale === "en" ? "1 of 8 read" : "1 de 8 leídas");
    // a touch on the sheet puts it down
    await root.locator('[data-testid="wish-sheet"]').click({ force: true });
    await atRest(root);
    expect(await inJar(root)).toBe(total - 1);
    // one note out: the pile is seen to be smaller
    await expect(root.locator("img[data-jar]")).toHaveAttribute("data-jar", "jar-u21");
    await expect(root.locator('[data-testid="wish-count"]')).toHaveText(locale === "en" ? "1 of 8 read" : "1 de 8 leídas");
    // the sender's letter is there from now on
    await expect(letterButton(root)).toHaveText(locale === "en" ? "Ellie’s letter" : "la carta de Elena");

    // the rest in order, by a tap on the roll each
    const names: string[] = [];
    await readAll(page, root, async () => {
      names.push((await root.locator('[data-testid="wish-name"]').textContent()) ?? "");
    });
    expect(names).toEqual(locale === "en" ? ["Priya", "Leo, 7", "Jo", "Aunt Carol", "Sam", "Tom & Bea", "The Hendersons"] : ["Paula", "Leo, 7 años", "Jimena", "Tía Carmen", "Samuel", "Tomás y Bea", "Los Herrero"]);
    await expect(root.locator("img[data-jar]")).toHaveAttribute("data-jar", "jar-s00");
    await expect(root.locator('[data-testid="wish-refill"]')).toBeVisible();

    await readTheLetter(page, root);
    // back to the jar, and put them all back to read again
    await root.locator('[data-testid="wish-back"]').click();
    await root.locator('[data-testid="wish-refill"]').click();
    await atRest(root);
    expect(await inJar(root)).toBe(total);
    expect(w.problems).toEqual([]);
  });
}

test("other people's words: plain, in their own direction, and nothing in the jar is a form or a link out", async ({ page }) => {
  const w = watch(page);
  const root = await openGift(page, `/demo/${SLUG}`);
  await roll(root).click();
  await opened(root);
  for (const el of await root.locator('[data-testid="wish-note"], [data-testid="wish-name"]').all()) {
    expect(await el.getAttribute("dir")).toBe("auto");
    expect(await el.evaluate((node) => getComputedStyle(node).overflowWrap)).toBe("anywhere");
    expect(await el.locator("*").count()).toBe(0);
  }
  await expect(root.locator("form, input, textarea, a[href]")).toHaveCount(0);
  expect(w.problems).toEqual([]);
});

test("by keyboard alone: the roll is a button, the sheet goes down with Escape or its button, the letter to its end", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-chrome", "once is enough");
  test.setTimeout(120_000);
  const w = watch(page);
  const root = await openGift(page, `/demo/${SLUG}`);
  // Tab until the roll has the focus
  for (let i = 0; i < 20 && !(await roll(root).evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("Tab");
  await expect(roll(root)).toBeFocused();
  expect(await roll(root).evaluate((el) => el.matches(":focus-visible"))).toBe(true);
  await page.keyboard.press("Enter");
  await opened(root);
  await expect(putDown(root)).toBeFocused();
  await page.keyboard.press("Escape");
  await atRest(root);
  await expect(roll(root)).toBeFocused();
  await page.keyboard.press(" ");
  await opened(root);
  await page.keyboard.press("Enter"); // on "put it down"
  await atRest(root);
  expect(await inJar(root)).toBe(6);
  // every other note by keyboard
  while ((await inJar(root)) > 0) {
    await roll(root).focus();
    await page.keyboard.press("Enter");
    await opened(root);
    await page.keyboard.press("Escape");
    await atRest(root);
  }
  // the letter, by keyboard, to its end
  await letterButton(root).focus();
  await page.keyboard.press("Enter");
  await expect(root.locator('[data-testid="wish-back"]')).toBeFocused();
  const end = root.getByRole("button", { name: END });
  for (let i = 0; i < 80 && !(await end.isVisible().catch(() => false)); i++) {
    await page.keyboard.press("Tab");
    await page.waitForTimeout(40);
  }
  await expect(end).toBeVisible();
  expect(w.problems).toEqual([]);
});

test("with less motion nothing flies or unrolls: the open sheet fades in and out, and it still plays to its end", async ({ browser }, info) => {
  test.skip(info.project.name !== "mobile-chrome", "the device is set here");
  test.setTimeout(150_000);
  const context = await browser.newContext({ ...devices["Pixel 7"], reducedMotion: "reduce", storageState: STORAGE, baseURL: BASE });
  const page = await context.newPage();
  const w = watch(page);
  const root = await openGift(page, `/es/demo/${SLUG}`);
  await roll(root).click();
  // no flight: the roll's cut-out never shows, and the sheet is the open one from the first frame
  await expect(root.locator('[data-testid="wish-roll-cut"]')).toHaveCount(0);
  // the step it shows is the one the words need, the same the unrolling would stop at
  await expect(root).toHaveAttribute("data-end", /^[0-9]+$/);
  const end = Number(await root.getAttribute("data-end"));
  await expect(root.locator('[data-testid="wish-sheet"]')).toHaveAttribute("data-step", `${end}.00`);
  await opened(root);
  await onThePaper(root);
  await page.keyboard.press("Escape");
  await atRest(root);
  await readAll(page, root, undefined, "button");
  await readTheLetter(page, root);
  expect(w.problems).toEqual([]);
  await context.close();
});

const SIZES = [
  { name: "a small phone", width: 360, height: 640, touch: true },
  { name: "a phone on its side", width: 844, height: 390, touch: true },
  { name: "a laptop", width: 1280, height: 720, touch: false },
] as const;

for (const size of SIZES) {
  test(`${size.name}: the whole jar is on the screen, the roll is big enough to take, and a note sits on its paper`, async ({ browser }, info) => {
    test.skip(info.project.name !== "mobile-chrome", "the size is set here");
    test.setTimeout(120_000);
    const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 2, hasTouch: size.touch, storageState: STORAGE, baseURL: BASE });
    const page = await context.newPage();
    const w = watch(page);
    const root = await openGift(page, `/demo/${SLUG}`);
    const gift = (await root.boundingBox())!;
    const picture = (await root.locator("img[data-jar]").boundingBox())!;
    // the whole picture: never cut at a side or the top
    expect(picture.x).toBeGreaterThanOrEqual(gift.x - 1);
    expect(picture.x + picture.width).toBeLessThanOrEqual(gift.x + gift.width + 1);
    expect(picture.y).toBeGreaterThanOrEqual(gift.y - 1);
    expect(picture.y + picture.height).toBeLessThanOrEqual(gift.y + gift.height + 1);
    // no flat black beside it on a wide screen: the side fill reaches the edge
    if (gift.width - picture.width > 4) {
      const edge = await page.evaluate(([x, y]) => document.elementsFromPoint(x, y).length, [gift.x + 4, gift.y + gift.height / 2]);
      expect(edge).toBeGreaterThan(1);
    }
    const take = (await roll(root).boundingBox())!;
    expect(take.width).toBeGreaterThanOrEqual(44);
    expect(take.height).toBeGreaterThanOrEqual(44);
    // the hint over the window, whole
    const hint = (await root.locator('[data-testid="wish-hint"]').boundingBox())!;
    expect(hint.x).toBeGreaterThanOrEqual(gift.x);
    expect(hint.x + hint.width).toBeLessThanOrEqual(gift.x + gift.width);
    await roll(root).click();
    await opened(root);
    await onThePaper(root);
    const down = (await putDown(root).boundingBox())!;
    expect(down.y + down.height).toBeLessThanOrEqual(gift.y + gift.height);
    expect(down.x + down.width).toBeLessThanOrEqual(gift.x + gift.width);
    await putDown(root).click();
    await atRest(root);
    expect(w.problems).toEqual([]);
    await context.close();
  });
}

/* ------------------------------------------------------------------------------------------------
 * The test cases: three notes, twenty-five at their limits, twelve without photos, the fewest and the most.
 * ---------------------------------------------------------------------------------------------- */

const CASES = [
  { name: "notes-3", notes: 3, locale: "en" },
  { name: "notes-3", notes: 3, locale: "es" },
  { name: "notes-25-long", notes: 25, locale: "en" },
  { name: "notes-25-long", notes: 25, locale: "es" },
  { name: "notes-12-plain", notes: 12, locale: "en" },
  { name: "min", notes: 3, locale: "en" },
  { name: "max", notes: 25, locale: "en" },
] as const;

for (const c of CASES) {
  test(`${c.locale} ${c.name}: every note is on its paper, in order, and the gift reaches its end`, async ({ page }, info) => {
    test.skip(info.project.name !== "mobile-chrome", "the phone is where the notes are tightest");
    test.setTimeout(300_000);
    const w = watch(page);
    await page.goto(`${c.locale === "en" ? "" : "/es"}/demo/${SLUG}?e2e=${c.name}`);
    // the case is drawn only by a server with the demo page's test switch on; without it the plain demo comes
    const shown = await Promise.race([
      jar(page).waitFor({ timeout: 60_000 }).then(() => "gift", () => "nothing"),
      page.locator("[data-e2e-missing]").waitFor({ timeout: 60_000 }).then(() => "missing", () => "nothing"),
    ]);
    test.skip(shown !== "gift", "needs a server with the demo page's test switch (NEXT_PUBLIC_E2E=1)");
    test.skip((await page.locator(`[data-template="${SLUG}"][data-mode="live"]`).count()) === 0, "needs a server with the demo page's test switch (NEXT_PUBLIC_E2E=1)");
    const root = await ready(page);
    expect(await inJar(root)).toBe(c.notes);
    const keys: string[] = [];
    await readAll(page, root, async () => {
      await onThePaper(root);
      keys.push(await page.evaluate(() => (document.querySelector('[data-testid="wish-name"]')?.textContent ?? "") + "|" + (document.querySelector('[data-testid="wish-note"]')?.textContent ?? "").slice(0, 4)));
    });
    expect(keys).toHaveLength(c.notes);
    await readTheLetter(page, root);
    const told = (type: string) => page.evaluate((t) => ((window as unknown as { __giftEvents?: { type: string }[] }).__giftEvents ?? []).some((e) => e.type === t), type);
    expect(await told("started")).toBe(true);
    await expect.poll(() => told("ended"), { timeout: 10_000 }).toBe(true);
    expect(await root.innerText()).not.toMatch(/\bundefined\b|\bNaN\b|\[object Object\]/);
    expect(w.problems).toEqual([]);
  });
}

test("the editor shows the full jar for the notes it has, still, with nothing to press", async ({ browser }, info) => {
  test.skip(info.project.name !== "mobile-chrome", "the size is set here");
  test.setTimeout(120_000);
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, storageState: STORAGE, baseURL: BASE });
  const page = await context.newPage();
  const w = watch(page);
  await page.goto(`/create/${SLUG}?group=on`);
  const still = page.locator(`[data-template="${SLUG}"][data-mode="preview"]`).first();
  await expect(still).toBeVisible({ timeout: 60_000 });
  // a new card has no notes yet: the bare jar (a draft with notes shows them, which the unit test holds for every count)
  await expect(still.locator("img[data-jar]")).toHaveAttribute("data-jar", /^jar-(s00|udd)$/, { timeout: 30_000 });
  await expect.poll(() => still.locator("img[data-jar]").evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  await expect(still.locator("button")).toHaveCount(0);
  await expect(still.locator("audio, video")).toHaveCount(0);
  await expect(still.locator('[data-testid="wish-hint"]')).toHaveCount(0);
  expect(w.problems).toEqual([]);
  await context.close();
});
