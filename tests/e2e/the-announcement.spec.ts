import { expect, test, type Page } from "@playwright/test";

/**
 * The Announcement, as a recipient: the serious lines one tap at a time, then a finger held down to
 * find out (let go too early and the spotlight falls back with no cat), the cymbal, the cat, the
 * punchline and the small line, the real message and back to the stage; in both languages, with
 * motion turned down, from the keyboard alone, in the editor, and at four screen sizes with the words
 * on the curtain and never over the cat.
 */

const SLUG = "the-announcement";
const stage = (page: Page) => page.getByTestId(SLUG).first();
const press = (page: Page) => page.getByTestId("ann-press");
const readMessage = (page: Page) => page.getByRole("button", { name: /^(read the real message|leer el mensaje de verdad)$/i });

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  return () => expect(errors, errors.join("\n")).toEqual([]);
}

async function arrive(page: Page, path: string) {
  await page.goto(path);
  // Generous: this may be the chunk's first compile, and the loading screen waits for the pictures.
  await expect(press(page)).toBeVisible({ timeout: 60_000 });
  await expect(page.locator('[data-testid="ann-line"][data-shown="1"]').first()).toBeAttached({ timeout: 10_000 });
}

/** Taps through every line until the hold prompt is up. */
async function throughLines(page: Page) {
  for (let i = 0; i < 6 && (await stage(page).getAttribute("data-phase")) === "lines"; i++) {
    await press(page).click();
    await page.waitForTimeout(250);
  }
  await expect(stage(page)).toHaveAttribute("data-phase", "hold");
}

