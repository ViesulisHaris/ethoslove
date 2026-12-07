import { expect, test, webkit, type Browser, type Locator, type Page } from "@playwright/test";
import { CELEBRATE_GIFTS_LIVE } from "../../src/templates/held";
import { demoData } from "../../src/templates/signed-book/demo-data";

/**
 * The Signed Book, a group card (docs/GROUP.md), played as whoever gets it plays it: a finger on the book, the camera
 * leaning in, every page turned by hand (a drag, a tap, a key), each person's note and name on their own page, and the
 * sender's letter after the last. In both languages, on a small phone, a phone on its side and a laptop, by keyboard
 * alone, with less motion, in WebKit as an iPhone has it, and in the editor's still frame.
 *
 * The template is held back until group cards are on sale (src/templates/held.ts) and is found by its slug under
 * `next dev` only, so against a production build (CI) there is nothing to open and the whole file is skipped.
 *
 *   PORT=3420 npx playwright test tests/e2e/signed-book.spec.ts --workers=1 --project=mobile-chrome
 *
 * The cases with three, twelve and twenty-five notes need the demo page's test switch (NEXT_PUBLIC_E2E=1 on the server):
 * each test that needs it asks the server first, and says so and skips where it is off.
 */
test.skip(!CELEBRATE_GIFTS_LIVE && !!process.env.CI, "held back: found by its slug under `next dev` only");

