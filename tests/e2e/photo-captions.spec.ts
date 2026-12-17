import path from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { demoData as cookieDemo } from "../../src/templates/fortune-cookie/demo-data";
import { demoData as windowDemo } from "../../src/templates/frosted-window/demo-data";
import { demoData as jarDemo } from "../../src/templates/jar-of-reasons/demo-data";
import { demoData as listDemo } from "../../src/templates/nice-list/demo-data";
import { demoData as bombDemo } from "../../src/templates/sticker-bomb/demo-data";
import { demoData as unwrappedDemo } from "../../src/templates/unwrapped/demo-data";
import { demoData as wishboneDemo } from "../../src/templates/wishbone/demo-data";

/**
 * Photo captions, where a recipient sees them. Two faults, both of 16 Dec 2026:
 *
 * - Jar of Reasons, Fortune Cookie and Sticker Bomb took captions and never drew them. A sender
 *   captioned every photo in her jar, played the preview and found none of them.
 * - The Nice List, Unwrapped, Wishbone and Frosted Window drew them cut: two lines and an ellipsis,
 *   the top of a third line showing under them. The Nice List's own demo caption stood cut.
 *
 * In all seven the caption now sits with its photo and is shown whole: the lip under the picture
 * is as tall as the caption's lines. And a caption stays optional (the owner, 17 Dec 2026: with none
 * added, nothing may break and nothing may show): a photo without one is drawn as it always was,
 * also beside captioned ones in the same gift. The 140-letter, no-caption and some-captions cases
 * need the demo page's test switch (NEXT_PUBLIC_E2E=1), like the template sweep; the rest plays the
 * demos as they are.
 */
const E2E = process.env.NEXT_PUBLIC_E2E === "1";
type Locale = "en" | "es";
const demo = (slug: string, locale: Locale, name?: string) => `${locale === "es" ? "/es" : ""}/demo/${slug}${name ? `?e2e=${name}` : ""}`;

/** The gift itself, once the loading screen has gone and the cover, where it opens from one, is open. */
async function openGift(page: Page, slug: string, locale: Locale, name?: string): Promise<Locator> {
  await page.goto(demo(slug, locale, name));
  // A test gift is played as a sent one ("live"); the plain demo is not. A server built without the test
  // switch ignores `?e2e=` and plays the plain demo: asking for the live gift keeps a test of a named
  // case from passing on the demo's own short captions.
  const root = page.locator(`[data-template="${slug}"]${name ? '[data-mode="live"]' : ""}`).last();
  await expect(root).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText(/someone made this for you|alguien hizo esto para ti/i)).toBeHidden({ timeout: 60_000 });
  // With the song button switched on (NEXT_PUBLIC_SONG_STRIP, as the site itself runs) a demo opens
  // from the cover a new gift of its template starts with: "For Ana · Tap to open". The cover takes
  // the loading screen's place, so it is here by now or it never comes.
  const cover = root.locator("[data-cover]");
  if (await cover.count()) {
    await cover.getByRole("button", { name: /tap to open|toca para abrir/i }).click();
    await expect(cover).toBeHidden({ timeout: 30_000 });
  }
  return root;
}

/**
 * Pulls notes from the jar one by one and hands `visit` the polaroid of each that comes out with a
 * photo on it, until `visit` says it has seen enough or the jar is empty. Leaves the last note open.
 */
async function notesWithPhotos(root: Locator, visit: (polaroid: Locator) => Promise<boolean>): Promise<void> {
  const jar = root.getByRole("button", { name: /(tap|toca) (the jar|el frasco)/i });
  await expect(jar).toBeVisible({ timeout: 30_000 });
  const fold = root.getByText(/tap to fold it back|toca para volver a doblarla/i);
  const another = root.getByRole("button", { name: /pull another|sacar otra/i });
  for (let pull = 0; pull < 20; pull++) {
    // The jar floats and wobbles for ever, so it is never "stable": force is intended.
    if (pull === 0) await jar.click({ force: true });
    else if (await another.isVisible()) await another.click({ force: true });
    else return;
    await expect(fold).toBeVisible({ timeout: 10_000 });
    const photo = fold.locator("xpath=..").locator("img");
    if (await photo.count()) {
      // The note springs up and settles: measured once it is still.
      await root.page().waitForTimeout(1200);
      if (await visit(photo.locator("xpath=.."))) return;
    }
    await fold.click({ force: true });
    await expect(fold).toBeHidden({ timeout: 10_000 });
  }
}

/** Pulls notes from the jar until one comes out with a photo on it; returns that note's polaroid. */
async function noteWithPhoto(root: Locator): Promise<Locator> {
  let found: Locator | null = null;
  await notesWithPhotos(root, async (polaroid) => {
    found = polaroid;
    return true;
  });
  if (!found) throw new Error("no note with a photo came out of the jar");
  return found;
}

/** Cracks the first cookie: its slip holds the first photo. */
async function firstSlip(root: Locator): Promise<Locator> {
  const cookie = root.locator('[data-cookie="0"]');
  await expect(cookie).toBeVisible({ timeout: 30_000 });
  await cookie.click({ force: true });
  const close = root.getByText(/tap to eat the cookie|toca para comerte la galleta/i);
  await expect(close).toBeVisible({ timeout: 10_000 });
  await root.page().waitForTimeout(1200);
  return close.locator("xpath=..");
}

/**
 * With the song button switched on (NEXT_PUBLIC_SONG_STRIP, as the site itself runs) the first tap on
 * a demo sends the button from low on the page to its top corner, half a second across the page. The
 * taps here come 40 ms apart, and one that lands on the button on its way plays the song and slaps
 * nothing: after the first, wait until it is there.
 */
async function songButtonAway(page: Page, root: Locator) {
  const song = root.locator("[data-song-strip]");
  if (!(await song.count())) return;
  await expect(song).toHaveAttribute("data-place", "corner");
  await page.waitForTimeout(700);
}

