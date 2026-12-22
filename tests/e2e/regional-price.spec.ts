import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

/**
 * The regional price (lib/pricing/regional.ts) on the pay sheet, in the browser: a buyer there sees it
 * as the price, a VPN user and everybody else the usual one. Vercel's country header is played by the
 * test, the device's clock by the browser. Checkout itself is answered here. The server has to run with
 * REGIONAL_PRICE_COUNTRIES naming both countries, and the test run with the same setting.
 */
const ON = (process.env.REGIONAL_PRICE_COUNTRIES ?? "").split(",");
test.skip(!["PH", "MX", "PE"].every((c) => ON.includes(c)), "the regional price isn't switched on for this run");

async function openSheet(page: Page, template = "bouquet") {
  await page.goto(`/create/${template}`);
  await expect(page.getByLabel("Their name")).toBeVisible({ timeout: 60_000 });
  await page.getByLabel("Their name").fill("Leo");
  await page.getByLabel("Your name").fill("Mia");
  await page.getByLabel("Message", { exact: true }).fill("For every Sunday morning.");
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  const panel = page.getByRole("dialog").getByTestId("pay-panel");
  await expect(panel).toBeVisible();
  return panel;
}
async function answerCheckout(page: Page, answer: { status: number; body: Record<string, unknown> }) {
  const asked: Record<string, unknown>[] = [];
  await page.route("**/api/stripe/checkout", async (route) => {
    asked.push(route.request().postDataJSON() as Record<string, unknown>);
    await route.fulfill({ status: answer.status, contentType: "application/json", body: JSON.stringify(answer.body) });
  });
  return asked;
}

const HERE = [
  { who: "Manila", country: "PH", zone: "Asia/Manila", price: "€4.99" },
  { who: "Mexico City", country: "MX", zone: "America/Mexico_City", price: "€6.99" },
];
for (const { who, country, zone, price } of HERE)
  test.describe(`a buyer in ${who}`, () => {
    test.use({ timezoneId: zone, extraHTTPHeaders: { "x-vercel-ip-country": country } });

    test("sees the price there, on its own, and checkout is asked for it without an amount", async ({ page }, info) => {
      const asked = await answerCheckout(page, { status: 400, body: { error: "checkout" } });
      const panel = await openSheet(page);
      await expect(panel.getByTestId("pay-single")).toHaveText(`Pay ${price} and send`);
      await expect(panel.getByTestId("price-was")).toHaveCount(0);
      await expect(panel.getByTestId("bump")).toHaveCount(0);
      await expect(panel).not.toContainText("€9.99");
      await panel.screenshot({ path: info.outputPath(`pay-${country}.png`) });
      await panel.getByTestId("pay-single").click();
      await expect.poll(() => asked.length).toBe(1);
      expect(asked[0]).toMatchObject({ product: "single", templateSlugs: ["bouquet"], currency: "eur", regionalPrice: true, timeZone: zone });
      expect(Object.keys(asked[0]).filter((k) => /amount|total/i.test(k))).toEqual([]);
    });

    test("is told, and shown the usual price, when checkout refuses it", async ({ page }) => {
      const asked = await answerCheckout(page, { status: 409, body: { error: "regional_price_unavailable" } });
      const panel = await openSheet(page);
      await expect(panel.getByTestId("pay-single")).toHaveText(`Pay ${price} and send`);
      await panel.getByTestId("pay-single").click();
      await expect(page.getByText("That price isn’t available any more, so the usual price shows again.")).toBeVisible();
      await expect(panel.getByTestId("pay-single")).toHaveText("Pay €9.99 and send");
      await panel.getByTestId("pay-single").click();
      await expect.poll(() => asked.length).toBe(2);
      expect(asked[1]).not.toHaveProperty("regionalPrice");
    });
  });

const ELSEWHERE = [
  { who: "a VPN user: connection in Manila, clock in New York", country: "PH", zone: "America/New_York", price: "€9.99", asks: 0 },
  { who: "a VPN user: connection in Mexico, clock in Riga", country: "MX", zone: "Europe/Riga", price: "€9.99", asks: 0 },
  { who: "a changed clock: connection in Germany, clock in Manila", country: "DE", zone: "Asia/Manila", price: "€9.99", asks: 1 },
  { who: "a buyer in Riga", country: "LV", zone: "Europe/Riga", price: "€9.99", asks: 0 },
];
for (const { who, country, zone, price, asks } of ELSEWHERE)
  test.describe(who, () => {
    test.use({ timezoneId: zone, extraHTTPHeaders: { "x-vercel-ip-country": country } });
    test("pays the usual price", async ({ page }) => {
      let questions = 0;
      page.on("request", (r) => {
        if (r.url().includes("/api/regional-price")) questions++;
      });
      const panel = await openSheet(page);
      await page.waitForLoadState("networkidle");
      await expect(panel.getByTestId("pay-single")).toHaveText(`Pay ${price} and send`);
      expect(Math.min(questions, 1)).toBe(asks);
    });
  });

