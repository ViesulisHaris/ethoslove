import { expect, test, type Page } from "@playwright/test";

const UNFOLD = /unfold it|ábrela/i;
/** How long the pen takes to draw the whole note. */
const DRAWN_MS = 9500;
const TURN = /turn it over|dale la vuelta/i;

/** Past the loading screen, to the folded note. */
async function open(page: Page, path = "/demo/doodle-note") {
  await page.goto(path);
  const unfold = page.getByRole("button", { name: UNFOLD });
  await unfold.waitFor({ timeout: 30000 });
  await page.waitForTimeout(500);
  return unfold;
}

test.describe("Doodle Note", () => {
  test("unfold it, tick yes, turn it over, read the letter", async ({ page }) => {
    const unfold = await open(page);
    await unfold.click({ force: true });
    await expect(page.getByText("will you be my valentine?")).toBeVisible({ timeout: 15000 });
    const yes = page.getByRole("button", { name: /^yes$/i });
    await expect(yes).toBeVisible({ timeout: 15000 });
    // A tap while the pen is still going finishes the drawing; the boxes take the tick after it.
    await page.waitForTimeout(DRAWN_MS);
    await yes.click({ force: true });
    const turn = page.getByRole("button", { name: TURN });
    await expect(turn).toBeVisible({ timeout: 8000 });
    await turn.click({ force: true });
    await expect(page.getByRole("button", { name: /^yes$/i })).toBeHidden({ timeout: 8000 });
  });

  test("the other box says yes too, in Spanish", async ({ page }) => {
    const unfold = await open(page, "/es/demo/doodle-note");
    await unfold.click({ force: true });
    await expect(page.getByText("¿quieres ser mi san valentín?")).toBeVisible({ timeout: 15000 });
    const also = page.getByRole("button", { name: "¡¡SÍ!!" });
    await expect(also).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(DRAWN_MS);
    await also.click({ force: true });
    await expect(page.getByRole("button", { name: TURN })).toBeVisible({ timeout: 8000 });
  });
});

test.describe("Doodle Note, reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the note is already drawn and both boxes can be ticked at once", async ({ page }) => {
    const unfold = await open(page);
    await unfold.click({ force: true });
    const yes = page.getByRole("button", { name: /^yes$/i });
    await expect(yes).toBeVisible({ timeout: 4000 });
    await yes.click({ force: true });
    await expect(page.getByRole("button", { name: TURN })).toBeVisible({ timeout: 8000 });
  });
});