/** Slaps all twelve stickers, spread over the page. */
async function bombThePage(page: Page, root: Locator) {
  const surface = root.locator("[data-surface]");
  await expect(surface).toBeVisible({ timeout: 30_000 });
  const box = (await surface.boundingBox())!;
  for (let i = 0; i < 12; i++) {
    await page.mouse.click(box.x + box.width * (0.2 + ((i * 0.37) % 0.6)), box.y + box.height * (0.15 + ((i * 0.23) % 0.65)));
    await expect(root.locator("[data-slapped]")).toHaveCount(i + 1);
    if (i === 0) await songButtonAway(page, root);
  }
  // The last sticker lands with a spring.
  await page.waitForTimeout(1200);
}

/** What a recipient presses on the way to a holiday gift's note, in both languages. */
const ON = /untie the ribbon|pull it down|tap to unwrap|tap for the next one|one more\. the big one|pull your side|wipe the frost away|read the letter|open the envelope|break the seal|desata el lazo|tira hacia abajo|toca para abrirlo|toca para el siguiente|queda uno|tira de tu lado|limpia la escarcha|lee la carta|abre el sobre|rompe el sello/i;
const LAST = /read the letter|lee la carta|open the envelope|abre el sobre|break the seal|rompe el sello/i;

/**
 * Plays a holiday gift to its note, where its photos are, by keyboard: every step answers to a key
 * (a ribbon pulled or a pane wiped has no pointer to follow), which keeps this off the gestures.
 */
async function toThePhotos(page: Page, root: Locator): Promise<Locator> {
  const figures = root.locator("figure");
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline && (await figures.count()) === 0) {
    const pressed = await root.evaluate(
      (rootEl, [on, last]) => {
        const onRe = new RegExp(on, "i");
        const lastRe = new RegExp(last, "i");
        const steps = [...rootEl.querySelectorAll<HTMLElement>('button, [role="button"]')]
          .map((el) => ({ el, name: (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim() }))
          .filter(({ el, name }) => {
            const s = getComputedStyle(el);
            const r = el.getBoundingClientRect();
            // A pane already wiped stays on the page, faded out and past touching.
            return onRe.test(name) && r.width > 4 && r.height > 4 && s.visibility !== "hidden" && s.pointerEvents !== "none" && Number(s.opacity) > 0.05 && !(el as HTMLButtonElement).disabled;
          })
          // The step that leads on comes first.
          .sort((a, b) => Number(lastRe.test(b.name)) - Number(lastRe.test(a.name)));
        steps[0]?.el.focus();
        return steps[0]?.name ?? null;
      },
      [ON.source, LAST.source] as const,
    );
    if (pressed) await page.keyboard.press("Enter");
    await page.waitForTimeout(pressed ? 1200 : 400);
  }
  await expect(figures.first()).toBeAttached({ timeout: 5_000 });
  // Each print rises into place as it comes into view: bring every one into view, then let them settle.
  for (let i = 0, n = await figures.count(); i < n; i++) {
    await figures.nth(i).evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(900);
  return figures;
}

type Fit = { text: string; fontPx: number; lines: number; clamp: string; nowrap: boolean; below: number; across: number; lineHeight: number; inFrame: boolean; clippedBy: string | null; underPicture: boolean | null };

/**
 * How a caption sits in the frame it is written on: how many lines it runs to, whether any of it is
 * held back (a line limit, one line only, words under the edge of its box) and whether all of it is
 * inside the frame and under the picture.
 */
const fit = (caption: Locator, frame: Locator): Promise<Fit> =>
  frame.evaluateHandle((el) => el).then((frameHandle) =>
    caption.evaluate((el, frameEl) => {
      const frame = frameEl as HTMLElement;
      const s = getComputedStyle(el);
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
      const c = el.getBoundingClientRect();
      const inside = (outer: DOMRect) => c.left >= outer.left - 1 && c.right <= outer.right + 1 && c.top >= outer.top - 1 && c.bottom <= outer.bottom + 1;
      // Anything between the words and the frame that hides what runs past its edge.
      let clippedBy: string | null = null;
      for (let n = el.parentElement; n && frame.contains(n); n = n.parentElement) {
        if (getComputedStyle(n).overflow !== "visible" && !inside(n.getBoundingClientRect())) clippedBy = n.className || n.tagName;
        if (n === frame) break;
      }
      const picture = frame.querySelector("img")?.getBoundingClientRect();
      return {
        text: el.textContent ?? "",
        fontPx: parseFloat(s.fontSize),
        lines: new Set(rects.map((r) => Math.round(r.top))).size,
        clamp: s.getPropertyValue("-webkit-line-clamp") || "none",
        nowrap: s.whiteSpace === "nowrap",
        below: el.scrollHeight - el.clientHeight,
        across: el.scrollWidth - el.clientWidth,
        lineHeight: parseFloat(s.lineHeight),
        inFrame: inside(frame.getBoundingClientRect()),
        clippedBy,
        underPicture: picture ? c.top + c.height / 2 > picture.top + picture.height / 2 : null,
      };
    }, frameHandle),
  );

/** All of the caption is there to read: no line limit, no ellipsis, nothing under an edge, inside its frame, at a size a phone shows. */
function expectWhole(f: Fit, what: string) {
  expect(f.clamp, `${what}: a limit on its lines`).toBe("none");
  expect(f.nowrap, `${what}: held to one line`).toBe(false);
  // A hand face's loops stand a little past their line; a hidden line is a whole line more.
  expect(f.below, `${what}: words hidden under its box`).toBeLessThan(f.lineHeight * 0.6);
  expect(f.across, `${what}: words hidden past its side`).toBeLessThanOrEqual(1);
  expect(f.clippedBy, `${what}: cut by what it sits in`).toBeNull();
  expect(f.inFrame, `${what}: inside its frame`).toBe(true);
  expect(f.underPicture, `${what}: under its picture`).not.toBe(false);
  expect(f.fontPx, `${what}: too small to read`).toBeGreaterThanOrEqual(10);
}

/** What goes wrong out loud while a gift is played: an error on the page, a crash in the template. */
function watch(page: Page): string[] {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(`page error: ${e.message.slice(0, 200)}`));
  page.on("console", (m) => {
    if (m.type() === "error" && /template crashed|Maximum update depth|Rendered (more|fewer) hooks|Cannot update a component while rendering/i.test(m.text())) problems.push(`console: ${m.text().slice(0, 200)}`);
  });
  return problems;
}
/** What a value that is not there leaves on screen when it is drawn anyway. */
const BAD_TEXT = /\bundefined\b|\bnull\b|\bNaN\b|\[object Object\]/;
/** Nothing went wrong, and nothing a missing caption could leave behind is on screen. */
async function expectUnbroken(root: Locator, problems: string[]) {
  expect(problems, problems.join("\n")).toEqual([]);
  expect(await root.innerText()).not.toMatch(BAD_TEXT);
}

