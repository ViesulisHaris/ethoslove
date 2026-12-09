import { expect, test, type Page } from "@playwright/test";

/**
 * My gifts, My dates and Account are part of the site, not a product of their own: they wear the
 * site's header and footer, and the three are tabs in a row under the header. Until 9 Dec 2026 they
 * lived in a sidebar shell with its own dark palette, and the way to the rest of the site was the
 * logo (the owner: "so this is a part of the whole page, not some other thing, like it is now").
 *
 * A server without accounts behind it draws these pages for a visitor, which is what is looked at
 * here: the frame. Who is signed in, and the way out, need an account and are not.
 *
 * A dev server builds a page the first time it is asked for, so every arrival is given a minute.
 */
const ARRIVE = { timeout: 60_000 };

const header = (page: Page) => page.locator(".site-header");
const tabs = (page: Page) => page.locator("[data-account-bar]").getByRole("navigation");
const place = (page: Page) =>
  header(page).evaluate((el) => {
    const r = el.getBoundingClientRect();
    return [r.x, r.y, r.width, r.height].map(Math.round).join(",");
  });

test.describe("the signed-in pages wear the site's frame", () => {
  for (const [locale, words] of [
    ["en", { nav: "Your account", gifts: "My gifts", dates: "My dates", account: "Account" }],
    ["es", { nav: "Tu cuenta", gifts: "Mis regalos", dates: "Mis citas", account: "Cuenta" }],
  ] as const) {
    test(`${locale}: the header, three tabs under it, the footer, and nothing wider than the screen`, async ({ page }) => {
      test.setTimeout(240_000);
      const at = (path: string) => (locale === "es" ? `/es${path}` : path);
      await page.goto(at("/dashboard"));
      await expect(header(page)).toBeVisible();
      await expect(page.locator("[data-site-footer]")).toHaveCount(1);
      await expect(page.locator("aside")).toHaveCount(0);

      const row = page.getByRole("navigation", { name: words.nav });
      await expect(row.getByRole("link")).toHaveText([words.gifts, words.dates, words.account]);
      await expect(row.getByRole("link", { name: words.gifts })).toHaveAttribute("aria-current", "page");
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

      // Each tab is a place of its own, with the header where it was.
      const was = await place(page);
      for (const [name, path] of [
        [words.dates, "/my-dates"],
        [words.account, "/account"],
        [words.gifts, "/dashboard"],
      ] as const) {
        await row.getByRole("link", { name }).click();
        await expect(page).toHaveURL(new RegExp(at(path) + "$"), ARRIVE);
        await expect(row.getByRole("link", { name })).toHaveAttribute("aria-current", "page");
        await expect(row.locator('[aria-current="page"]')).toHaveCount(1);
        expect(await place(page)).toBe(was);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      }
    });
  }

  test("the rest of the site is one step away, and the header does not move on the way out or back", async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/dashboard");
    const was = await place(page);
    await header(page).getByRole("link", { name: "Pricing", exact: true }).click();
    await expect(page).toHaveURL(/\/pricing$/, ARRIVE);
    expect(await place(page)).toBe(was);
    // A public page has no account row.
    await expect(page.locator("[data-account-bar]")).toHaveCount(0);
    await page.goBack();
    await expect(page).toHaveURL(/\/dashboard$/, ARRIVE);
    await expect(tabs(page)).toBeVisible();
    expect(await place(page)).toBe(was);
  });

  test("they open light whatever the device prefers; dark is a choice, kept here and never taken to a public page", async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.emulateMedia({ colorScheme: "dark" });
    const dark = () => page.evaluate(() => document.documentElement.classList.contains("dark"));
    await page.goto("/dashboard");
    await expect(tabs(page)).toBeVisible();
    expect(await dark()).toBe(false);

    await page.getByRole("button", { name: "Theme" }).click();
    await page.getByRole("menuitemradio", { name: "Dark" }).click();
    await expect.poll(dark).toBe(true);
    // The dark page is the site's wine, not the black the old shell had.
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(28, 10, 20)");
    await page.reload();
    await expect(tabs(page)).toBeVisible();
    await expect.poll(dark).toBe(true);

    await header(page).getByRole("link", { name: "Gifts", exact: true }).click();
    await expect(page).toHaveURL(/\/templates$/, ARRIVE);
    await expect.poll(dark).toBe(false);
  });

  test("inside the iPhone app the site's header, the tabs and the footer stand down, and leave no gap", async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto("/dashboard");
    await expect(tabs(page)).toBeVisible();
    // The app marks <html> itself (lib/app/bridge.ts).
    await page.evaluate(() => {
      document.documentElement.dataset.app = "ios";
    });
    await expect(header(page)).toBeHidden();
    await expect(page.locator("[data-account-bar]")).toBeHidden();
    await expect(page.locator("[data-site-footer]")).toBeHidden();
    expect(await page.locator("main").evaluate((el) => parseFloat(getComputedStyle(el).paddingTop))).toBe(0);
  });
});
