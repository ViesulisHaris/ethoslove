import { expect, test, type Page } from "@playwright/test";

const READ = /read the letter|lee la carta/i;

/** The demo's own reasons, one per heart, in the order the hearts hang (src/templates/paper-hearts/demo-data.ts). */
const DEMO = {
  en: {
    path: "/demo/paper-hearts",
    heart: (i: number) => `Heart ${i} of 4`,
    reasons: ["you laugh at my worst jokes", "you warm your feet on me", "you remember everyone’s birthday", "you make a Tuesday feel like a trip"],
    letter: /I wrote four reasons on four hearts/,
    caption: "lost in Lisbon, on purpose",
  },
  es: {
    path: "/es/demo/paper-hearts",
    heart: (i: number) => `Corazón ${i} de 4`,
    reasons: ["te ríes de mis chistes malos", "me usas de estufa para los pies", "te sabes el cumple de todo el mundo", "conviertes un martes en un viaje"],
    letter: /Escribí cuatro motivos en cuatro corazones/,
    caption: "perdidos en Lisboa, a propósito",
  },
} as const;

/** The blush sky's night paper, #2B1631, as the browser writes it once the sky has turned. */
const BLUSH_NIGHT = "rgb(43, 22, 49)";

/** Past the loading screen, to the hill with its hearts hanging. */
async function open(page: Page, l: keyof typeof DEMO) {
  await page.goto(DEMO[l].path);
  const first = page.getByRole("button", { name: DEMO[l].heart(1), exact: true });
  await first.waitFor({ timeout: 30000 });
  await page.waitForTimeout(600);
}

/** Whether the sky has turned to the night paper: the stage's sky is a layer painted that colour. */
const nightFallen = (page: Page) =>
  page.evaluate((night) => [...document.querySelectorAll<HTMLElement>("div")].some((el) => el.style.backgroundColor === night && el.getBoundingClientRect().width > 100), BLUSH_NIGHT);

/** Each heart in turn, tapped as a finger would: its reason comes up on the slip as it falls. */
async function tapEveryHeart(page: Page, l: keyof typeof DEMO) {
  const d = DEMO[l];
  for (let i = 1; i <= 4; i++) {
    const heart = page.getByRole("button", { name: d.heart(i), exact: true });
    // The hearts sway on their strings for as long as they hang, so they are never "stable".
    await heart.click({ force: true });
    await expect(page.getByText(d.reasons[i - 1], { exact: true })).toBeVisible({ timeout: 4000 });
    await expect(page.getByText(`${i} / 4`, { exact: true })).toBeVisible();
    // A fallen heart is out of reach: no longer a button anyone can press.
    await expect(heart).toBeHidden();
  }
}

async function readTheLetter(page: Page, l: keyof typeof DEMO) {
  await expect.poll(() => nightFallen(page), { timeout: 6000 }).toBe(true);
  const read = page.getByRole("button", { name: READ });
  await expect(read).toBeVisible({ timeout: 8000 });
  await read.click();
  await expect(page.getByText(DEMO[l].letter)).toBeVisible({ timeout: 8000 });
  await expect(page.getByText(DEMO[l].caption, { exact: true })).toBeAttached();
}

test.describe("Paper Hearts", () => {
  for (const l of ["en", "es"] as const) {
    test(`${l}: every heart falls with its reason, night falls, then the letter`, async ({ page }) => {
      await open(page, l);
      await expect(page.getByText(l === "en" ? "for Noor" : "para Vera", { exact: true })).toBeVisible();
      expect(await nightFallen(page)).toBe(false);
      await tapEveryHeart(page, l);
      await readTheLetter(page, l);
    });
  }

  test("works from the keyboard: Tab to each heart, Enter to cut it down, Enter on the letter", async ({ page }) => {
    await open(page, "en");
    for (let i = 1; i <= 4; i++) {
      const heart = page.getByRole("button", { name: DEMO.en.heart(i), exact: true });
      // Tab until the heart has the focus, as someone without a pointer would.
      for (let t = 0; t < 12 && !(await heart.evaluate((el) => el === document.activeElement)); t++) await page.keyboard.press("Tab");
      await expect(heart).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.getByText(DEMO.en.reasons[i - 1], { exact: true })).toBeVisible({ timeout: 4000 });
    }
    const read = page.getByRole("button", { name: READ });
    await expect(read).toBeVisible({ timeout: 8000 });
    await read.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText(DEMO.en.letter)).toBeVisible({ timeout: 8000 });
  });
});

test.describe("Paper Hearts, reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("every heart still gives its reason, and night and the letter come at once", async ({ page }) => {
    await open(page, "en");
    await tapEveryHeart(page, "en");
    // No dusk to wait through: the sky is night and the way to the letter is up straight away.
    await expect.poll(() => nightFallen(page), { timeout: 1000 }).toBe(true);
    await expect(page.getByRole("button", { name: READ })).toBeVisible({ timeout: 1500 });
    await readTheLetter(page, "en");
  });
});
