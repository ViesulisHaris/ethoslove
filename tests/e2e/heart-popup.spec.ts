import { expect, test, type Page } from "@playwright/test";

/**
 * Heart Pop-up, as a recipient: open the card with a tap, with a drag, and from the keyboard; a drag
 * let go before halfway closes it again; the line written above it, the two names on its linings,
 * the letter and the way back to the card; in both languages and with motion turned down.
 */

const card = (page: Page) => page.getByRole("button", { name: /^(open the card|abrir la tarjeta)$/i });
const readLetter = (page: Page) => page.getByRole("button", { name: /read the letter|leer la carta/i });

/** Fails the test on any uncaught error in the page. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  return () => expect(errors, errors.join("\n")).toEqual([]);
}

async function arrive(page: Page, path: string) {
  await page.goto(path);
  // Generous: this may be the chunk's first compile, and the loading screen waits for every photograph.
  await expect(card(page)).toBeEnabled({ timeout: 60_000 });
  await page.waitForTimeout(400);
}

/** A finger on the card, dragged sideways by `share` of the card's width, then let go. */
async function drag(page: Page, share: number) {
  const box = (await card(page).boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= 16; i++) {
    await page.mouse.move(x - box.width * share * (i / 16), y);
    await page.waitForTimeout(16);
  }
  await page.mouse.up();
}

async function expectOpen(page: Page, line: string, recipient: string, love: RegExp) {
  await expect(page.getByTestId("heart-popup-line")).toHaveText(line, { timeout: 10_000 });
  await expect(page.getByTestId("lining-left")).toHaveText(recipient);
  await expect(page.getByTestId("lining-right")).toHaveText(love);
  await expect(readLetter(page)).toBeVisible({ timeout: 10_000 });
  // Open, the card is no longer a button to press.
  await expect(card(page)).toBeDisabled();
}

test.describe("Heart Pop-up", () => {
  test("a tap opens the card: the line, the two names, then the letter and back", async ({ page }) => {
    test.setTimeout(120_000);
    const noErrors = watchErrors(page);
    await arrive(page, "/demo/heart-popup");
    await expect(page.getByText("open the card", { exact: false })).toBeVisible();
    await card(page).click();
    await expectOpen(page, "you make my heart pop", "Hannah", /love,\s*Sam/);

    await readLetter(page).click();
    const letter = page.getByTestId("heart-popup-letter");
    await expect(letter).toBeVisible();
    await expect(letter).toContainText("drawer by the bed");
    await expect(letter.getByText("the day Biscuit chose us")).toBeAttached();

    // Back to the card, still open and written on.
    await page.getByRole("button", { name: /the card/i }).click();
    await expect(page.getByTestId("heart-popup-line")).toBeVisible();
    await expect(readLetter(page)).toBeVisible();
    noErrors();
  });

  test("en español, arrastrando: la frase, los nombres y la carta", async ({ page }) => {
    test.setTimeout(120_000);
    const noErrors = watchErrors(page);
    await arrive(page, "/es/demo/heart-popup");
    await drag(page, 0.65);
    await expectOpen(page, "contigo se me sale el corazón", "Marta", /con amor,\s*Javi/);
    await readLetter(page).click();
    await expect(page.getByTestId("heart-popup-letter")).toContainText("caja de zapatos");
    noErrors();
  });

  test("a drag let go before halfway closes the card again; Enter opens it", async ({ page }) => {
    test.setTimeout(120_000);
    const noErrors = watchErrors(page);
    await arrive(page, "/demo/heart-popup");
    await drag(page, 0.18);
    await page.waitForTimeout(900);
    await expect(card(page)).toBeEnabled();
    await expect(page.getByTestId("heart-popup-line")).toHaveCount(0);

    await card(page).focus();
    await page.keyboard.press("Enter");
    await expectOpen(page, "you make my heart pop", "Hannah", /love,\s*Sam/);
    noErrors();
  });

  test("with motion turned down it cross-fades open and writes everything at once", async ({ page }) => {
    test.setTimeout(120_000);
    const noErrors = watchErrors(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await arrive(page, "/demo/heart-popup");
    await card(page).click();
    await expectOpen(page, "you make my heart pop", "Hannah", /love,\s*Sam/);
    // Only the first and the last photograph are ever shown.
    const shown = await page.locator("img[data-frame]").evaluateAll((imgs) => imgs.filter((im) => getComputedStyle(im).visibility === "visible").map((im) => (im as HTMLElement).dataset.frame));
    const last = await page.locator("img[data-frame]").count();
    expect(shown).toEqual(["0", String(last - 1)]);
    noErrors();
  });
});
