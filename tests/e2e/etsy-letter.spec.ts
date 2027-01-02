import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

/**
 * The Letter for someone who bought it on Etsy (components/pricing/offers.ts, etsyBoxOnFreeGift): a
 * plain one is free on the site, and its buyer is asked for the order number all the same, never just
 * to sign in. The claim is answered here: nothing reaches Etsy. Needs a server with accounts and
 * payments set up (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and STRIPE_SECRET_KEY, any values).
 */

async function open(page: Page, address: string, options: { photo?: boolean; message?: string } = {}) {
  await page.goto(address);
  await expect(page.getByLabel("Their name")).toBeVisible({ timeout: 30_000 });
  await page.getByLabel("Their name").fill("Maya");
  await page.getByLabel("Your name").fill("Leo");
  await page.locator("#message").fill(options.message ?? "I would pick you again in every version of this.");
  if (options.photo) {
    await page.locator('input[type="file"][accept*="image"]').first().setInputFiles(path.join(process.cwd(), "public", "demo", "photos", "p1.webp"));
    await expect(page.getByRole("button", { name: "Remove" })).toHaveCount(1, { timeout: 30_000 });
  }
  return send(page);
}

async function send(page: Page) {
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  const sheet = page.getByRole("dialog");
  await expect(sheet).toBeVisible();
  test.skip((await sheet.getByText("Publishing needs Supabase").count()) > 0, "this server has no accounts");
  return sheet;
}

/** The pay panel needs Stripe; without it nobody is asked for an order number, and there is nothing to test. */
async function needPayments(page: Page) {
  const sheet = await open(page, "/create/bouquet");
  await expect(sheet.getByTestId("pay-panel").or(sheet.getByTestId("publish-sign-in"))).toBeVisible();
  test.skip((await sheet.getByTestId("pay-panel").count()) === 0, "this server takes no payments");
}

test.beforeEach(async ({ page }) => needPayments(page));

test("a plain Letter asks an Etsy buyer for the order number, and sends it with their email", async ({ page }) => {
  const asked: Record<string, unknown>[] = [];
  await page.route("**/api/etsy/claim", async (route) => {
    asked.push(route.request().postDataJSON() as Record<string, unknown>);
    await route.fulfill({ status: 404, json: { error: "order_not_found" } });
  });
  const sheet = await open(page, "/create/the-letter?etsy=1");
  await expect(sheet.getByTestId("etsy-claim")).toHaveCount(1);
  await expect(sheet.getByTestId("publish-sign-in")).toHaveCount(0);
  await expect(sheet.getByTestId("pay-panel")).toHaveCount(0);
  await expect(sheet.getByTestId("free-note-send")).toHaveCount(0);
  // Where the free Letter isn't the short note, it needs a photo before anything can be sent (lib/gift/free-tier.ts).
  if (await sheet.getByTestId("etsy-submit").isDisabled()) {
    await page.keyboard.press("Escape");
    await page.locator('input[type="file"][accept*="image"]').first().setInputFiles(path.join(process.cwd(), "public", "demo", "photos", "p1.webp"));
    await expect(page.getByRole("button", { name: "Remove" })).toHaveCount(1, { timeout: 30_000 });
    await send(page);
  }
  await sheet.getByTestId("etsy-order").fill("4213425511");
  await sheet.getByTestId("etsy-email").fill("maya@example.com");
  await sheet.getByTestId("etsy-submit").click();
  await expect(sheet.getByTestId("etsy-problem")).toContainText("We can’t find that order");
  expect(asked).toHaveLength(1);
  expect(asked[0]).toMatchObject({ order: "4213425511", slug: "the-letter", email: "maya@example.com" });
});

test("with a photo in it there is one box, and no offer to take the photo out or pay for it", async ({ page }) => {
  const sheet = await open(page, "/create/the-letter?etsy=1", { photo: true });
  await expect(sheet.getByTestId("etsy-claim")).toHaveCount(1);
  await expect(sheet.getByTestId("free-note-send")).toHaveCount(0);
  await expect(sheet).not.toContainText("€");
});

test("“Not from Etsy?” gives the free way back, and it stays after closing the screen and loading the page again", async ({ page }) => {
  const sheet = await open(page, "/create/the-letter?etsy=1");
  await expect(sheet.getByTestId("etsy-leave")).toHaveText("Not from Etsy? Send the free version");
  await sheet.getByTestId("etsy-leave").click();
  await expect(sheet.getByTestId("publish-sign-in")).toBeVisible();
  await expect(sheet.getByTestId("etsy-claim")).toHaveCount(0);
  expect(new URL(page.url()).searchParams.has("etsy")).toBe(false);
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect((await send(page)).getByTestId("publish-sign-in")).toBeVisible();
  await page.reload();
  await expect((await send(page)).getByTestId("publish-sign-in")).toBeVisible();
  // The order's link again: the box is back.
  await expect((await open(page, "/create/the-letter?etsy=1")).getByTestId("etsy-claim")).toBeVisible();
});

test("on a paid gift, leaving the box shows the prices, and they stay", async ({ page }) => {
  const sheet = await open(page, "/create/bouquet?etsy=1");
  await expect(sheet.getByTestId("etsy-leave")).toHaveText("Not from Etsy? See the prices");
  await sheet.getByTestId("etsy-leave").click();
  await expect(sheet.getByTestId("pay-panel")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect((await send(page)).getByTestId("pay-panel")).toBeVisible();
});

test("nobody else sees the box: a plain Letter asks to sign in, as before", async ({ page }) => {
  const sheet = await open(page, "/create/the-letter");
  await expect(sheet.getByTestId("publish-sign-in")).toBeVisible();
  await expect(sheet.getByTestId("etsy-claim")).toHaveCount(0);
});

test("in Spanish", async ({ page }) => {
  await page.goto("/es/create/the-letter?etsy=1");
  await expect(page.locator("#message")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Publicar", exact: true }).click();
  const box = page.getByRole("dialog").getByTestId("etsy-claim");
  await expect(box).toContainText("Etsy");
  await expect(box.getByTestId("etsy-leave")).toHaveText("¿No vienes de Etsy? Enviar la versión gratis");
  // Nothing written yet: the checklist first, so no order is spent on a gift that can't go out.
  await expect(box.getByTestId("etsy-submit")).toBeDisabled();
});