/** Nothing on the page is wider than the screen. */
const fitsAcross = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
/** A box is inside the gift, on screen. */
async function onStage(root: Locator, thing: Locator) {
  const [stage, box] = await Promise.all([root.boundingBox(), thing.boundingBox()]);
  return box!.x >= stage!.x - 1 && box!.x + box!.width <= stage!.x + stage!.width + 1 && box!.y >= stage!.y - 1 && box!.y + box!.height <= stage!.y + stage!.height + 1;
}

/** The paper a holiday print is made of: what its picture and its caption are on. */
const paperOf = (figure: Locator) => figure.locator('div[class*="px-[5.5%]"]').first();

const captionOf = (photos: { url: string; caption?: string }[], src: string | null) => photos.find((p) => src?.endsWith(p.url))?.caption;

/** The jar's polaroid with no caption on it: the picture alone, 8px of white round it and 20px under it. */
const BARE_POLAROID = { children: 1, top: "8px", bottom: "20px" };
const barePolaroid = (el: Element) => ({ children: el.children.length, top: getComputedStyle(el).paddingTop, bottom: getComputedStyle(el).paddingBottom });

/** A photo sticker with no caption: the picture alone, 1.4 units of white round it and 4.6 under it. */
async function expectBareSticker(frame: Locator) {
  const pad = await frame.evaluate((el) => ({ children: el.children.length, top: parseFloat(getComputedStyle(el).paddingTop), bottom: parseFloat(getComputedStyle(el).paddingBottom) }));
  expect(pad.children).toBe(1);
  expect(pad.bottom / pad.top).toBeCloseTo(4.6 / 1.4, 1);
}

/**
 * A holiday print with no caption, as it always was. The Nice List, Unwrapped and Wishbone hang
 * single prints: a white lip of 24% of the paper's width under the picture. Frosted Window's stack
 * holds its prints in a frame of 1 : 1.2.
 */
async function expectBarePrint(slug: string, figure: Locator) {
  const paper = paperOf(figure);
  const size = await paper.evaluate((el) => {
    const s = getComputedStyle(el);
    return { width: parseFloat(s.width), height: parseFloat(s.height), bottom: parseFloat(s.paddingBottom) };
  });
  if (slug === "frosted-window") expect(size.height / size.width).toBeCloseTo(1.2, 2);
  else {
    expect(size.bottom / size.width).toBeCloseTo(0.24, 2);
    expect(size.height / size.width).toBeCloseTo(1.185, 2);
  }
}

const HOLIDAY = [
  { slug: "nice-list", demo: listDemo },
  { slug: "unwrapped", demo: unwrappedDemo },
  { slug: "wishbone", demo: wishboneDemo },
  { slug: "frosted-window", demo: windowDemo },
] as const;

for (const locale of ["en", "es"] as const) {
  test.describe(`the demos' own captions (${locale})`, () => {
    test("Jar of Reasons: the caption is written on the polaroid, over the reason it goes with", async ({ page }) => {
      test.setTimeout(120_000);
      const root = await openGift(page, "jar-of-reasons", locale);
      const polaroid = await noteWithPhoto(root);
      const data = jarDemo[locale];
      const src = await polaroid.locator("img").getAttribute("src");
      const caption = captionOf(data.photos, src);
      expect(caption, `a demo photo at ${src}`).toBeTruthy();
      const words = polaroid.locator("[data-caption]");
      await expect(words).toHaveText(caption!);
      // The photo and the reason still belong together: photo N sits on reason N.
      const n = data.photos.findIndex((p) => src?.endsWith(p.url));
      const reason = root.getByText(data.fields.reasons[n], { exact: true });
      await expect(reason).toBeVisible();
      expectWhole(await fit(words, polaroid), caption!);
      // under the picture, above the reason
      const [cap, text] = await Promise.all([words.boundingBox(), reason.boundingBox()]);
      expect(text!.y).toBeGreaterThan(cap!.y + cap!.height * 0.5);
      expect(await fitsAcross(page)).toBe(true);
    });

    test("Fortune Cookie: the caption is printed under the snapshot on its fortune's slip", async ({ page }) => {
      test.setTimeout(120_000);
      const root = await openGift(page, "fortune-cookie", locale);
      const slip = await firstSlip(root);
      const data = cookieDemo[locale];
      await expect(slip.locator("img")).toHaveAttribute("src", data.photos[0].url);
      const words = slip.locator("[data-caption]");
      await expect(words).toHaveText(data.photos[0].caption!);
      const fortune = slip.getByText(data.fields.fortunes[0], { exact: true });
      await expect(fortune).toBeVisible();
      expectWhole(await fit(words, slip), data.photos[0].caption!);
      const [cap, text] = await Promise.all([words.boundingBox(), fortune.boundingBox()]);
      expect(text!.y).toBeGreaterThanOrEqual(cap!.y + cap!.height - 2);
      // smaller than the fortune it sits over
      const sizes = await slip.evaluate((el) => ({ caption: parseFloat(getComputedStyle(el.querySelector("[data-caption]")!).fontSize), fortune: parseFloat(getComputedStyle(el.querySelector("[data-caption] + p")!).fontSize) }));
      expect(sizes.caption).toBeLessThan(sizes.fortune);
      expect(await fitsAcross(page)).toBe(true);
    });

    test("Sticker Bomb: every photo sticker carries its caption on its lip", async ({ page }) => {
      test.setTimeout(120_000);
      const root = await openGift(page, "sticker-bomb", locale);
      await bombThePage(page, root);
      const data = bombDemo[locale];
      const words = root.locator("[data-slapped] [data-caption]");
      await expect(words).toHaveText(data.photos.map((p) => p.caption!));
      for (let i = 0; i < data.photos.length; i++) {
        // each on the sticker of its own photo
        const frame = words.nth(i).locator("xpath=..");
        await expect(frame.locator("img")).toHaveAttribute("src", data.photos[i].url);
        expectWhole(await fit(words.nth(i), frame), data.photos[i].caption!);
      }
      expect(await fitsAcross(page)).toBe(true);
    });

    for (const { slug, demo: demoData } of HOLIDAY) {
      test(`${slug}: every photo in the note has its caption under it, whole`, async ({ page }) => {
        test.setTimeout(180_000);
        const root = await openGift(page, slug, locale);
        const figures = await toThePhotos(page, root);
        const data = demoData[locale];
        await expect(figures).toHaveCount(data.photos.length);
        for (let i = 0; i < data.photos.length; i++) {
          const figure = figures.nth(i);
          const caption = captionOf(data.photos, await figure.locator("img").first().getAttribute("src"));
          expect(caption, `photo ${i + 1} of the demo has a caption`).toBeTruthy();
          const words = figure.locator("figcaption");
          await expect(words).toHaveText(caption!);
          expectWhole(await fit(words, paperOf(figure)), caption!);
        }
        expect(await fitsAcross(page)).toBe(true);
      });
    }
  });
}