const SLUG = "signed-book";
const BASE = process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${process.env.PORT ?? "3000"}`;
const STORAGE = { cookies: [], origins: [{ origin: new URL(BASE).origin, localStorage: [{ name: "ethos-consent", value: "denied" }] }] };
const END = /watch again|ver otra vez|verlo otra vez|volver a ver/i;

type Watch = { problems: string[] };
function watch(page: Page): Watch {
  const w: Watch = { problems: [] };
  page.on("pageerror", (e) => w.problems.push(`page error: ${e.message.slice(0, 200)}`));
  page.on("console", (m) => {
    if (m.type() === "error" && /template crashed|Maximum update depth|hydrat|Rendered (more|fewer) hooks/i.test(m.text())) w.problems.push(`console: ${m.text().slice(0, 200)}`);
  });
  return w;
}

const book = (page: Page) => page.getByTestId("signed-book").first();
const count = (root: Locator) => root.getByTestId("book-count");
const nextButton = (root: Locator) => root.getByTestId("book-next");
const prevButton = (root: Locator) => root.getByTestId("book-prev");
const rest = (root: Locator) => root.locator("[data-rest]");

/** The gift once its wide shot is there to be touched. */
async function openGift(page: Page, path: string): Promise<Locator> {
  await page.goto(path);
  const root = book(page);
  await expect(root).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText(/someone made this for you|alguien hizo esto para ti/i)).toBeHidden({ timeout: 60_000 });
  await expect(root).toHaveAttribute("data-phase", "wide");
  await expect.poll(() => root.locator("img[data-picture]").first().evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0), { timeout: 30_000 }).toBe(true);
  return root;
}

/** One of the test cases (src/templates/_shared/e2e/edge-cases.ts), which the demo page reads only with its test switch on. */
async function openCase(page: Page, locale: "en" | "es", name: string, pages: number): Promise<Locator> {
  const root = await openGift(page, `${locale === "en" ? "" : "/es"}/demo/${SLUG}?e2e=${name}`);
  if ((await root.getAttribute("data-pages")) !== String(pages)) test.skip(true, "the demo page's test switch is off on this server (NEXT_PUBLIC_E2E=1)");
  return root;
}

/** Touch the book: the camera leans in and stops on the title page. */
async function openBook(root: Locator) {
  await root.getByTestId("book-open").click();
  await expect(root).toHaveAttribute("data-phase", "book", { timeout: 5_000 });
  await expect(root).toHaveAttribute("data-page", "0");
  await expect(rest(root)).toHaveAttribute("data-rest", "title");
}

/** The page at rest, after a turn has finished. */
async function atPage(root: Locator, n: number) {
  await expect(root).toHaveAttribute("data-page", String(n), { timeout: 5_000 });
  await expect(root).not.toHaveAttribute("data-turning", "");
  await expect(rest(root)).toBeVisible();
}

/** Every word of the page in hand is on its paper and spills out of nowhere. */
async function onThePaper(root: Locator) {
  const paper = rest(root).locator("[data-paper]");
  const outer = (await paper.boundingBox())!;
  expect(outer.width).toBeGreaterThan(40);
  for (const el of await paper.locator("[data-note], [data-name], [data-title], p, blockquote, h1").all()) {
    const box = await el.boundingBox();
    if (!box || box.width === 0) continue;
    const label = (await el.innerText()).slice(0, 40);
    expect(box.x, `left of "${label}"`).toBeGreaterThanOrEqual(outer.x - 2);
    expect(box.x + box.width, `right of "${label}"`).toBeLessThanOrEqual(outer.x + outer.width + 2);
    expect(box.y, `top of "${label}"`).toBeGreaterThanOrEqual(outer.y - 2);
    expect(box.y + box.height, `foot of "${label}"`).toBeLessThanOrEqual(outer.y + outer.height + 2);
    // a word longer than the line is broken, and the words are fitted to their box, never left to run out of it
    // (in ems of its own type: the page is laid out at the picture's full size, so pixels mean nothing here)
    const spill = await el.evaluate((node) => {
      const most = getComputedStyle(node).maxHeight;
      const room = most.endsWith("px") ? parseFloat(most) : node.clientHeight;
      const em = parseFloat(getComputedStyle(node).fontSize);
      return { wide: (node.scrollWidth - node.clientWidth) / em, tall: (node.scrollHeight - room) / em };
    });
    expect(spill.wide, `"${label}" runs wider than its line`).toBeLessThanOrEqual(0.05);
    expect(spill.tall, `"${label}" runs past its box`).toBeLessThanOrEqual(0.3);
  }
}

/**
 * The demo's words all fit at the size their length asks for: nothing on its page is brought down by measuring, and
 * the title stands larger than the line under it. (A slack counted in pixels once shrank the title to a third of its
 * size once the pictures were rendered at full size; this would have caught it.)
 */
async function atTheirSize(scope: Locator) {
  const set = await scope.locator("[data-fit]").evaluateAll((els) => els.map((e) => ({ what: (e.textContent ?? "").slice(0, 30), fit: (e as HTMLElement).dataset.fit, size: (e as HTMLElement).dataset.size, title: (e as HTMLElement).dataset.title !== undefined, px: parseFloat(getComputedStyle(e).fontSize) })));
  expect(set.length).toBeGreaterThan(0);
  for (const s of set) expect(s.fit, `"${s.what}" was shrunk to fit`).toBe(s.size);
  const title = set.find((s) => s.title);
  if (title) for (const s of set) if (!s.title) expect(title.px, `the title is smaller than "${s.what}"`).toBeGreaterThan(s.px);
  return set.map((s) => s.fit).join(" ");
}

/** The letter, scrolled to its end. */
async function readTheLetter(page: Page, root: Locator) {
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

/** A finger on the page: from `from` to `to` (shares of the stage's width), held at the middle of its height. */
async function dragAcross(page: Page, root: Locator, from: number, to: number, release = true) {
  const box = (await root.getByTestId("book-page").boundingBox())!;
  const y = box.y + box.height * 0.5;
  await page.mouse.move(box.x + box.width * from, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * (from + (to - from) * 0.1), y, { steps: 2 });
  await page.mouse.move(box.x + box.width * to, y, { steps: 8 });
  if (release) await page.mouse.up();
}

for (const locale of ["en", "es"] as const) {
  const en = locale === "en";
  const path = en ? `/demo/${SLUG}` : `/es/demo/${SLUG}`;

  test(`${locale}: opens on the wide shot, and nothing moves by itself`, async ({ page }) => {
    const w = watch(page);
    const root = await openGift(page, path);
    await expect(root.getByTestId("book-hint")).toHaveText(en ? "open the book" : "abre el libro");
    await expect(root.getByRole("button", { name: en ? "Open the book" : "Abrir el libro" })).toBeVisible();
    // the title is on the right-hand page, small but there
    await expect(root.locator("[data-wide] [data-title]")).toHaveText(en ? "Thirty-one years of Room 12" : "Treinta y un años del Aula 12");
    await page.waitForTimeout(3000);
    // its words at their own size, the same on a first visit and after the faces are cached
    const first = await atTheirSize(root.locator("[data-wide]"));
    await page.reload();
    const again = await openGift(page, path);
    expect(await atTheirSize(again.locator("[data-wide]"))).toBe(first);
    await expect(root).toHaveAttribute("data-phase", "wide");
    await openBook(root);
    await expect(root.getByTestId("book-hint")).toHaveText(en ? "drag the page to turn it" : "arrastra la página para pasarla");
    await page.waitForTimeout(2500);
    await expect(root).toHaveAttribute("data-page", "0");
    expect(w.problems).toEqual([]);
  });

  test(`${locale}: plays to its end: every page in order, the letter, back to the book, and again`, async ({ page }) => {
    test.setTimeout(150_000);
    const w = watch(page);
    const root = await openGift(page, path);
    await openBook(root);
    await expect(count(root)).toHaveText(en ? "1 of 9" : "1 de 9");
    await expect(prevButton(root)).toBeDisabled();
    await expect(rest(root).locator("[data-title]")).toHaveText(en ? "Thirty-one years of Room 12" : "Treinta y un años del Aula 12");
    await expect(rest(root).getByText(en ? "signed by 7 people" : "firmado por 7 personas")).toBeVisible();
    await onThePaper(root);
    await atTheirSize(rest(root));

    const signed: string[] = [];
    const notes = demoData[locale].contributions!;
    for (let i = 1; i <= notes.length; i++) {
      await nextButton(root).click();
      await atPage(root, i);
      await expect(count(root)).toHaveText(en ? `${i + 1} of 9` : `${i + 1} de 9`);
      const note = notes[i - 1];
      await expect(rest(root).locator("[data-note]")).toHaveText(note.note);
      signed.push((await rest(root).locator("[data-name]").innerText()).trim());
      const photo = rest(root).locator("img[data-note-photo]");
      if (note.photo) {
        await expect(photo).toHaveCount(1);
        await expect(photo).toHaveAttribute("alt", en ? `${note.name}’s photo` : `foto de ${note.name}`);
        await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
        await expect(rest(root).locator("img[data-picture]")).toHaveAttribute("data-picture", "book-read-print");
      } else {
        await expect(photo).toHaveCount(0);
        await expect(rest(root).locator("img[data-picture]")).toHaveAttribute("data-picture", "book-read");
      }
      await onThePaper(root);
      await atTheirSize(rest(root));
    }
    // in the card's order, one page a person
    expect(signed).toEqual(notes.map((n) => n.name));

    // the hand-over page, and its own button to the letter
    await nextButton(root).click();
    await atPage(root, 8);
    await expect(nextButton(root)).toBeDisabled();
    await expect(rest(root).getByText(en ? "and one more," : "y una más,")).toBeVisible();
    await expect(rest(root).getByText(en ? "from Dana" : "de Diana")).toBeVisible();
    await root.getByRole("button", { name: en ? /read the letter/i : /leer la carta/i }).click();
    const end = await readTheLetter(page, root);
    await expect(root.getByText(en ? "a letter from Dana" : "una carta de Diana")).toBeAttached();
    await expect(root.locator('[data-scroller] img[src*="/demo/photos/"]')).toHaveCount(2);

    // back to the book: still on the last page
    await root.getByTestId("book-back").click();
    await expect(root.locator("[data-scroller]")).toHaveCount(0);
    await atPage(root, 8);

    // and "watch again" goes back to the wide shot
    await root.getByRole("button", { name: en ? /read the letter/i : /leer la carta/i }).click();
    await root.locator("[data-scroller]").evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
    await end.click();
    await expect(root).toHaveAttribute("data-phase", "wide");
    await expect(root.locator("[data-scroller]")).toHaveCount(0);
    expect(w.problems).toEqual([]);
  });
}

test("a finger turns the page: let go past the middle and it goes over, before it and it falls back, and back again the other way", async ({ page }) => {
  const w = watch(page);
  const root = await openGift(page, `/demo/${SLUG}`);
  await openBook(root);

  // a short drag, held: the leaf is part way over, the title's words on it and the first person's under it
  await dragAcross(page, root, 0.85, 0.65, false);
  await expect(root).toHaveAttribute("data-turning", "");
  await expect(root.locator("[data-leaf]")).toHaveCount(1);
  await expect(root.locator("[data-under] [data-note]")).toHaveText(/You kept me in at lunch/);
  // the page under it is cut where the leaf is, in Chrome as in WebKit
  expect(await root.locator("[data-under]").first().evaluate((el) => getComputedStyle(el).clipPath)).toMatch(/^polygon\(evenodd/);
  await page.mouse.up();
  await atPage(root, 0);

  // past the middle: over it goes
  await dragAcross(page, root, 0.9, 0.2);
  await atPage(root, 1);
  await expect(rest(root)).toHaveAttribute("data-rest", "signed00a1");

  // a tap on the right edge turns it too
  const box = (await root.getByTestId("book-page").boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.92, box.y + box.height * 0.5);
  await atPage(root, 2);

  // to the right brings the page before back
  await dragAcross(page, root, 0.12, 0.85);
  await atPage(root, 1);
  await prevButton(root).click();
  await atPage(root, 0);
  expect(w.problems).toEqual([]);
});

test("other people's words are kept as the contract says: plain, in their own direction, no form, no link out", async ({ page }) => {
  const root = await openGift(page, `/demo/${SLUG}`);
  await openBook(root);
  for (let i = 1; i <= 7; i++) {
    await nextButton(root).click();
    await atPage(root, i);
    for (const el of [rest(root).locator("[data-note]"), rest(root).locator("[data-name]")]) {
      await expect(el).toHaveAttribute("dir", "auto");
      expect(await el.evaluate((node) => node.children.length)).toBe(0);
      expect(await el.evaluate((node) => getComputedStyle(node).overflowWrap)).toBe("anywhere");
    }
    for (const img of await rest(root).locator("img[data-note-photo]").all()) {
      expect(Number(await img.getAttribute("width"))).toBeGreaterThan(0);
      expect(Number(await img.getAttribute("height"))).toBeGreaterThan(0);
      await expect(img).toHaveAttribute("loading", "lazy");
      expect((await img.getAttribute("alt"))?.length).toBeGreaterThan(3);
    }
  }
  await expect(root.locator("a, form, input, textarea, select")).toHaveCount(0);
});

test("by keyboard alone: open the book, turn every page, the letter to its end, and back", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-chrome", "a keyboard belongs to the laptop");
  test.setTimeout(120_000);
  const w = watch(page);
  const root = await openGift(page, `/demo/${SLUG}`);
  const open = root.getByRole("button", { name: "Open the book" });
  await open.focus();
  await page.keyboard.press("Enter");
  await expect(root).toHaveAttribute("data-phase", "book", { timeout: 5_000 });
  for (let i = 1; i <= 8; i++) {
    await page.keyboard.press("ArrowRight");
    await atPage(root, i);
  }
  await page.keyboard.press("ArrowLeft");
  await atPage(root, 7);
  // the buttons at the foot are real buttons, and the focus shows on them
  await nextButton(root).focus();
  await page.keyboard.press("Enter");
  await atPage(root, 8);
  const letter = root.getByRole("button", { name: /read the letter/i });
  await letter.focus();
  expect(await letter.evaluate((el) => el.matches(":focus-visible"))).toBe(true);
  await page.keyboard.press("Enter");
  await expect(root.locator("[data-scroller]")).toBeVisible();
  await expect(root.getByTestId("book-back")).toBeFocused();
  await readTheLetter(page, root);
  await root.getByTestId("book-back").focus();
  await page.keyboard.press("Enter");
  await atPage(root, 8);
  expect(w.problems).toEqual([]);
});

test("with less motion nothing leans or turns: each page is a cross-fade, and it still plays to its end", async ({ browser }) => {
  test.setTimeout(120_000);
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce", storageState: STORAGE, baseURL: BASE });
  const page = await context.newPage();
  const w = watch(page);
  const root = await openGift(page, `/demo/${SLUG}`);
  await root.getByTestId("book-open").click();
  await expect(root).toHaveAttribute("data-phase", "book");
  expect(await root.getAttribute("data-phase")).not.toBe("leaning");
  for (let i = 1; i <= 8; i++) {
    await nextButton(root).click();
    await atPage(root, i);
    await expect(root.locator("[data-leaf]")).toHaveCount(0);
  }
  // a drag does not scrub: it turns once it lets go
  await dragAcross(page, root, 0.15, 0.85);
  await atPage(root, 7);
  await expect(root.locator("[data-leaf]")).toHaveCount(0);
  await nextButton(root).click();
  await atPage(root, 8);
  await root.getByRole("button", { name: /read the letter/i }).click();
  await readTheLetter(page, root);
  expect(w.problems).toEqual([]);
  await context.close();
});

const SIZES = [
  { name: "small phone 360x640", width: 360, height: 640 },
  { name: "phone 375x667", width: 375, height: 667 },
  { name: "phone 390x844", width: 390, height: 844 },
  { name: "phone on its side 844x390", width: 844, height: 390 },
  { name: "laptop 1280x720", width: 1280, height: 720 },
] as const;

for (const size of SIZES) {
  test(`${size.name}: the whole picture on the screen, the page's words on the paper, the turns in reach`, async ({ browser }, info) => {
    test.skip(info.project.name !== "mobile-chrome", "the sizes are set here, once");
    const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 2, hasTouch: size.width < 900, storageState: STORAGE, baseURL: BASE });
    const page = await context.newPage();
    const w = watch(page);
    const root = await openGift(page, `/demo/${SLUG}`);
    const view = (await root.boundingBox())!;
    const frame = (await root.locator("[data-frame]").boundingBox())!;
    // the whole picture is in the gift's box: nothing of it cut off
    expect(frame.x).toBeGreaterThanOrEqual(view.x - 1);
    expect(frame.x + frame.width).toBeLessThanOrEqual(view.x + view.width + 1);
    expect(frame.y).toBeGreaterThanOrEqual(view.y - 1);
    expect(frame.y + frame.height).toBeLessThanOrEqual(view.y + view.height + 1);
    // on a screen wider than the picture, the room goes on to its sides: no flat black
    if (view.width > frame.width + 4) {
      await expect(root.locator("[data-side-fill]")).toHaveCount(2);
    }
    await openBook(root);
    for (let i = 1; i <= 2; i++) {
      await nextButton(root).click();
      await atPage(root, i);
      await onThePaper(root);
    }
    // the turns at the foot are a thumb's size and on the screen
    for (const b of [prevButton(root), nextButton(root)]) {
      const box = (await b.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(40);
      expect(box.y + box.height).toBeLessThanOrEqual(view.y + view.height + 1);
    }
    // the note is written at a size that reads
    const fontPx = await rest(root).locator("[data-note]").evaluate((el) => {
      const r = el.getBoundingClientRect();
      return (parseFloat(getComputedStyle(el).fontSize) * r.width) / (el as HTMLElement).offsetWidth;
    });
    expect(fontPx).toBeGreaterThan(size.height < 500 ? 6 : 10);
    expect(w.problems).toEqual([]);
    await context.close();
  });
}