/** A finger down on the middle of the stage for `ms`, then lifted. */
async function hold(page: Page, ms: number) {
  const box = (await press(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.7);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}

const catOn = (page: Page) => stage(page).locator('img[data-frame="cat"]');

test.describe("The Announcement", () => {
  test("English: the lines, a hold let go too early, a full hold, the cat, the words, the letter and back", async ({ page }) => {
    test.setTimeout(120_000);
    const noErrors = watchErrors(page);
    await arrive(page, `/demo/${SLUG}`);
    await expect(page.getByTestId("ann-line").first()).toHaveText("Emma,");
    await throughLines(page);
    await expect(page.getByTestId("ann-hint")).toHaveText("hold to find out");
    await expect(page.locator('[data-testid="ann-line"][data-shown="1"]')).toHaveCount(4);
    // Nothing of the reveal is in the page before it happens.
    await expect(page.getByText("That is all.")).toHaveCount(0);
    await expect(page.getByTestId("ann-punchline")).toHaveCount(0);

    // Let go early: the spotlight falls back and there is no cat.
    await hold(page, 900);
    await expect(stage(page)).toHaveAttribute("data-phase", "hold", { timeout: 3_000 });
    await expect(stage(page)).toHaveAttribute("data-progress", "0.00");
    await expect(catOn(page)).toHaveAttribute("data-on", "0");
    await expect(page.getByText("That is all.")).toHaveCount(0);

    // Hold it: the cat, then the punchline, then the small line, then the way to the letter.
    await hold(page, 3_200);
    await expect(catOn(page)).toHaveAttribute("data-on", "1");
    await expect(page.getByTestId("ann-punchline")).toHaveText("That is all.", { timeout: 5_000 });
    await expect(page.getByTestId("ann-kicker")).toHaveText("(kidding. happy birthday, I love you.)", { timeout: 5_000 });
    await expect(readMessage(page)).toBeVisible({ timeout: 5_000 });
    await expect(stage(page)).toHaveAttribute("data-phase", "done");

    // A tap on the cat shuts its eyes for a moment.
    await page.getByTestId("ann-cat").click();
    await expect(stage(page).locator('[data-blink="1"]')).toBeAttached();
    await expect(stage(page).locator('[data-blink="0"]')).toBeAttached({ timeout: 2_000 });

    await readMessage(page).click();
    await expect(page.getByText("The real message, from Jake", { exact: false })).toBeVisible();
    await expect(page.getByText("for Emma", { exact: true })).toBeVisible();
    await expect(page.getByText("the finger was free", { exact: false }).first()).toBeVisible();
    await expect(page.getByText("evidence", { exact: true })).toBeAttached();
    await page.getByTestId("ann-back").click();
    await expect(page.getByTestId("ann-punchline")).toBeVisible();
    await expect(readMessage(page)).toBeVisible();
    noErrors();
  });

  test("Spanish: the same, in Spanish, with the lines coming by themselves", async ({ page }) => {
    test.setTimeout(120_000);
    const noErrors = watchErrors(page);
    await arrive(page, `/es/demo/${SLUG}`);
    await expect(page.getByTestId("ann-line").first()).toHaveText("Lucía,");
    // Nobody taps: the next line comes on its own.
    await expect(page.locator('[data-testid="ann-line"][data-shown="1"]')).toHaveCount(2, { timeout: 5_000 });
    await throughLines(page);
    await expect(page.getByTestId("ann-hint")).toHaveText("mantén pulsado para saberlo");
    await expect(page.getByText("Eso es todo.")).toHaveCount(0);
    await hold(page, 3_200);
    await expect(page.getByTestId("ann-punchline")).toHaveText("Eso es todo.", { timeout: 5_000 });
    await expect(page.getByTestId("ann-kicker")).toHaveText("(es broma. feliz cumple, te quiero.)", { timeout: 5_000 });
    await readMessage(page).click();
    await expect(page.getByText("El mensaje de verdad, de Dani", { exact: false })).toBeVisible();
    await expect(page.getByText("para Lucía", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: /volver al escenario/i })).toBeVisible();
    noErrors();
  });

  test("with motion turned down: no hold, one tap after the lines brings the cat", async ({ browser }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({ reducedMotion: "reduce", storageState: { cookies: [], origins: [] } });
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem("ethos-consent", "denied"));
    const noErrors = watchErrors(page);
    await arrive(page, `/demo/${SLUG}`);
    await throughLines(page);
    await expect(page.getByTestId("ann-hint")).toHaveText("tap to find out");
    await press(page).click();
    await expect(catOn(page)).toHaveAttribute("data-on", "1");
    await expect(stage(page).locator('img[data-frame="empty"]')).toHaveCount(0);
    await expect(page.getByTestId("ann-punchline")).toHaveText("That is all.", { timeout: 3_000 });
    await expect(readMessage(page)).toBeVisible({ timeout: 4_000 });
    noErrors();
    await context.close();
  });

  test("from the keyboard alone: Enter for each line, Space held down to find out", async ({ page }) => {
    test.setTimeout(120_000);
    const noErrors = watchErrors(page);
    await arrive(page, `/demo/${SLUG}`);
    await press(page).focus();
    for (let i = 0; i < 6 && (await stage(page).getAttribute("data-phase")) === "lines"; i++) {
      await page.keyboard.press("Enter");
      await page.waitForTimeout(250);
    }
    await expect(stage(page)).toHaveAttribute("data-phase", "hold");
    // A short press of Space is not enough.
    await page.keyboard.down(" ");
    await page.waitForTimeout(600);
    await page.keyboard.up(" ");
    await expect(stage(page)).toHaveAttribute("data-phase", "hold", { timeout: 3_000 });
    await expect(catOn(page)).toHaveAttribute("data-on", "0");
    // Held, it is.
    await page.keyboard.down(" ");
    await page.waitForTimeout(3_200);
    await page.keyboard.up(" ");
    await expect(page.getByTestId("ann-punchline")).toBeVisible({ timeout: 5_000 });
    await readMessage(page).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("ann-back")).toBeVisible();
    noErrors();
  });

  test("in the editor, the punchline and the small line change in the still, and the lines in the played preview", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop-chrome", "the editor's phone preview is beside the form on a wide screen");
    test.setTimeout(150_000);
    const noErrors = watchErrors(page);
    await page.goto(`/create/${SLUG}`);
    const still = page.locator(`[data-template="${SLUG}"][data-mode="preview"]`).first();
    await expect(still).toBeVisible({ timeout: 60_000 });
    await expect(still.getByTestId("ann-punchline")).toHaveText("That is all.");
    await page.locator("#recipientName").fill("Zed");
    await page.locator("#field-punchline").fill("Nothing else to add.");
    await expect(still.getByTestId("ann-punchline")).toHaveText("Nothing else to add.");
    await page.locator("#field-kicker").fill("(only joking, Zed)");
    await expect(still.getByTestId("ann-kicker")).toHaveText("(only joking, Zed)");
    await page.locator("#field-buildup").fill("{name}, a word.");
    await expect(still.getByText("{name}")).toHaveCount(0);
    // The lines come before the cat, so they are seen by playing the preview from the start.
    await page.getByRole("button", { name: /play from the start/i }).click();
    const cover = page.getByRole("button", { name: /tap to open/i });
    if (await cover.first().isVisible({ timeout: 15_000 }).catch(() => false)) await cover.first().click({ force: true });
    await expect(page.locator('[data-testid="ann-line"][data-shown="1"]').first()).toHaveText("Zed, a word.", { timeout: 30_000 });
    noErrors();
  });

  for (const [w, h] of [
    [390, 844],
    [360, 640],
    [1280, 720],
    [844, 390],
  ] as const) {
    test(`at ${w}x${h} the words stay on the curtain, above the cat and inside the screen`, async ({ browser }) => {
      test.setTimeout(150_000);
      const context = await browser.newContext({ viewport: { width: w, height: h }, storageState: { cookies: [], origins: [] } });
      const page = await context.newPage();
      await page.addInitScript(() => localStorage.setItem("ethos-consent", "denied"));
      const noErrors = watchErrors(page);
      for (const locale of ["en", "es"] as const) {
        await arrive(page, `${locale === "es" ? "/es" : ""}/demo/${SLUG}`);
        await throughLines(page);
        await page.waitForTimeout(1_800);
        await page.screenshot({ path: `.shots/${SLUG}/e2e-${w}x${h}-${locale}-lines.png` });
        await checkWords(page, w, h, '[data-testid="ann-line"][data-shown="1"], [data-testid="ann-hint"]');
        await hold(page, 3_200);
        await expect(readMessage(page)).toBeVisible({ timeout: 8_000 });
        await page.waitForTimeout(1_000);
        await page.screenshot({ path: `.shots/${SLUG}/e2e-${w}x${h}-${locale}-cat.png` });
        await checkWords(page, w, h, '[data-testid="ann-punchline"], [data-testid="ann-kicker"], [data-testid="ann-read"]');
      }
      noErrors();
      await context.close();
    });
  }
});

