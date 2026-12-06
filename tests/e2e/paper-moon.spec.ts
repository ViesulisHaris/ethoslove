import { expect, test, type Page } from "@playwright/test";

const TAB = /pull the paper tab|tira de la pestaña de papel/i;
const READ = /read the letter|leer la carta/i;

/** Past the loading screen, to the shadow box with its tab waiting. */
async function open(page: Page, path = "/demo/paper-moon") {
  await page.goto(path);
  const tab = page.getByRole("button", { name: TAB });
  await tab.waitFor({ timeout: 30000 });
  await page.waitForTimeout(600);
  return tab;
}

/** A finger on the tab, dragged right by `share` of the tab's own width. */
async function drag(page: Page, share: number) {
  const box = (await page.getByRole("button", { name: TAB }).boundingBox())!;
  const y = box.y + box.height / 2;
  const x0 = box.x + box.width * 0.4;
  await page.mouse.move(x0, y);
  await page.mouse.down();
  for (let i = 1; i <= 16; i++) {
    await page.mouse.move(x0 + box.width * share * (i / 16), y);
    await page.waitForTimeout(16);
  }
  return () => page.mouse.up();
}

/** The two figures' left edges in pixels: [left one, right one]. */
const figures = (page: Page) =>
  page.locator('.pm-stage img[src$="/him.webp"], .pm-stage img[src$="/her.webp"]').evaluateAll((imgs) => imgs.map((img) => img.getBoundingClientRect().left));

test.describe("Paper Moon", () => {
  test("a tap pulls the tab by itself: they meet, the line is written, the letter opens", async ({ page }) => {
    const tab = await open(page);
    await expect(page.getByText("pull the tab", { exact: true })).toBeVisible();
    const [left0, right0] = await figures(page);
    await tab.click();
    // The tab is gone once they meet, and "read the letter" follows the line.
    await expect(tab).toBeHidden({ timeout: 6000 });
    const [left1, right1] = await figures(page);
    expect(left1).toBeGreaterThan(left0 + 20);
    expect(right1).toBeLessThan(right0 - 20);
    await expect(page.getByText("to the moon and back")).toBeVisible();
    const read = page.getByRole("button", { name: READ });
    await expect(read).toBeVisible({ timeout: 8000 });
    await page.waitForTimeout(800);
    await read.click();
    await expect(page.getByText(/dear nora/i)).toBeVisible({ timeout: 8000 });
    await expect(page.getByText(/four hundred miles/i)).toBeVisible();
    // And back to the picture, still finished.
    await page.getByRole("button", { name: /back to the picture/i }).click();
    await expect(page.getByText("to the moon and back")).toBeVisible();
    await expect(page.getByRole("button", { name: READ })).toBeVisible();
  });

  test("dragging the tab moves the two of them with it, both ways, and locks at the end", async ({ page }) => {
    await open(page);
    const [left0] = await figures(page);
    const release = await drag(page, 0.4);
    const [leftMid] = await figures(page);
    expect(leftMid).toBeGreaterThan(left0 + 10);
    // Back the other way: they follow.
    const box = (await page.getByRole("button", { name: TAB }).boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2, { steps: 6 });
    const [leftBack] = await figures(page);
    expect(leftBack).toBeLessThan(leftMid);
    await release();
    // Let go halfway: nothing plays by itself.
    await page.waitForTimeout(600);
    await expect(page.getByRole("button", { name: TAB })).toBeVisible();
    // All the way: it locks and the rest plays.
    const finish = await drag(page, 1.1);
    await finish();
    await expect(page.getByRole("button", { name: TAB })).toBeHidden({ timeout: 6000 });
    await expect(page.getByRole("button", { name: READ })).toBeVisible({ timeout: 8000 });
  });

  test("works from the keyboard", async ({ page }) => {
    const tab = await open(page);
    await tab.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: READ })).toBeVisible({ timeout: 8000 });
  });

  test("speaks Spanish, by tap and by drag", async ({ page }) => {
    const tab = await open(page, "/es/demo/paper-moon");
    await expect(page.getByText("tira de la pestaña", { exact: true })).toBeVisible();
    await tab.click();
    await expect(page.getByText("hasta la luna y de vuelta")).toBeVisible({ timeout: 8000 });
    const read = page.getByRole("button", { name: /leer la carta/i });
    await expect(read).toBeVisible({ timeout: 8000 });
    await page.waitForTimeout(800);
    await read.click();
    await expect(page.getByText(/hola, irene/i)).toBeVisible({ timeout: 8000 });

    await open(page, "/es/demo/paper-moon");
    const finish = await drag(page, 1.1);
    await finish();
    await expect(page.getByText("hasta la luna y de vuelta")).toBeVisible({ timeout: 8000 });
  });
});

test.describe("Paper Moon, reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("a tap goes straight to the finished picture", async ({ page }) => {
    const tab = await open(page);
    await tab.click();
    // No pull to watch: the line and the way to the letter are there at once.
    await expect(page.getByText("to the moon and back")).toBeVisible({ timeout: 1500 });
    await expect(page.getByRole("button", { name: READ })).toBeVisible({ timeout: 1500 });
    await page.getByRole("button", { name: READ }).click();
    await expect(page.getByText(/dear nora/i)).toBeVisible({ timeout: 8000 });
  });
});
