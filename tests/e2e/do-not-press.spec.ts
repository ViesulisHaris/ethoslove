import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * Do Not Press, as a recipient: lift the cover, press the button they are told not to, read what the plate says
 * after each press, see the lamps turn red from the last-but-one warning, put the lights out, read the last line in
 * the dark and the letter, and go back to a harmless button; in both languages, from the keyboard alone, with motion
 * turned down, in the editor, and at four screen sizes with every word on its own surface.
 */

const SLUG = "do-not-press";
const cover = (page: Page) => page.getByRole("button", { name: /^(lift the cover|levanta la tapa)$/i });
const button = (page: Page) => page.getByRole("button", { name: /^(the red button|el botón rojo)$/i });
const readLetter = (page: Page) => page.getByRole("button", { name: /^(read the letter|leer la carta)$/i });
const gift = (page: Page) => page.getByTestId(SLUG);
const plate = (page: Page) => page.getByTestId("dnp-plate");

const EN = { warnings: ["I SAID DO NOT PRESS", "EMMA.", "YOU NEVER LISTEN", "LAST WARNING"], tape: "(I mean it, Emma)", final: "Fine. I love you. That was the whole thing.", for: "for Emma" };
const ES = { warnings: ["HE DICHO QUE NO PULSES", "CARLA.", "NUNCA ME HACES CASO", "ÚLTIMO AVISO"], tape: "(va en serio, Carla)", final: "Vale. Te quiero. Era solo eso.", for: "para Carla" };

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  return () => expect(errors, errors.join("\n")).toEqual([]);
}

async function arrive(page: Page, path: string) {
  await page.goto(path);
  // Generous: this may be the chunk's first compile, and the loading screen waits for the pictures.
  await expect(cover(page)).toBeVisible({ timeout: 90_000 });
  await page.waitForTimeout(500);
}

