import { expect, test, type Page } from "@playwright/test";

/**
 * The pay sheet's Apple Pay / Google Pay box: shown only where Stripe says its button will follow.
 * Stripe.js is a stand-in here that answers as Stripe's Express Checkout Element does; nothing
 * reaches Stripe. Needs a publishable key on the server and in this process (any pk_test_… will do);
 * without one the box is never offered, so these skip.
 */
test.skip(!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, "no publishable key: the one-tap box is never offered");

/** What the stand-in Stripe says is here: a wallet, none, none at first and then a wallet; or it doesn't load. */
type Answer = "wallet" | "none" | "late" | "blocked";

const stripeJs = (answer: Answer) => `
  window.Stripe = function () {
    return {
      _registerWrapper() {}, registerAppInfo() {},
      elements(options) {
        window.__asked = options;
        const on = {};
        return { create(type, options) {
          window.__methods = options.paymentMethods;
          return {
            on(name, fn) { on[name] = fn; },
            mount(host) {
              host.dataset.probe = "1";
              const say = (paymentMethods) => on.availablepaymentmethodschange({ elementType: "expressCheckout", paymentMethods });
              const wallet = { applePay: false, googlePay: true, link: false, paypal: false, amazonPay: false, klarna: false };
              setTimeout(() => say(${answer === "wallet" ? "wallet" : "undefined"}), 50);
              ${answer === "late" ? "setTimeout(() => say(wallet), 400);" : ""}
              setTimeout(() => { window.__answered = true; }, 60);
            },
            destroy() { window.__destroyed = true; },
          };
        } };
      },
    };
  };
  window.Stripe.version = "test";`;

async function openPaySheet(page: Page, answer: Answer) {
  const sessions: Record<string, unknown>[] = [];
  let loads = 0;
  await page.route("**/js.stripe.com/**", async (route) => {
    loads += 1;
    if (answer === "blocked") await route.abort();
    else await route.fulfill({ contentType: "text/javascript", body: stripeJs(answer) });
  });
  // Held open: the button itself is Stripe's, and these tests end where it would be drawn.
  await page.route("**/api/stripe/checkout", (route) => {
    sessions.push(route.request().postDataJSON() as Record<string, unknown>);
  });
  await page.goto("/create/bouquet?onetap=1");
  return { sessions, loads: () => loads };
}

async function publish(page: Page) {
  await expect(page.getByLabel("Their name")).toBeVisible({ timeout: 30_000 });
  await page.getByLabel("Their name").fill("Leo");
  await page.getByLabel("Your name").fill("Mia");
  await page.getByLabel("Message", { exact: true }).fill("For every Sunday morning.");
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  const panel = page.getByRole("dialog").getByTestId("pay-panel");
  await expect(panel.getByTestId("pay-single")).toBeVisible();
  return panel;
}

const read = (page: Page, name: string) => page.evaluate((key) => (window as unknown as Record<string, unknown>)[key], name);

test.describe("the one-tap box on an Android phone", () => {
  test.skip(({ userAgent }) => !/Android/.test(userAgent ?? ""), "only an Android phone is asked about Google Pay");

  test("comes once Stripe says there is a wallet, and asks for a session only when ticked", async ({ page }) => {
    const { sessions, loads } = await openPaySheet(page, "wallet");
    await expect(page.getByLabel("Their name")).toBeVisible({ timeout: 30_000 });
    expect(loads()).toBe(0); // nothing of Stripe's before the pay sheet
    const panel = await publish(page);
    await expect(panel.getByTestId("one-tap")).toContainText("or pay with Google Pay");
    expect(await read(page, "__asked")).toEqual({ mode: "payment", amount: 999, currency: "eur" });
    expect(await read(page, "__methods")).toMatchObject({ applePay: "auto", googlePay: "auto", link: "never" });
    expect(await read(page, "__destroyed")).toBe(true);
    await expect(page.locator("[data-probe]")).toHaveCount(0);
    expect(sessions).toEqual([]);
    await panel.getByTestId("one-tap-consent").check();
    await expect.poll(() => sessions.length).toBe(1);
    expect(sessions[0]).toMatchObject({ product: "single", oneTap: true, waiver: true });
  });

  test("comes when Stripe finds the wallet after first saying there is none", async ({ page }) => {
    await openPaySheet(page, "late");
    const panel = await publish(page);
    await expect(panel.getByTestId("one-tap")).toBeVisible();
  });

  test("never comes where there is no wallet", async ({ page }) => {
    const { sessions } = await openPaySheet(page, "none");
    const panel = await publish(page);
    await expect.poll(() => read(page, "__answered")).toBe(true);
    await expect(panel.getByTestId("one-tap")).toHaveCount(0);
    await expect(panel.getByTestId("pay-single")).toBeEnabled();
    expect(sessions).toEqual([]);
  });

  test("never comes when Stripe.js can't load", async ({ page }) => {
    const { loads } = await openPaySheet(page, "blocked");
    const panel = await publish(page);
    await expect.poll(loads).toBeGreaterThan(0);
    await expect(panel.getByTestId("one-tap")).toHaveCount(0);
    await expect(panel.getByTestId("pay-single")).toBeEnabled();
  });
});

test("a browser with no wallet never loads Stripe", async ({ page, userAgent }) => {
  test.skip(/Android/.test(userAgent ?? ""), "a desktop browser");
  const { loads } = await openPaySheet(page, "wallet");
  const panel = await publish(page);
  await expect(panel.getByTestId("one-tap")).toHaveCount(0);
  expect(loads()).toBe(0);
});