/**
 * The longest caption a sender can write, three ways: the sweep's `max` gift (the most photos, every
 * text at its limit) on the smallest phone still in use and on the suite's own, and `wordy` (a
 * sentence of 140 letters about each demo photo, as a sender writes one) in Spanish on the smallest.
 */
const LIMITS: { title: string; size: { width: number; height: number } | null; locale: Locale; name: string }[] = [
  { title: "320 wide", size: { width: 320, height: 568 }, locale: "en", name: "max" },
  { title: "the project's own screen", size: null, locale: "en", name: "max" },
  { title: "as a sender writes one, in Spanish, 320 wide", size: { width: 320, height: 568 }, locale: "es", name: "wordy" },
];

test.describe("a caption of all 140 letters", () => {
  test.skip(!E2E, "needs a server built with NEXT_PUBLIC_E2E=1");

  for (const { title, size, locale, name } of LIMITS) {
    test.describe(title, () => {
      if (size) test.use({ viewport: size });

      test("Jar of Reasons: all of it on the polaroid's lip, and the photo, the caption and the reason all on screen", async ({ page }) => {
        test.setTimeout(120_000);
        const root = await openGift(page, "jar-of-reasons", locale, name);
        const polaroid = await noteWithPhoto(root);
        const words = polaroid.locator("[data-caption]");
        const f = await fit(words, polaroid);
        expect(f.text).toHaveLength(140);
        expectWhole(f, "the caption");
        expect(f.lines).toBeGreaterThan(2);
        expect(await onStage(root, words)).toBe(true);
        expect(await onStage(root, polaroid.locator("img"))).toBe(true);
        expect(await onStage(root, polaroid.locator("xpath=following-sibling::p[1]"))).toBe(true);
        expect(await fitsAcross(page)).toBe(true);
      });

      test("Fortune Cookie: all of it under the snapshot, and everything written on the slip on the screen", async ({ page }) => {
        test.setTimeout(120_000);
        const root = await openGift(page, "fortune-cookie", locale, name);
        const slip = await firstSlip(root);
        const words = slip.locator("[data-caption]");
        const f = await fit(words, slip);
        expect(f.text).toHaveLength(140);
        expectWhole(f, "the caption");
        // From its number at the top to the way to close it at the foot. (With every text at its limit the
        // slip is as tall as the smallest screen, 508 px of its 520: it then stands 16 px from the top, the
        // blank foot of its paper runs a pixel or two under the screen, and it scrolls that far.)
        expect(await onStage(root, slip.locator("p").first())).toBe(true);
        expect(await onStage(root, words)).toBe(true);
        expect(await onStage(root, slip.locator("p").last())).toBe(true);
        const paper = (await slip.boundingBox())!;
        const stage = (await root.boundingBox())!;
        expect(paper.y).toBeGreaterThanOrEqual(stage.y - 1);
        expect(paper.y + paper.height).toBeLessThanOrEqual(stage.y + stage.height + 16);
        expect(await fitsAcross(page)).toBe(true);
      });

      test("Sticker Bomb: all of it on each sticker's lip", async ({ page }) => {
        test.setTimeout(120_000);
        const root = await openGift(page, "sticker-bomb", locale, name);
        await bombThePage(page, root);
        const words = root.locator("[data-slapped] [data-caption]");
        // `max` holds the six photos the gift takes at most; `wordy` the demo's own.
        const n = name === "max" ? 6 : bombDemo[locale].photos.length;
        await expect(words).toHaveCount(n);
        for (let i = 0; i < n; i++) {
          const f = await fit(words.nth(i), words.nth(i).locator("xpath=.."));
          expect(f.text).toHaveLength(140);
          expectWhole(f, `caption ${i + 1}`);
        }
        expect(await fitsAcross(page)).toBe(true);
      });

      for (const { slug } of HOLIDAY) {
        test(`${slug}: all of it under each photo, the print as tall as it takes`, async ({ page }) => {
          test.setTimeout(180_000);
          const root = await openGift(page, slug, locale, name);
          const figures = await toThePhotos(page, root);
          const n = await figures.count();
          expect(n).toBeGreaterThan(0);
          // On a phone a caption this long runs past the two lines it was once held to, so the print
          // has to grow. On a laptop the print is wide enough to hold all of it in two.
          const phone = (page.viewportSize()?.width ?? 0) <= 430;
          for (let i = 0; i < n; i++) {
            const f = await fit(figures.nth(i).locator("figcaption"), paperOf(figures.nth(i)));
            expect(f.text).toHaveLength(140);
            expectWhole(f, `caption ${i + 1}`);
            if (phone) expect(f.lines).toBeGreaterThan(2);
          }
          expect(await fitsAcross(page)).toBe(true);
        });
      }
    });
  }
});

