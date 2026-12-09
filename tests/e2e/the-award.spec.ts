import { expect, test, type Page } from "@playwright/test";

/**
 * The Award, as a recipient: the line before the drum roll, a tap for the roll, the spotlight, a tap
 * on the plaque, the push-in, the dust rubbed off with a finger (a little is not enough, most of it is),
 * "{name}, everybody.", then the speech and back; in both languages, with motion turned down, from the
 * keyboard alone, in the editor, and at four screen sizes with every word on its surface.
 */

const SLUG = "the-award";
const drum = (page: Page) => page.getByRole("button", { name: /^(tap for a drum roll|toca para el redoble)$/i });
const plaque = (page: Page) => page.getByRole("button", { name: /^(tap the plaque|toca la placa)$/i });
const dust = (page: Page) => page.getByRole("button", { name: /^(rub the plaque clean|frota la placa)$/i });
const readSpeech = (page: Page) => page.getByRole("button", { name: /^(read the speech|leer el discurso)$/i });
const phaseOf = (page: Page) => page.getByTestId(SLUG);

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  return () => expect(errors, errors.join("\n")).toEqual([]);
}

async function arrive(page: Page, path: string) {
  await page.goto(path);
  // Generous: this may be the chunk's first compile, and the loading screen waits for the pictures.
  await expect(drum(page)).toBeVisible({ timeout: 60_000 });
  await page.waitForTimeout(600);
}

/** From the dark stage to the dusty plaque, by taps. */
async function toDust(page: Page) {
  await drum(page).click();
  await expect(phaseOf(page)).toHaveAttribute("data-phase", "roll");
  await expect(plaque(page)).toBeVisible({ timeout: 6_000 });
  await plaque(page).click();
  await expect(dust(page)).toBeVisible({ timeout: 6_000 });
  await expect(page.getByTestId("award-dust")).toHaveAttribute("data-painted", "1", { timeout: 10_000 });
}

/** A finger rubbing straight across the plaque at each of these heights (shares of the dusty layer), in small steps. */
async function rub(page: Page, rows: number[]) {
  const box = (await page.getByTestId("award-dust").boundingBox())!;
  for (const v of rows) {
    await page.mouse.move(box.x + box.width * 0.04, box.y + box.height * v);
    await page.mouse.down();
    for (let i = 1; i <= 24; i++) {
      await page.mouse.move(box.x + box.width * (0.04 + 0.92 * (i / 24)), box.y + box.height * v);
      await page.waitForTimeout(9);
    }
    await page.mouse.up();
  }
}

/** The dust is whole where the words are: the canvas over them is opaque at every point sampled across them. */
async function wordsCovered(page: Page): Promise<boolean> {
  const words = (await page.getByTestId("award-words").boundingBox())!;
  const layer = (await page.getByTestId("award-dust").boundingBox())!;
  expect(words.x).toBeGreaterThanOrEqual(layer.x - 1);
  expect(words.x + words.width).toBeLessThanOrEqual(layer.x + layer.width + 1);
  expect(words.y).toBeGreaterThanOrEqual(layer.y - 1);
  expect(words.y + words.height).toBeLessThanOrEqual(layer.y + layer.height + 1);
  return page.getByTestId("award-dust").evaluate((el: HTMLCanvasElement) => {
    const ctx = el.getContext("2d")!;
    for (let i = 1; i < 10; i++)
      for (let j = 1; j < 6; j++) {
        const a = ctx.getImageData(Math.floor((el.width * (0.1 + 0.08 * i)) / 1), Math.floor(el.height * (0.15 + 0.12 * j)), 1, 1).data[3];
        if (a < 250) return false;
      }
    return true;
  });
}