/** Every word box is inside the screen, wraps nowhere outside it, and ends above the cat's ears. */
async function checkWords(page: Page, w: number, h: number, selector: string) {
  const root = (await stage(page).boundingBox())!;
  // The picture stands on the bottom of the gift: full width on a phone, full height on anything wider.
  const picH = Math.min(root.height, (root.width * 1286) / 723);
  const earTop = root.y + root.height - picH + picH * 0.413;
  const boxes = await page.locator(selector).evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { text: (el.textContent ?? "").slice(0, 30), left: r.left, right: r.right, top: r.top, bottom: r.bottom, scroll: el.scrollWidth - el.clientWidth };
    }),
  );
  expect(boxes.length).toBeGreaterThan(0);
  for (const b of boxes) {
    expect(b.left, `${b.text} at ${w}x${h}`).toBeGreaterThanOrEqual(0);
    expect(b.right, `${b.text} at ${w}x${h}`).toBeLessThanOrEqual(w);
    expect(b.top, `${b.text} at ${w}x${h}`).toBeGreaterThanOrEqual(root.y);
    expect(b.bottom, `${b.text} at ${w}x${h} runs onto the cat`).toBeLessThanOrEqual(earTop + 1);
    expect(b.scroll, `${b.text} at ${w}x${h} overflows`).toBeLessThanOrEqual(1);
  }
}