/**
 * A phone held sideways is a screen 342 pixels tall. A jar's note with a photo was taller than that
 * before captions were drawn, held in the middle with its top and bottom out of reach, and a caption
 * makes it a line or more taller still: its reason would go off the screen. A note with a caption
 * scrolls instead, and opens at its top.
 */
test.describe("Jar of Reasons on a phone held sideways", () => {
  test.skip(!E2E, "needs a server built with NEXT_PUBLIC_E2E=1");
  test.use({ viewport: { width: 844, height: 390 } });

  for (const name of ["wordy", undefined] as const) {
    test(`a note with ${name ? "the longest caption" : "the demo's caption"} opens at its top and scrolls down to its reason`, async ({ page }) => {
      test.setTimeout(120_000);
      const root = await openGift(page, "jar-of-reasons", "en", name);
      const polaroid = await noteWithPhoto(root);
      await expect(polaroid.locator("[data-caption]")).toHaveCount(1);
      const note = polaroid.locator("xpath=..");
      const sheet = note.locator("xpath=..");
      // Top first: the note's number is on the screen as it opens.
      expect(await onStage(root, note.locator("p").first())).toBe(true);
      const { tall, port } = await sheet.evaluate((el) => ({ tall: el.scrollHeight, port: el.clientHeight }));
      expect(tall).toBeGreaterThan(port);
      await sheet.evaluate((el) => {
        el.scrollTop = el.scrollHeight;
      });
      expect(await onStage(root, polaroid.locator("[data-caption]"))).toBe(true);
      // The reason, and the way back under it.
      expect(await onStage(root, polaroid.locator("xpath=following-sibling::p[1]"))).toBe(true);
      expect(await onStage(root, note.locator("p").last())).toBe(true);
      expect(await fitsAcross(page)).toBe(true);
    });
  }
});

/**
 * The same short screen, and a fortune's slip. With a long fortune it filled that screen before
 * captions were drawn, held in the middle, and a caption of three lines put its number off the top
 * and the way to close it off the bottom. A slip with a caption scrolls, as the jar's note does, and
 * opens at its top; one without a caption is held as it always was.
 */
test.describe("Fortune Cookie on a phone held sideways", () => {
  test.skip(!E2E, "needs a server built with NEXT_PUBLIC_E2E=1");
  test.use({ viewport: { width: 844, height: 390 } });

  test("a slip with the longest caption opens at its top and scrolls down to its last line", async ({ page }) => {
    test.setTimeout(120_000);
    const root = await openGift(page, "fortune-cookie", "en", "wordy");
    const slip = await firstSlip(root);
    await expect(slip.locator("[data-caption]")).toHaveCount(1);
    const sheet = slip.locator("xpath=..");
    // Top first: the slip's number is on the screen as it opens.
    expect(await onStage(root, slip.locator("p").first())).toBe(true);
    const { tall, port } = await sheet.evaluate((el) => ({ tall: el.scrollHeight, port: el.clientHeight }));
    expect(tall).toBeGreaterThan(port);
    await sheet.evaluate((el) => {
      el.scrollTop = el.scrollHeight;
    });
    // The fortune's last lines, and the way to close the slip under them.
    expect(await onStage(root, slip.locator("p").last())).toBe(true);
    expect(await onStage(root, root.getByText(/tap to eat the cookie/i))).toBe(true);
    expect(await fitsAcross(page)).toBe(true);
  });

  test("a slip without a caption is held in the middle, as it always was", async ({ page }) => {
    test.setTimeout(120_000);
    const root = await openGift(page, "fortune-cookie", "en", "bare");
    const slip = await firstSlip(root);
    await expect(slip.locator("[data-caption]")).toHaveCount(0);
    const held = await slip.locator("xpath=..").evaluate((el) => {
      const s = getComputedStyle(el);
      return { scrolls: s.overflowY, items: s.alignItems, top: s.paddingTop };
    });
    expect(held).toEqual({ scrolls: "visible", items: "center", top: "0px" });
  });
});

/**
 * Frosted Window's photos are a stack: one shape, 1 wide to 1.2 tall, the prints laid over each other
 * in it. The lip of a print holds three lines of a caption. A caption that sets in more (Chinese, a
 * row of emoji, capitals) used to make its print taller than the stack: its paper lay over the
 * "1 / 3" under it, and its last line showed under a shorter print on top. The stack is as tall as
 * its tallest print, so every print in it is that tall and the count stands clear below.
 */