/** A finger on the button: down, held a moment (the picture shows it pushed in), then up. */
async function press(page: Page, whileHeld?: (root: Locator) => Promise<void>) {
  const box = (await button(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  if (whileHeld) await whileHeld(gift(page));
  await page.mouse.up();
}

/** Presses through every warning, checking the words on the plate and the picture after each. */
async function pressThrough(page: Page, words: typeof EN) {
  const n = words.warnings.length;
  for (let k = 1; k <= n; k++) {
    const alarm = k >= n - 1;
    await press(page, async (root) => expect(root).toHaveAttribute("data-frame", alarm ? "alarm-down" : "down"));
    await expect(plate(page)).toHaveText(words.warnings[k - 1]);
    await expect(gift(page)).toHaveAttribute("data-frame", alarm ? "alarm" : "open");
    await expect(gift(page)).toHaveAttribute("data-presses", String(k));
    // The last line is nowhere in the page before the lights go out.
    await expect(page.getByTestId("dnp-final")).toHaveCount(0);
    await expect(page.getByText(words.final)).toHaveCount(0);
  }
}

async function goDark(page: Page, words: typeof EN) {
  await press(page);
  await expect(gift(page)).toHaveAttribute("data-frame", "off");
  await expect(gift(page)).toHaveAttribute("data-phase", /dark|done/);
  await expect(button(page)).toHaveCount(0);
  const final = page.getByTestId("dnp-final");
  await expect(final).toContainText(words.final, { timeout: 5_000 });
  await expect(final).toContainText(words.for);
  await expect(readLetter(page)).toBeVisible({ timeout: 6_000 });
}

test.describe("Do Not Press", () => {
  test("the cover, every warning, the alarm, the lights out, the letter and back to a harmless button", async ({ page }) => {
    test.setTimeout(150_000);
    const noErrors = watchErrors(page);
    await arrive(page, `/demo/${SLUG}`);
    await expect(page.getByTestId("dnp-hint")).toHaveText("lift the cover");
    await expect(plate(page)).toHaveText("DO NOT PRESS");
    await expect(page.getByTestId("dnp-tape")).toHaveText(EN.tape);

    // With the cover down the button cannot be pressed: there is no button, and a tap on it lifts the cover instead.
    await expect(button(page)).toHaveCount(0);
    await expect(gift(page)).toHaveAttribute("data-frame", "closed");
    const shut = (await cover(page).boundingBox())!;
    await page.mouse.click(shut.x + shut.width / 2, shut.y + shut.height * 0.4);
    await expect(gift(page)).toHaveAttribute("data-frame", "open");
    await expect(gift(page)).toHaveAttribute("data-presses", "0");
    await expect(plate(page)).toHaveText("DO NOT PRESS");
    // No prompt now: the plate is the invitation.
    await expect(page.getByTestId("dnp-hint")).toHaveCount(0);

    await pressThrough(page, EN);
    await goDark(page, EN);

    await readLetter(page).click();
    await expect(page.getByText("A letter from Sam", { exact: false })).toBeVisible();
    await expect(page.getByText("two cakes", { exact: false }).first()).toBeVisible();
    await expect(page.getByText("What the button was hiding", { exact: false })).toBeAttached();
    await page.getByTestId("dnp-back").click();

    // Back at the desk: the lights are on, the plate says DO NOT PRESS again, and the button only clicks.
    await expect(gift(page)).toHaveAttribute("data-phase", "calm");
    await expect(gift(page)).toHaveAttribute("data-frame", "open");
    await expect(plate(page)).toHaveText("DO NOT PRESS");
    await press(page, async (root) => expect(root).toHaveAttribute("data-frame", "down"));
    await expect(gift(page)).toHaveAttribute("data-frame", "open");
    await expect(plate(page)).toHaveText("DO NOT PRESS");
    await expect(readLetter(page)).toBeVisible();
    noErrors();
  });

  test("in Spanish, played to the end", async ({ page }) => {
    test.setTimeout(150_000);
    const noErrors = watchErrors(page);
    await arrive(page, `/es/demo/${SLUG}`);
    await expect(page.getByTestId("dnp-hint")).toHaveText("levanta la tapa");
    await expect(plate(page)).toHaveText("NO PULSAR");
    await expect(page.getByTestId("dnp-tape")).toHaveText(ES.tape);
    await cover(page).click();
    await pressThrough(page, ES);
    await goDark(page, ES);
    await readLetter(page).click();
    await expect(page.getByText("Una carta de Nico", { exact: false })).toBeVisible();
    await expect(page.getByRole("button", { name: /volver al botón/i })).toBeVisible();
    noErrors();
  });

  test("from the keyboard alone, with the plate's words announced", async ({ page }) => {
    test.setTimeout(150_000);
    const noErrors = watchErrors(page);
    await arrive(page, `/demo/${SLUG}`);
    await cover(page).focus();
    await page.keyboard.press("Enter");
    await expect(button(page)).toBeVisible();
    await button(page).focus();
    for (let k = 1; k <= EN.warnings.length; k++) {
      await page.keyboard.press(k % 2 ? " " : "Enter");
      await expect(plate(page)).toHaveText(EN.warnings[k - 1]);
      await expect(page.getByTestId("dnp-plate-live")).toHaveText(EN.warnings[k - 1]);
    }
    await expect(page.getByTestId("dnp-plate-live")).toHaveAttribute("aria-live", "polite");
    await page.keyboard.press(" ");
    await expect(gift(page)).toHaveAttribute("data-frame", "off");
    await expect(readLetter(page)).toBeVisible({ timeout: 6_000 });
    await readLetter(page).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("dnp-back")).toBeVisible();
    noErrors();
  });

  test("with motion turned down it plays to the end, with no breathing glow", async ({ browser }) => {
    test.setTimeout(150_000);
    const context = await browser.newContext({ reducedMotion: "reduce", storageState: { cookies: [], origins: [] } });
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem("ethos-consent", "denied"));
    const noErrors = watchErrors(page);
    await arrive(page, `/demo/${SLUG}`);
    await cover(page).click();
    await expect(button(page)).toBeVisible();
    await expect(page.getByTestId("dnp-breathe")).toHaveCount(0);
    for (let k = 1; k <= EN.warnings.length; k++) {
      await button(page).click();
      await expect(gift(page)).toHaveAttribute("data-presses", String(k));
    }
    await expect(plate(page)).toHaveText("LAST WARNING");
    await button(page).click();
    await expect(page.getByTestId("dnp-final")).toContainText(EN.final, { timeout: 5_000 });
    await expect(readLetter(page)).toBeVisible({ timeout: 6_000 });
    noErrors();
    await context.close();
  });

  test("in the editor, each field shows in the preview", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop-chrome", "the editor's phone preview is beside the form on a wide screen");
    test.setTimeout(150_000);
    const noErrors = watchErrors(page);
    await page.goto(`/create/${SLUG}`);
    const still = page.locator(`[data-template="${SLUG}"][data-mode="preview"]`).first();
    await expect(still).toBeVisible({ timeout: 90_000 });
    // The editor's still: the alarm, the plate on its last warning, the tape's note, nothing to press.
    await expect(still.getByTestId(SLUG)).toHaveAttribute("data-frame", "alarm");
    await expect(still.getByTestId("dnp-plate")).toHaveText("LAST WARNING");
    await expect(still.getByRole("button", { name: /the red button/i })).toHaveCount(0);

    await page.getByLabel("Their name").fill("Bo");
    await expect(still.getByTestId("dnp-tape")).toHaveText("(I mean it, Bo)");
    await page.getByPlaceholder("I SAID DO NOT PRESS").first().fill("put it down");
    await expect(still.getByTestId("dnp-plate")).toHaveText("PUT IT DOWN");
    await page.getByLabel("The note on the tape").fill("(no really)");
    await expect(still.getByTestId("dnp-tape")).toHaveText("(no really)");
    await page.getByLabel("What you say when the lights go out").fill("You pressed it. I love you.");
    // The last line is said in the dark, after the presses: it is in the gift, not in the still.
    await expect(page.getByLabel("What you say when the lights go out")).toHaveValue("You pressed it. I love you.");
    noErrors();
  });

  for (const [w, h] of [
    [390, 844],
    [360, 640],
    [1280, 720],
    [844, 390],
  ] as const) {
    test(`at ${w}x${h}, nothing is cut off and every word stays on its surface`, async ({ page }, info) => {
      test.skip(info.project.name !== "desktop-chrome", "sizes are set by hand, once");
      test.setTimeout(150_000);
      const noErrors = watchErrors(page);
      await page.setViewportSize({ width: w, height: h });
      await arrive(page, `/demo/${SLUG}`);
      await cover(page).click();
      const onSurface = async (tag: string) => {
        const words = (await plate(page).boundingBox())!;
        const surface = (await plate(page).locator("..").boundingBox())!;
        expect(words.x, tag).toBeGreaterThanOrEqual(surface.x - 1);
        expect(words.x + words.width, tag).toBeLessThanOrEqual(surface.x + surface.width + 1);
        expect(words.y, tag).toBeGreaterThanOrEqual(surface.y - 1);
        expect(words.y + words.height, tag).toBeLessThanOrEqual(surface.y + surface.height + 1);
        const tape = page.getByTestId("dnp-tape");
        const note = (await tape.locator("span").boundingBox())!;
        const strip = (await tape.boundingBox())!;
        expect(note.x, `${tag} tape`).toBeGreaterThanOrEqual(strip.x - 1);
        expect(note.x + note.width, `${tag} tape`).toBeLessThanOrEqual(strip.x + strip.width + 1);
        // The plate and the tape are on the screen, whole.
        expect(strip.y + strip.height, `${tag} tape`).toBeLessThanOrEqual(h + 1);
        expect(surface.x, tag).toBeGreaterThanOrEqual(-1);
        expect(surface.x + surface.width, tag).toBeLessThanOrEqual(w + 1);
      };
      await onSurface("DO NOT PRESS");
      for (let k = 1; k <= EN.warnings.length; k++) {
        await press(page);
        await expect(plate(page)).toHaveText(EN.warnings[k - 1]);
        await onSurface(EN.warnings[k - 1]);
      }
      await press(page);
      const final = page.getByTestId("dnp-final");
      await expect(final).toContainText(EN.final, { timeout: 5_000 });
      await expect(readLetter(page)).toBeVisible({ timeout: 6_000 });
      const line = (await final.boundingBox())!;
      const read = (await readLetter(page).boundingBox())!;
      const top = (await gift(page).boundingBox())!;
      for (const [name, b] of [["final", line], ["read", read]] as const) {
        expect(b.y, name).toBeGreaterThanOrEqual(top.y - 1);
        expect(b.x, name).toBeGreaterThanOrEqual(-1);
        expect(b.x + b.width, name).toBeLessThanOrEqual(w + 1);
      }
      // The words stay in the dark over the desk: above the top of the button, which is 46% of the way down the picture.
      const picture = (await page.locator('img[data-frame="off"]').boundingBox())!;
      expect(read.y + read.height).toBeLessThan(picture.y + picture.height * 0.46);
      await page.screenshot({ path: `.shots/${SLUG}/e2e-${w}x${h}-dark.png` });
      noErrors();
    });
  }
});
