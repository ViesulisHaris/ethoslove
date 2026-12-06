import { expect, test, type Page } from "@playwright/test";

/**
 * Rose Under Glass, as a recipient: light the candle, lift the glass with a tap or with a finger
 * (and a lift let go too early settles back), touch the rose, read the title and the letter, go
 * back to the rose; in both languages, with motion turned down, and from the keyboard alone.
 */

const candle = (page: Page) => page.getByRole("button", { name: /^(light the candle|enciende la vela)$/i });
const glass = (page: Page) => page.getByRole("button", { name: /^(lift the glass|levanta el cristal)$/i });
const rose = (page: Page) => page.getByRole("button", { name: /^(touch the rose|toca la rosa)$/i });
const readLetter = (page: Page) => page.getByRole("button", { name: /^(read the letter|leer la carta)$/i });

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  return () => expect(errors, errors.join("\n")).toEqual([]);
}

async function arrive(page: Page, path: string) {
  await page.goto(path);
  // Generous: this may be the chunk's first compile, and the loading screen waits for the photographs.
  await expect(candle(page)).toBeVisible({ timeout: 60_000 });
  await page.waitForTimeout(600);
}

/** A finger on the dome, pushed up by `share` of the picture's height, then let go. */
async function drag(page: Page, share: number) {
  const box = (await glass(page).boundingBox())!;
  const stage = (await page.getByTestId("rose-dome").boundingBox())!;
  const height = Math.min(stage.height, (stage.width * 1286) / 723);
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= 18; i++) {
    await page.mouse.move(x, y - height * share * (i / 18));
    await page.waitForTimeout(16);
  }
  await page.mouse.up();
}

async function expectTitle(page: Page, forLine: string, line: string) {
  const title = page.getByTestId("rose-title");
  await expect(title).toContainText(forLine, { timeout: 10_000 });
  await expect(title).toContainText(line);
  await expect(readLetter(page)).toBeVisible({ timeout: 10_000 });
}

test.describe("Rose Under Glass", () => {
  test("a tap lifts the glass: candle, rose, petals, title, then the letter and back", async ({ page }) => {
    test.setTimeout(120_000);
    const noErrors = watchErrors(page);
    await arrive(page, "/demo/rose-dome");
    await expect(page.getByTestId("rose-hint")).toHaveText("light the candle");
    await candle(page).click();
    await expect(glass(page)).toBeVisible({ timeout: 5_000 });
    await expect(page.getByTestId("rose-hint")).toHaveText("lift the glass");
    await glass(page).click();
    await expect(rose(page)).toBeVisible({ timeout: 6_000 });
    await rose(page).click();
    await expect(page.locator("[data-petal]")).toHaveCount(4);
    await expectTitle(page, "for Grace", "eight years, still choosing you");

    await readLetter(page).click();
    await expect(page.getByText("A letter from Daniel", { exact: false })).toBeVisible();
    await expect(page.getByText("pub quiz", { exact: false }).first()).toBeVisible();
    await expect(page.getByText("the coast, last summer")).toBeAttached();

    await page.getByTestId("rose-back").click();
    await expect(page.getByTestId("rose-title")).toBeVisible();
    await expect(readLetter(page)).toBeVisible();
    noErrors();
  });

  test("in Spanish, a finger lifts the glass; let go too early and it settles back", async ({ page }) => {
    test.setTimeout(120_000);
    const noErrors = watchErrors(page);
    await arrive(page, "/es/demo/rose-dome");
    await expect(page.getByTestId("rose-hint")).toHaveText("enciende la vela");
    await candle(page).click();
    await expect(glass(page)).toBeVisible({ timeout: 5_000 });

    // A short push: the glass comes back down and waits.
    await drag(page, 0.12);
    await page.waitForTimeout(900);
    await expect(page.getByTestId("rose-dome")).toHaveAttribute("data-phase", "glass");
    await expect(glass(page)).toBeEnabled();

    // Past the middle: it carries on up and away.
    await drag(page, 0.36);
    await expect(rose(page)).toBeVisible({ timeout: 6_000 });
    await expect(page.getByTestId("rose-hint")).toHaveText("toca la rosa");
    await rose(page).click();
    await expectTitle(page, "para Carmen", "cada día, otra vez tú");
    await readLetter(page).click();
    await expect(page.getByText("Una carta de Pablo", { exact: false })).toBeVisible();
    await expect(page.getByRole("button", { name: /volver a la rosa/i })).toBeVisible();
    noErrors();
  });

  test("with motion turned down it plays to the end with nothing left to wait for", async ({ browser }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({ reducedMotion: "reduce", storageState: { cookies: [], origins: [] } });
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem("ethos-consent", "denied"));
    const noErrors = watchErrors(page);
    await arrive(page, "/demo/rose-dome");
    await candle(page).click();
    await glass(page).click();
    await expect(rose(page)).toBeVisible({ timeout: 5_000 });
    await rose(page).click();
    // The petals are already down: each sits where it lands.
    await expect(page.locator("[data-petal]")).toHaveCount(4);
    await expectTitle(page, "for Grace", "eight years, still choosing you");
    noErrors();
    await context.close();
  });

  test("from the keyboard alone", async ({ page }) => {
    test.setTimeout(120_000);
    const noErrors = watchErrors(page);
    await arrive(page, "/demo/rose-dome");
    await candle(page).focus();
    await page.keyboard.press("Enter");
    await expect(glass(page)).toBeVisible({ timeout: 5_000 });
    await glass(page).focus();
    await page.keyboard.press(" ");
    await expect(rose(page)).toBeVisible({ timeout: 6_000 });
    await rose(page).focus();
    await page.keyboard.press("Enter");
    await expectTitle(page, "for Grace", "eight years, still choosing you");
    await readLetter(page).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("rose-back")).toBeVisible();
    noErrors();
  });
});