test.describe("Frosted Window: the stack is as tall as its tallest print", () => {
  test.skip(!E2E, "needs a server built with NEXT_PUBLIC_E2E=1");

  /** The stack, its prints and the count under it, as they are laid out (a print's tilt leaves these as they are). */
  const measure = (figures: Locator) =>
    figures.first().locator("xpath=..").evaluate((box) => {
      const el = box as HTMLElement;
      const count = el.nextElementSibling as HTMLElement | null;
      const papers = [...el.querySelectorAll<HTMLElement>("figure > div")];
      return {
        width: el.offsetWidth,
        height: el.offsetHeight,
        papers: papers.map((p) => p.offsetHeight),
        // how far the foot of each caption stands past the foot of its paper: never past it
        past: papers.map((p) => {
          const words = p.querySelector<HTMLElement>("figcaption");
          return words ? words.offsetTop + words.offsetHeight - (p.offsetTop + p.offsetHeight) : 0;
        }),
        lines: papers.map((p) => {
          const words = p.querySelector<HTMLElement>("figcaption");
          if (!words) return 0;
          const s = getComputedStyle(words);
          return Math.round((words.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom)) / parseFloat(s.lineHeight));
        }),
        // from the foot of the stack to the top of the count
        clear: count ? count.offsetTop - (el.offsetTop + el.offsetHeight) : null,
        countText: count?.textContent ?? "",
      };
    });

  test("captions of many lines make the whole stack taller: every print holds its caption and the count stands clear", async ({ page }) => {
    test.setTimeout(180_000);
    const root = await openGift(page, "frosted-window", "en", "tall");
    const figures = await toThePhotos(page, root);
    const n = await figures.count();
    expect(n).toBeGreaterThan(1);
    const m = await measure(figures);
    // more lines than the lip's three, so the stack has grown past its shape
    expect(Math.max(...m.lines)).toBeGreaterThan(3);
    expect(m.height).toBeGreaterThan(m.width * 1.2 + 4);
    // every print is as tall as the stack, the one with the fewest lines too, and none is taller
    for (const [i, h] of m.papers.entries()) expect(Math.abs(h - m.height), `print ${i + 1}`).toBeLessThanOrEqual(1);
    for (const [i, past] of m.past.entries()) expect(past, `caption ${i + 1} runs off its print`).toBeLessThanOrEqual(1);
    expect(m.countText).toMatch(/1 \/ \d/);
    expect(m.clear).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) {
      const f = await fit(figures.nth(i).locator("figcaption"), paperOf(figures.nth(i)));
      expect(f.text).toHaveLength(140);
      expectWhole(f, `caption ${i + 1}`);
    }
    expect(await fitsAcross(page)).toBe(true);
  });

  for (const name of ["wordy", undefined] as const) {
    test(`${name ? "captions of all 140 letters in English" : "the demo's own captions"} fit the lip, and the stack keeps its shape`, async ({ page }) => {
      test.setTimeout(180_000);
      const root = await openGift(page, "frosted-window", "en", name);
      const figures = await toThePhotos(page, root);
      const m = await measure(figures);
      expect(Math.max(...m.lines)).toBeLessThanOrEqual(3);
      expect(Math.abs(m.height - m.width * 1.2)).toBeLessThanOrEqual(1);
      for (const [i, h] of m.papers.entries()) expect(Math.abs(h - m.height), `print ${i + 1}`).toBeLessThanOrEqual(1);
      expect(m.clear).toBeGreaterThan(0);
    });
  }
});

/**
 * The captions that stand tallest: 140 Chinese characters, the 70 emoji a caption holds, 140 capitals.
 * A Chinese character and an emoji are as wide as they are tall, so these set in two or three times
 * the lines of a sentence in English. Whole in every gift all the same, on the smallest phone.
 */
test.describe("the tallest captions: Chinese, emoji, capitals", () => {
  test.skip(!E2E, "needs a server built with NEXT_PUBLIC_E2E=1");
  test.use({ viewport: { width: 320, height: 568 } });

  test("Jar of Reasons: each of them whole on its polaroid, and the note scrolls down to its reason", async ({ page }) => {
    test.setTimeout(240_000);
    const root = await openGift(page, "jar-of-reasons", "en", "tall");
    // The tag, the Chinese and the emoji are on different notes: notes are pulled until each has come out.
    const seen = new Set<string>();
    await notesWithPhotos(root, async (polaroid) => {
      const f = await fit(polaroid.locator("[data-caption]"), polaroid);
      const what = `the caption "${f.text.slice(0, 10)}..."`;
      expect(f.text, what).toHaveLength(140);
      expectWhole(f, what);
      expect(f.lines, what).toBeGreaterThan(3);
      // Top first, then down to the reason and the way back under it.
      const note = polaroid.locator("xpath=..");
      expect(await onStage(root, note.locator("p").first()), what).toBe(true);
      await note.locator("xpath=..").evaluate((el) => {
        el.scrollTop = el.scrollHeight;
      });
      expect(await onStage(root, polaroid.locator("xpath=following-sibling::p[1]")), what).toBe(true);
      expect(await onStage(root, note.locator("p").last()), what).toBe(true);
      seen.add(f.text);
      return seen.size === 3;
    });
    expect(seen.size).toBe(3);
    expect(await fitsAcross(page)).toBe(true);
  });

  test("Fortune Cookie: all of it under the snapshot, and the slip scrolls down to its last line", async ({ page }) => {
    test.setTimeout(120_000);
    const root = await openGift(page, "fortune-cookie", "en", "tall");
    const slip = await firstSlip(root);
    const f = await fit(slip.locator("[data-caption]"), slip);
    expect(f.text).toHaveLength(140);
    expectWhole(f, "the caption");
    expect(f.lines).toBeGreaterThan(3);
    expect(await onStage(root, slip.locator("p").first())).toBe(true);
    await slip.locator("xpath=..").evaluate((el) => {
      el.scrollTop = el.scrollHeight;
    });
    expect(await onStage(root, slip.locator("p").last())).toBe(true);
    expect(await fitsAcross(page)).toBe(true);
  });

  test("Sticker Bomb: all of it on each sticker's lip", async ({ page }) => {
    test.setTimeout(120_000);
    const root = await openGift(page, "sticker-bomb", "en", "tall");
    await bombThePage(page, root);
    const words = root.locator("[data-slapped] [data-caption]");
    const n = bombDemo.en.photos.length;
    await expect(words).toHaveCount(n);
    for (let i = 0; i < n; i++) {
      const f = await fit(words.nth(i), words.nth(i).locator("xpath=.."));
      expect(f.text).toHaveLength(140);
      expectWhole(f, `caption ${i + 1}`);
    }
    expect(await fitsAcross(page)).toBe(true);
  });

  for (const { slug } of HOLIDAY) {
    test(`${slug}: all of it under each photo, the print as tall as it takes`, async ({ page }) => {
      test.setTimeout(180_000);
      const root = await openGift(page, slug, "en", "tall");
      const figures = await toThePhotos(page, root);
      const n = await figures.count();
      expect(n).toBeGreaterThan(0);
      for (let i = 0; i < n; i++) {
        const f = await fit(figures.nth(i).locator("figcaption"), paperOf(figures.nth(i)));
        expect(f.text).toHaveLength(140);
        expectWhole(f, `caption ${i + 1}`);
        expect(f.lines).toBeGreaterThan(2);
      }
      expect(await fitsAcross(page)).toBe(true);
    });
  }
});