test.describe("The Award", () => {
  test("taps and a finger: the roll, the plaque, the dust rubbed off, the cheer, the speech and back", async ({ page }) => {
    test.setTimeout(150_000);
    const noErrors = watchErrors(page);
    await arrive(page, `/demo/${SLUG}`);
    await expect(page.getByTestId("award-intro")).toHaveText("And the award goes to…");
    await expect(page.getByTestId("award-hint")).toHaveText("tap for a drum roll");
    await toDust(page);
    await expect(page.getByTestId("award-hint")).toHaveText("rub the plaque clean");

    // Before a finger touches it, the award cannot be read: the dust covers every word.
    expect(await wordsCovered(page)).toBe(true);

    // One stroke across the middle shows some of it, and is not enough.
    await rub(page, [0.5]);
    await page.waitForTimeout(700);
    await expect(phaseOf(page)).toHaveAttribute("data-phase", "dust");
    expect(await wordsCovered(page)).toBe(false);

    // Rubbing most of it is.
    await rub(page, [0.2, 0.35, 0.65, 0.8]);
    await expect(page.getByTestId("award-cheer")).toHaveText("Jake, everybody.", { timeout: 5_000 });
    await expect(page.getByTestId("award-words")).toContainText("LIFETIME ACHIEVEMENT");
    await expect(page.getByTestId("award-words")).toContainText("AWARDED TO JAKE");
    await expect(page.getByTestId("award-dust")).toHaveCSS("opacity", "0", { timeout: 3_000 });

    await expect(readSpeech(page)).toBeVisible({ timeout: 6_000 });
    await readSpeech(page).click();
    await expect(page.getByText("a few words from Mia", { exact: false })).toBeVisible();
    await expect(page.getByText("for Jake", { exact: true })).toBeVisible();
    await expect(page.getByText("The jury was unanimous", { exact: false }).first()).toBeVisible();
    await expect(page.getByText("the highlights", { exact: false })).toBeAttached();
    await expect(page.getByText("the acceptance ride")).toBeAttached();

    await page.getByTestId("award-back").click();
    await expect(page.getByTestId("award-cheer")).toBeVisible();
    await expect(readSpeech(page)).toBeVisible();
    noErrors();
  });

  test("in Spanish, with a finger", async ({ page }) => {
    test.setTimeout(150_000);
    const noErrors = watchErrors(page);
    await arrive(page, `/es/demo/${SLUG}`);
    await expect(page.getByTestId("award-intro")).toHaveText("Y el premio es para…");
    await expect(page.getByTestId("award-hint")).toHaveText("toca para el redoble");
    await toDust(page);
    await expect(page.getByTestId("award-hint")).toHaveText("frota la placa");
    expect(await wordsCovered(page)).toBe(true);
    await rub(page, [0.2, 0.35, 0.5, 0.65, 0.8]);
    await expect(page.getByTestId("award-cheer")).toHaveText("Con todos ustedes: Álex.", { timeout: 5_000 });
    await expect(page.getByTestId("award-words")).toContainText("ROBANDO LA MANTA");
    await expect(page.getByTestId("award-words")).toContainText("OTORGADO A ÁLEX");
    await readSpeech(page).click();
    await expect(page.getByText("unas palabras de Marta", { exact: false })).toBeVisible();
    await expect(page.getByRole("button", { name: /volver al trofeo/i })).toBeVisible();
    noErrors();
  });

  test("with motion turned down it cross-fades in, and the dust is still rubbed by hand", async ({ browser }) => {
    test.setTimeout(150_000);
    const context = await browser.newContext({ reducedMotion: "reduce", storageState: { cookies: [], origins: [] } });
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem("ethos-consent", "denied"));
    const noErrors = watchErrors(page);
    await arrive(page, `/demo/${SLUG}`);
    await toDust(page);
    // No camera move: the wide shot was never scaled.
    await expect(page.getByTestId("award-close")).toHaveCSS("opacity", "1", { timeout: 3_000 });
    await page.waitForTimeout(1_500);
    await expect(phaseOf(page)).toHaveAttribute("data-phase", "dust");
    expect(await wordsCovered(page)).toBe(true);
    await rub(page, [0.2, 0.35, 0.5, 0.65, 0.8]);
    await expect(readSpeech(page)).toBeVisible({ timeout: 6_000 });
    noErrors();
    await context.close();
  });

  test("from the keyboard alone: five presses rub the plaque clean, four do not", async ({ page }) => {
    test.setTimeout(150_000);
    const noErrors = watchErrors(page);
    await arrive(page, `/demo/${SLUG}`);
    await drum(page).focus();
    await page.keyboard.press("Enter");
    await expect(plaque(page)).toBeVisible({ timeout: 6_000 });
    await plaque(page).focus();
    await page.keyboard.press("Enter");
    await expect(dust(page)).toBeVisible({ timeout: 6_000 });
    await dust(page).focus();
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press(i % 2 ? "Enter" : " ");
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(600);
    await expect(phaseOf(page)).toHaveAttribute("data-phase", "dust");
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("award-cheer")).toHaveText("Jake, everybody.", { timeout: 5_000 });
    await expect(readSpeech(page)).toBeVisible({ timeout: 6_000 });
    await readSpeech(page).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("award-back")).toBeVisible();
    noErrors();
  });

  test("in the editor, each field shows in the preview", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop-chrome", "the editor's phone preview is beside the form on a wide screen");
    test.setTimeout(150_000);
    const noErrors = watchErrors(page);
    await page.goto(`/create/${SLUG}`);
    const still = page.locator(`[data-template="${SLUG}"][data-mode="preview"]`).first();
    await expect(still).toBeVisible({ timeout: 90_000 });
    // The editor's still: the clean plaque, the award on it, the line above it, nothing to rub.
    // The plaque sets its words line by line, so read the lines joined with a space.
    const plaque = () =>
      still
        .getByTestId("award-words")
        .locator("[data-plaque-line]")
        .allTextContents()
        .then((lines) => lines.join(" ").replace(/\s+/g, " ").trim());
    await expect.poll(plaque).toContain("LIFETIME ACHIEVEMENT IN STEALING");
    await expect(still.getByTestId("award-dust")).toHaveCount(0);

    await page.locator("#recipientName").fill("Zed");
    await expect(still.getByTestId("award-cheer")).toHaveText("Zed, everybody.");
    await expect.poll(plaque).toContain("AWARDED TO ZED");
    await page.locator("#field-award").fill("Best Toast in the Building");
    await expect.poll(plaque).toContain("BEST TOAST IN THE BUILDING");
    await page.locator("#field-intro").fill("For services to breakfast, the award goes to…");
    // The line before the drum roll comes before the plaque, so it is seen by playing the preview from the start.
    await page.getByRole("button", { name: /play from the start/i }).click();
    const cover = page.getByRole("button", { name: /tap to open/i });
    if (await cover.first().isVisible({ timeout: 15_000 }).catch(() => false)) await cover.first().click({ force: true });
    await expect(page.getByTestId("award-intro").first()).toHaveText("For services to breakfast, the award goes to…", { timeout: 30_000 });
    noErrors();
  });

  for (const [w, h] of [
    [390, 844],
    [360, 640],
    [1280, 720],
    [844, 390],
  ] as const) {
    test(`at ${w}x${h}, nothing is cut off and the award stays on the plaque`, async ({ browser }) => {
      test.setTimeout(180_000);
      const context = await browser.newContext({ viewport: { width: w, height: h }, storageState: { cookies: [], origins: [] } });
      const page = await context.newPage();
      await page.addInitScript(() => localStorage.setItem("ethos-consent", "denied"));
      const noErrors = watchErrors(page);
      const inScreen = async (sel: string, tag: string) => {
        const b = (await page.locator(sel).first().boundingBox())!;
        expect(b.x, tag).toBeGreaterThanOrEqual(-1);
        expect(b.y, tag).toBeGreaterThanOrEqual(-1);
        expect(b.x + b.width, tag).toBeLessThanOrEqual(w + 1);
        expect(b.y + b.height, tag).toBeLessThanOrEqual(h + 1);
      };
      for (const locale of ["en", "es"] as const) {
        await arrive(page, `${locale === "es" ? "/es" : ""}/demo/${SLUG}`);
        await page.waitForTimeout(1_600);
        await inScreen('[data-testid="award-intro"]', `${locale} intro`);
        await inScreen('[data-testid="award-hint"]', `${locale} first hint`);
        await page.screenshot({ path: `.shots/${SLUG}/e2e-${w}x${h}-${locale}-dark.png` });
        await toDust(page);
        await rub(page, [0.2, 0.35, 0.5, 0.65, 0.8]);
        await expect(readSpeech(page)).toBeVisible({ timeout: 6_000 });
        await page.waitForTimeout(1_200);
        await page.screenshot({ path: `.shots/${SLUG}/e2e-${w}x${h}-${locale}-done.png` });
        await inScreen('[data-testid="award-cheer"]', `${locale} cheer`);
        await inScreen('[data-testid="award-read"]', `${locale} read`);
        // Every engraved line inside the plaque (the dusty layer is the plaque and a hair round it).
        const layer = (await page.getByTestId("award-dust").boundingBox())!;
        for (const line of await page.getByTestId("award-words").locator("[data-plaque-line]").all()) {
          const b = (await line.boundingBox())!;
          expect(b.x, `${locale} line`).toBeGreaterThanOrEqual(layer.x);
          expect(b.x + b.width, `${locale} line`).toBeLessThanOrEqual(layer.x + layer.width);
          expect(b.y, `${locale} line`).toBeGreaterThanOrEqual(layer.y);
          expect(b.y + b.height, `${locale} line`).toBeLessThanOrEqual(layer.y + layer.height);
        }
        // The cheer sits above the plaque, not on it.
        const cheer = (await page.getByTestId("award-cheer").boundingBox())!;
        expect(cheer.y + cheer.height, `${locale} cheer above the plaque`).toBeLessThanOrEqual(layer.y + 2);
      }
      noErrors();
      await context.close();
    });
  }
});