const CASES = [
  { name: "notes-3", pages: 5, motion: true },
  { name: "notes-12-plain", pages: 14, motion: false },
  { name: "notes-25-long", pages: 27, motion: false },
  { name: "min", pages: 5, motion: false },
  { name: "max", pages: 27, motion: false },
] as const;

for (const c of CASES) {
  for (const locale of ["en", "es"] as const) {
    test(`${locale} ${c.name}: every page in order, every name and note on its paper, to the letter`, async ({ browser }, info) => {
      test.skip(info.project.name !== "mobile-chrome" && c.name !== "notes-25-long", "the cases are played on the phone");
      test.setTimeout(240_000);
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, reducedMotion: c.motion ? "no-preference" : "reduce", storageState: STORAGE, baseURL: BASE });
      const page = await context.newPage();
      const w = watch(page);
      const root = await openCase(page, locale, c.name, c.pages);
      await openBook(root);
      await onThePaper(root);
      for (let i = 1; i < c.pages; i++) {
        await nextButton(root).click();
        await atPage(root, i);
        await onThePaper(root);
        if (i < c.pages - 1) await expect(rest(root)).toHaveAttribute("data-rest", /^e2e\d{7}$/);
      }
      await root.getByRole("button", { name: locale === "en" ? /read the letter/i : /leer la carta/i }).click();
      await readTheLetter(page, root);
      expect(w.problems).toEqual([]);
      await context.close();
    });
  }
}