/**
 * A sticker lands with its middle under the finger and may hang over the edge of the page or lie
 * under the counter at its foot ("6 to go"): that is the gift. A caption may not: when its photo
 * lands, all of it is in sight, so a polaroid with one is kept on the page and over the counter.
 * The photos are the second, fourth and sixth stickers; only six are slapped here, so nothing lands
 * on top of them.
 */
test.describe("Sticker Bomb: a captioned photo slapped at the edge of the page", () => {
  test.skip(!E2E, "needs a server built with NEXT_PUBLIC_E2E=1");
  test.use({ viewport: { width: 320, height: 568 } });

  const EDGES: { edge: string; spots: [number, number][] }[] = [
    { edge: "the foot", spots: [[0.22, 0.99], [0.5, 0.99], [0.78, 0.99]] },
    { edge: "either side", spots: [[0.01, 0.3], [0.99, 0.52], [0.01, 0.76]] },
    { edge: "the corners", spots: [[0.01, 0.99], [0.99, 0.99], [0.99, 0.01]] },
  ];

  // `tall` is the captions that set in the most lines (140 Chinese characters, 70 emoji, 140 capitals): a
  // polaroid three times as tall as it is wide, whose turn swings its ends out well past its own width.
  const CAPTIONS = [
    { name: "wordy", title: "the longest caption" },
    { name: "tall", title: "the tallest captions (Chinese, emoji, capitals)" },
    { name: undefined, title: "the demo's caption" },
  ] as const;

  for (const { edge, spots } of EDGES) {
    for (const { name, title } of CAPTIONS) {
      test(`${title}, at ${edge}: every line of it is in sight`, async ({ page }) => {
        test.setTimeout(120_000);
        const root = await openGift(page, "sticker-bomb", "en", name);
        const surface = root.locator("[data-surface]");
        await expect(surface).toBeVisible({ timeout: 30_000 });
        const box = (await surface.boundingBox())!;
        // The counter along the bottom slides up into place in its first second; until it has, a tap
        // on the last few pixels of the page lands on the counter's row and slaps nothing.
        await page.waitForTimeout(1500);
        for (let i = 0; i < 6; i++) {
          // The stickers between the photos go up the middle of the page.
          const [fx, fy] = i % 2 === 1 ? spots[(i - 1) / 2] : [0.5, 0.2 + i * 0.05];
          await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy);
          await expect(root.locator("[data-slapped]")).toHaveCount(i + 1);
          if (i === 0) await songButtonAway(page, root);
        }
        // The last one lands with a spring.
        await page.waitForTimeout(1200);
        const words = root.locator("[data-slapped] [data-caption]");
        await expect(words).toHaveCount(3);
        const stage = (await root.boundingBox())!;
        // The counter and the link under it, as wide as the page: a tap on that row slaps nothing.
        const counter = (await root.locator("[aria-live]").locator("xpath=..").boundingBox())!;
        expect(counter.y + counter.height, "the counter is at the foot of the page").toBeGreaterThan(stage.y + stage.height * 0.9);
        for (let i = 0; i < 3; i++) {
          // Each line as it is drawn: the polaroid is turned, and so are its lines.
          const lines = await words.nth(i).evaluate((el) => {
            const all = document.createRange();
            all.selectNodeContents(el);
            return [...all.getClientRects()].map((b) => ({ left: b.left, right: b.right, top: b.top, bottom: b.bottom }));
          });
          expect(lines.length, `caption ${i + 1} is drawn`).toBeGreaterThan(0);
          for (const b of lines) {
            expect(b.left, `caption ${i + 1}: off the left of the page`).toBeGreaterThanOrEqual(stage.x - 0.5);
            expect(b.right, `caption ${i + 1}: off the right of the page`).toBeLessThanOrEqual(stage.x + stage.width + 0.5);
            expect(b.top, `caption ${i + 1}: off the top of the page`).toBeGreaterThanOrEqual(stage.y - 0.5);
            expect(b.bottom, `caption ${i + 1}: under the counter`).toBeLessThanOrEqual(counter.y + 0.5);
          }
        }
      });
    }
  }
});

test.describe("a photo without a caption", () => {
  test.skip(!E2E, "needs a server built with NEXT_PUBLIC_E2E=1");

  test("Jar of Reasons: the polaroid as it always was, a plain white lip and no label", async ({ page }) => {
    test.setTimeout(120_000);
    const problems = watch(page);
    const root = await openGift(page, "jar-of-reasons", "en", "bare");
    const polaroid = await noteWithPhoto(root);
    await expect(root.locator("[data-caption]")).toHaveCount(0);
    expect(await polaroid.evaluate(barePolaroid)).toEqual(BARE_POLAROID);
    await expectUnbroken(root, problems);
  });

  test("Fortune Cookie: the snapshot, then the fortune", async ({ page }) => {
    test.setTimeout(120_000);
    const problems = watch(page);
    const root = await openGift(page, "fortune-cookie", "en", "bare");
    const slip = await firstSlip(root);
    await expect(root.locator("[data-caption]")).toHaveCount(0);
    expect(await slip.locator("img").evaluate((el) => el.nextElementSibling?.textContent)).toBe(cookieDemo.en.fields.fortunes[0]);
    await expectUnbroken(root, problems);
  });

  test("Sticker Bomb: the polaroids as they always were", async ({ page }) => {
    test.setTimeout(120_000);
    const problems = watch(page);
    const root = await openGift(page, "sticker-bomb", "en", "bare");
    await bombThePage(page, root);
    await expect(root.locator("[data-caption]")).toHaveCount(0);
    const frames = root.locator('[data-slapped] img[src^="/demo/photos/"]').locator("xpath=../..");
    await expect(frames).toHaveCount(3);
    for (const frame of await frames.all()) await expectBareSticker(frame);
    await expectUnbroken(root, problems);
  });

  for (const { slug } of HOLIDAY) {
    test(`${slug}: the prints as they always were, no label and no taller lip`, async ({ page }) => {
      test.setTimeout(180_000);
      const problems = watch(page);
      const root = await openGift(page, slug, "en", "bare");
      const figures = await toThePhotos(page, root);
      const n = await figures.count();
      expect(n).toBeGreaterThan(0);
      await expect(root.locator("figcaption")).toHaveCount(0);
      for (let i = 0; i < n; i++) await expectBarePrint(slug, figures.nth(i));
      await expectUnbroken(root, problems);
    });
  }
});