/** The free Letter names its price in four more places than the pay sheet, and one of them pays. */
for (const { who, country, zone, extras, single } of [
  { who: "Manila", country: "PH", zone: "Asia/Manila", extras: "€4.99", single: "€4.99" },
  { who: "Lima", country: "PE", zone: "America/Lima", extras: "€5.49", single: "€6.99" },
  { who: "New York behind a VPN in Manila", country: "PH", zone: "America/New_York", extras: "€7.49", single: "€9.99" },
])
  test.describe(`the Letter in ${who}`, () => {
    test.use({ timezoneId: zone, extraHTTPHeaders: { "x-vercel-ip-country": country } });
    test("says one price everywhere and asks checkout for that one", async ({ page }, info) => {
      const asked = await answerCheckout(page, { status: 400, body: { error: "checkout" } });
      await page.goto("/create/the-letter?free=note&keep=on");
      await expect(page.getByLabel("Their name")).toBeVisible({ timeout: 60_000 });
      await expect(page.getByTestId("move-offer")).toContainText(single);
      await page.getByLabel("Their name").fill("Leo");
      await page.getByLabel("Your name").fill("Mia");
      await page.locator("#message").fill("Happy anniversary. I would pick you again.");
      const hint = page.getByTestId("photos-note-hint");
      test.skip(!(await hint.isVisible().catch(() => false)), "NEXT_PUBLIC_FREE_NOTE_TRYOUT is not on for this server");
      await expect(hint).not.toContainText(extras === "€7.49" ? "€4.99" : "€7.49");
      await page.locator('input[type="file"][accept*="image"]').first().setInputFiles([1, 2, 3].map((n) => path.join(process.cwd(), "public", "demo", "photos", `p${n}.webp`)));
      await expect(page.getByRole("button", { name: "Remove" })).toHaveCount(3, { timeout: 30_000 });
      await page.getByRole("button", { name: "Publish", exact: true }).click();
      const panel = page.getByTestId("pay-panel");
      await expect(panel.getByTestId("pay-single")).toHaveText(`Pay ${extras} and send`);
      if (extras !== "€7.49") await expect(page.getByRole("dialog")).not.toContainText("€7.49");
      await panel.screenshot({ path: info.outputPath(`letter-${country}.png`) });
      await panel.getByTestId("pay-single").click();
      await expect.poll(() => asked.length).toBe(1);
      if (extras === "€7.49") expect(asked[0]).not.toHaveProperty("regionalPrice");
      else expect(asked[0]).toMatchObject({ product: "extras", templateSlugs: ["the-letter"], regionalPrice: true, timeZone: zone });

      // The step that takes the photos out: its own way to pay in full.
      await page.getByTestId("free-note-send").click();
      await expect(page.getByRole("dialog")).toContainText(extras);
      if (extras !== "€7.49") await expect(page.getByRole("dialog")).not.toContainText("€7.49");
    });
  });

test.describe("the Letter in Manila, with more photos than a note holds", () => {
  test.use({ timezoneId: "Asia/Manila", extraHTTPHeaders: { "x-vercel-ip-country": "PH" } });
  test("the step's own pay button asks for the same price, and a refusal brings the usual one back", async ({ page }) => {
    const asked = await answerCheckout(page, { status: 409, body: { error: "regional_price_unavailable" } });
    await page.goto("/create/the-letter?free=note&keep=on");
    await expect(page.getByLabel("Their name")).toBeVisible({ timeout: 60_000 });
    await page.getByLabel("Their name").fill("Leo");
    await page.getByLabel("Your name").fill("Mia");
    await page.locator("#message").fill("Happy anniversary. I would pick you again.");
    test.skip(!(await page.getByTestId("photos-note-hint").isVisible().catch(() => false)), "NEXT_PUBLIC_FREE_NOTE_TRYOUT is not on for this server");
    await page.locator('input[type="file"][accept*="image"]').first().setInputFiles([1, 2, 3, 4, 5, 6, 7].map((n) => path.join(process.cwd(), "public", "demo", "photos", `p${n}.webp`)));
    await expect(page.getByRole("button", { name: "Remove" })).toHaveCount(7, { timeout: 30_000 });
    await page.getByRole("button", { name: "Publish", exact: true }).click();
    await page.getByTestId("free-note-send").click();
    const pay = page.getByTestId("keep-step").getByTestId("keep-pay");
    await expect(pay).toContainText("€4.99");
    await pay.click();
    await expect.poll(() => asked.length).toBe(1);
    expect(asked[0]).toMatchObject({ product: "extras", regionalPrice: true, timeZone: "Asia/Manila" });
    await expect(pay).toContainText("€7.49");
    await expect(page.getByTestId("pay-panel").getByTestId("pay-single")).toHaveText("Pay €7.49 and send");
  });
});