test("in WebKit as an iPhone 13 has it: the lean, a held turn with the page under it cut round the leaf, the letter", async ({}, info) => {
  test.skip(info.project.name !== "mobile-chrome", "WebKit is started here, once");
  test.setTimeout(150_000);
  let browser: Browser;
  try {
    browser = await webkit.launch();
  } catch (e) {
    test.skip(true, `WebKit is not installed here: ${(e as Error).message.split("\n")[0]}`);
    return;
  }
  const context = await browser.newContext({ viewport: { width: 390, height: 664 }, deviceScaleFactor: 3, hasTouch: false, storageState: STORAGE, baseURL: BASE });
  const page = await context.newPage();
  const w = watch(page);
  const root = await openGift(page, `/demo/${SLUG}`);
  await openBook(root);
  await dragAcross(page, root, 0.85, 0.5, false);
  await expect(root).toHaveAttribute("data-turning", "");
  const clip = await root.locator("[data-under]").first().evaluate((el) => getComputedStyle(el).clipPath || getComputedStyle(el).getPropertyValue("-webkit-clip-path"));
  expect(clip).toMatch(/polygon\(evenodd/);
  await page.mouse.up();
  for (let i = 1; i <= 8; i++) {
    await nextButton(root).click();
    await atPage(root, i);
  }
  await onThePaper(root);
  await root.getByRole("button", { name: /read the letter/i }).click();
  await readTheLetter(page, root);
  expect(w.problems).toEqual([]);
  await browser.close();
});

test("the editor shows a page of the book at once, on the first person's note when there is one, and nothing to press in it", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-chrome", "the editor's phone preview is beside the form on a wide screen");
  const w = watch(page);
  for (const locale of ["en", "es"] as const) {
    await page.goto(`${locale === "en" ? "" : "/es"}/create/${SLUG}?group=on`);
    const still = page.locator(`[data-template="${SLUG}"][data-mode="preview"]`).first();
    await expect(still).toBeVisible({ timeout: 60_000 });
    const root = still.getByTestId("signed-book");
    await expect(root).toHaveAttribute("data-phase", "book");
    const notes = Number(await root.getAttribute("data-pages")) - 2;
    await expect(root).toHaveAttribute("data-page", notes > 0 ? "1" : "0");
    await expect(root.locator("[data-rest]")).toBeVisible();
    await expect(root.locator("button")).toHaveCount(0);
    await expect(root.getByTestId("book-hint")).toHaveCount(0);
  }
  expect(w.problems).toEqual([]);
});