/**
 * The demo with a caption on every other photo only (the `some` case): the first, third, fifth keep
 * theirs, the second has none and the fourth only spaces. Captioned and bare photos in one gift.
 */
test.describe("a gift with captions on only some of its photos", () => {
  test.skip(!E2E, "needs a server built with NEXT_PUBLIC_E2E=1");

  /** The caption a demo photo keeps in this case, by its picture's address. */
  const kept = (photos: { url: string; caption?: string }[], src: string | null): string | undefined => {
    const i = photos.findIndex((p) => src?.endsWith(p.url));
    return i >= 0 && i % 2 === 0 ? photos[i].caption : undefined;
  };

  test("Jar of Reasons: a captioned photo has its caption, a bare one the plain polaroid", async ({ page }) => {
    test.setTimeout(240_000);
    const problems = watch(page);
    const root = await openGift(page, "jar-of-reasons", "en", "some");
    const seen = { captioned: 0, bare: 0 };
    await notesWithPhotos(root, async (polaroid) => {
      const caption = kept(jarDemo.en.photos, await polaroid.locator("img").getAttribute("src"));
      const words = polaroid.locator("[data-caption]");
      if (caption) {
        await expect(words).toHaveText(caption);
        expectWhole(await fit(words, polaroid), caption);
        seen.captioned++;
      } else {
        await expect(words).toHaveCount(0);
        expect(await polaroid.evaluate(barePolaroid)).toEqual(BARE_POLAROID);
        seen.bare++;
      }
      return seen.captioned > 0 && seen.bare > 0;
    });
    expect(seen.captioned, "a note with a captioned photo came out").toBeGreaterThan(0);
    expect(seen.bare, "a note with a bare photo came out").toBeGreaterThan(0);
    await expectUnbroken(root, problems);
  });

  test("Sticker Bomb: captioned and bare polaroids on the same page", async ({ page }) => {
    test.setTimeout(120_000);
    const problems = watch(page);
    const root = await openGift(page, "sticker-bomb", "en", "some");
    await bombThePage(page, root);
    const frames = root.locator('[data-slapped] img[src^="/demo/photos/"]').locator("xpath=../..");
    await expect(frames).toHaveCount(bombDemo.en.photos.length);
    const seen = { captioned: 0, bare: 0 };
    for (const frame of await frames.all()) {
      const caption = kept(bombDemo.en.photos, await frame.locator("img").getAttribute("src"));
      const words = frame.locator("[data-caption]");
      if (caption) {
        await expect(words).toHaveText(caption);
        expectWhole(await fit(words, frame), caption);
        seen.captioned++;
      } else {
        await expect(words).toHaveCount(0);
        await expectBareSticker(frame);
        seen.bare++;
      }
    }
    expect(seen.captioned).toBeGreaterThan(0);
    expect(seen.bare).toBeGreaterThan(0);
    await expectUnbroken(root, problems);
  });

  for (const { slug, demo: demoData } of HOLIDAY) {
    test(`${slug}: captioned and bare prints side by side`, async ({ page }) => {
      test.setTimeout(180_000);
      const problems = watch(page);
      const root = await openGift(page, slug, "en", "some");
      const figures = await toThePhotos(page, root);
      const data = demoData.en;
      await expect(figures).toHaveCount(data.photos.length);
      const seen = { captioned: 0, bare: 0 };
      for (let i = 0; i < data.photos.length; i++) {
        const figure = figures.nth(i);
        const caption = kept(data.photos, await figure.locator("img").first().getAttribute("src"));
        const words = figure.locator("figcaption");
        if (caption) {
          await expect(words).toHaveText(caption);
          expectWhole(await fit(words, paperOf(figure)), caption);
          seen.captioned++;
        } else {
          await expect(words).toHaveCount(0);
          await expectBarePrint(slug, figure);
          seen.bare++;
        }
      }
      expect(seen.captioned).toBeGreaterThan(0);
      expect(seen.bare).toBeGreaterThan(0);
      await expectUnbroken(root, problems);
    });
  }
});

test.describe("in the editor", () => {
  test.skip(({ isMobile }) => isMobile, "the preview sits beside the form on a desktop; the phone shows the same component on a tab");

  const PHOTOS = ["p1", "p2"].map((id) => path.join(process.cwd(), "public", "demo", "photos", `${id}.webp`));

  for (const slug of ["fortune-cookie", "sticker-bomb"]) {
    test(`${slug}: a caption typed under a photo shows on that photo in the preview, and goes when it is cleared`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.goto(`/create/${slug}`);
      await expect(page.getByLabel("Their name")).toBeVisible({ timeout: 30_000 });
      await page.getByLabel("Their name").fill("Ana");
      await page.getByLabel("Your name").fill("Leo");
      await page.locator('input[type="file"][accept*="image"]').first().setInputFiles(PHOTOS);
      const boxes = page.getByLabel("Caption", { exact: true });
      await expect(boxes).toHaveCount(PHOTOS.length, { timeout: 30_000 });
      // The still frame of the gift, beside the form.
      const preview = page.locator(`[data-template="${slug}"][data-mode="preview"]`).first();
      await expect(preview).toBeVisible({ timeout: 30_000 });
      await expect(preview.locator("[data-caption]")).toHaveCount(0);

      await boxes.first().fill("the day we said yes");
      await expect(preview.locator("[data-caption]")).toHaveText(["the day we said yes"]);
      // Spaces alone are not a caption.
      await boxes.first().fill("   ");
      await expect(preview.locator("[data-caption]")).toHaveCount(0);
    });
  }
});
