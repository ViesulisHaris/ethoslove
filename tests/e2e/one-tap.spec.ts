import { expect, test, type Page } from "@playwright/test";

/**
 * The pay sheet's Apple Pay / Google Pay box: shown only where Stripe says its button will follow.
 * Stripe.js is a stand-in here that answers as Stripe's Express Checkout Element does; nothing
 * reaches Stripe. Needs a publishable key on the server and in this process (any pk_test_… will do);
 * without one the box is never offered, so these skip.
 */
test.skip(!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, "no publishable key: the one-tap box is never offered");

/** How the stand-in Stripe behaves. Everything left out is the good case. */
type Stand = {
  /** Whether there is a wallet, asked off screen when the sheet opens: none at first and then one is "late". */
  wallet?: "yes" | "none" | "late" | "loaderror" | "blocked";
  /** What the real button, on the ticked box's session, answers. */
  button?: "yes" | "none" | "silent" | "slow" | "loaderror" | "badsession";
  /** What each tap on the wallet comes to, the last one for good. */
  taps?: ("paid" | "declined" | "throws" | "cancelled" | "hangs")[];
};

const stripeJs = `
  window.Stripe = function () {
    const stand = window.__stand;
    const log = (window.__log = { asked: [], confirms: 0, paymentFailed: 0, live: 0 });
    const some = { applePay: false, googlePay: true, link: false, paypal: false, amazonPay: false, klarna: false };
    const element = (answer, drawn) => {
      const on = {};
      let node = null;
      let destroyed = false;
      const say = (paymentMethods) => on.availablepaymentmethodschange && on.availablepaymentmethodschange({ elementType: "expressCheckout", paymentMethods });
      return {
        on(name, fn) { on[name] = fn; return this; },
        off(name) { delete on[name]; return this; },
        update() {},
        mount(host) {
          log.live += 1;
          host.dataset[drawn ? "drawn" : "probe"] = "1";
          const draw = () => {
            if (!drawn) return;
            node = document.createElement("button");
            node.textContent = "Wallet";
            node.dataset.testid = "wallet-button";
            node.style.cssText = "width:100%;height:48px;background:#000;color:#fff";
            node.onclick = () => {
              const taps = stand.taps || ["paid"];
              const outcome = taps[Math.min(log.confirms, taps.length - 1)];
              if (outcome === "cancelled") return on.cancel({ elementType: "expressCheckout" });
              on.confirm({ outcome, paymentFailed() { log.paymentFailed += 1; } });
            };
            host.append(node);
          };
          const yes = () => { draw(); say(some); };
          setTimeout(() => {
            window.__answered = true;
            if (answer === "silent") return;
            if (answer === "slow") return setTimeout(yes, 15000);
            if (answer === "loaderror") return on.loaderror && on.loaderror({ elementType: "expressCheckout", error: { type: "api_error" } });
            if (answer === "none") return say(undefined);
            if (answer === "late") { say(undefined); return setTimeout(yes, 400); }
            yes();
          }, 50);
        },
        // As Stripe's own does: a second time throws, which would take the whole sheet down.
        destroy() {
          if (destroyed) throw new Error("This Element has already been destroyed. Please create a new one.");
          destroyed = true;
          log.live -= 1;
          if (node) node.remove();
        },
      };
    };
    return {
      _registerWrapper() {}, registerAppInfo() {}, createToken() {}, createPaymentMethod() {}, confirmCardPayment() {},
      elements(options) {
        return { create(type, more) { log.asked.push({ ...options, methods: more.paymentMethods }); return element(stand.wallet || "yes", false); } };
      },
      initCheckoutElementsSdk() {
        return {
          on() {}, changeAppearance() {}, loadFonts() {},
          loadActions: async () => stand.button === "badsession" ? { type: "error", error: { message: "no" } } : {
            type: "success",
            actions: {
              getSession: () => ({}),
              async confirm({ expressCheckoutConfirmEvent: event }) {
                log.confirms += 1;
                await new Promise((r) => setTimeout(r, 500));
                if (event.outcome === "hangs") return new Promise(() => {});
                if (event.outcome === "throws") throw new Error("connection lost");
                return event.outcome === "paid" ? { type: "success", session: {} } : { type: "error", error: { message: "declined", code: "paymentFailed" } };
              },
            },
          },
          createExpressCheckoutElement: () => element(stand.button || "yes", true),
        };
      },
    };
  };
  window.Stripe.version = "test";`;

type Session = { status: number; json: Record<string, unknown> } | "dropped" | "held";
const MADE: Session = { status: 200, json: { clientSecret: "cs_test_onetap_secret_x" } };

type Options = { stand?: Stand; sessions?: Session[]; path?: string; apple?: boolean };

/** Opens the editor; `sessions` are the server's answers in turn, the last one for good (a held one by default). */
async function openPaySheet(page: Page, { stand = {}, sessions = [MADE], path = "/create/bouquet?onetap=1", apple = false }: Options = {}) {
  const asked: Record<string, unknown>[] = [];
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  let loads = 0;
  await page.addInitScript((s) => Object.assign(window, { __stand: s }), stand);
  if (apple) await page.addInitScript(() => Object.defineProperty(window, "ApplePaySession", { value: { canMakePayments: () => true }, configurable: true }));
  await page.route("**/js.stripe.com/**", async (route) => {
    loads += 1;
    if (stand.wallet === "blocked") await route.abort();
    else await route.fulfill({ contentType: "text/javascript", body: stripeJs });
  });
  await page.route("**/api/stripe/checkout", async (route) => {
    const body = route.request().postDataJSON() as Record<string, unknown>;
    asked.push(body);
    const answer = sessions[Math.min(asked.length, sessions.length) - 1];
    if (answer === "held") return;
    if (answer === "dropped") return route.abort();
    await route.fulfill({ status: answer.status, json: answer.json });
  });
  await page.goto(path);
  return { asked, errors, loads: () => loads };
}

type Log = { asked: Record<string, unknown>[]; confirms: number; paymentFailed: number; live: number };
const log = (page: Page) => page.evaluate(() => (window as unknown as { __log: Log }).__log);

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

const DECLINED = "That payment didn’t go through. Try again, or use the pay button above.";
const NONE = "It isn’t set up in this browser. Use the button above.";

/** The sheet with the box ticked and the wallet's button drawn. */
async function ticked(page: Page, options: Options = {}) {
  const opened = await openPaySheet(page, options);
  const panel = await publish(page);
  await panel.getByTestId("one-tap-consent").check();
  return { ...opened, panel, wallet: panel.getByTestId("wallet-button"), pay: panel.getByTestId("pay-single"), box: panel.getByTestId("one-tap-consent") };
}

/** An Android phone has Google Pay by its name; any other browser here is given Safari's Apple Pay. */
const hasWallet = (userAgent: string | undefined) => ({ apple: !/Android/.test(userAgent ?? "") });

test.describe("whether the box is there", () => {
  test("comes once Stripe says there is a wallet, and asks for a session only when ticked", async ({ page, userAgent }) => {
    const { asked, loads } = await openPaySheet(page, { ...hasWallet(userAgent), sessions: ["held"] });
    await expect(page.getByLabel("Their name")).toBeVisible({ timeout: 30_000 });
    expect(loads()).toBe(0); // nothing of Stripe's before the pay sheet
    const panel = await publish(page);
    await expect(panel.getByTestId("one-tap")).toContainText(hasWallet(userAgent).apple ? "or pay with Apple Pay" : "or pay with Google Pay");
    expect((await log(page)).asked).toEqual([{ mode: "payment", amount: 999, currency: "eur", methods: expect.objectContaining({ applePay: "auto", googlePay: "auto", link: "never" }) }]);
    await expect(page.locator("[data-probe]")).toHaveCount(0);
    expect((await log(page)).live).toBe(0);
    expect(asked).toEqual([]);
    await panel.getByTestId("one-tap-consent").check();
    await expect.poll(() => asked.length).toBe(1);
    expect(asked[0]).toMatchObject({ product: "single", oneTap: true, waiver: true });
    await expect(panel.getByTestId("one-tap").getByRole("status")).toBeVisible();
  });

  test("comes when Stripe finds the wallet after first saying there is none", async ({ page, userAgent }) => {
    await openPaySheet(page, { ...hasWallet(userAgent), stand: { wallet: "late" } });
    await expect((await publish(page)).getByTestId("one-tap")).toBeVisible();
  });

  for (const wallet of ["none", "loaderror", "blocked"] as const)
    test(`never comes when Stripe's answer is "${wallet}", and the pay button still works`, async ({ page, userAgent }) => {
      const { asked, errors, loads } = await openPaySheet(page, { ...hasWallet(userAgent), stand: { wallet }, sessions: ["held"] });
      const panel = await publish(page);
      if (wallet === "blocked") await expect.poll(loads).toBeGreaterThan(0);
      else await expect.poll(() => page.evaluate(() => (window as unknown as { __answered?: boolean }).__answered)).toBe(true);
      await page.waitForTimeout(500);
      await expect(panel.getByTestId("one-tap")).toHaveCount(0);
      await panel.getByTestId("pay-single").click();
      await expect.poll(() => asked.length).toBe(1);
      expect(asked[0]).not.toHaveProperty("oneTap");
      expect(errors).toEqual([]);
    });

  test("leaves nothing behind when the sheet is closed before Stripe answers", async ({ page, userAgent }) => {
    const { errors } = await openPaySheet(page, { ...hasWallet(userAgent), stand: { wallet: "silent" as never } });
    await publish(page);
    await expect(page.locator("[data-probe]")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-probe]")).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test("a browser with no wallet never loads Stripe", async ({ page, userAgent }) => {
    test.skip(/Android/.test(userAgent ?? ""), "a desktop browser");
    const { loads } = await openPaySheet(page);
    await expect((await publish(page)).getByTestId("one-tap")).toHaveCount(0);
    expect(loads()).toBe(0);
  });
});

test.describe("paying with the wallet", () => {
  test("a payment goes through once, with every other way to pay held meanwhile", async ({ page, userAgent }) => {
    const { wallet, pay, box, asked, errors } = await ticked(page, { ...hasWallet(userAgent), stand: { taps: ["hangs"] } });
    await wallet.click();
    await expect(pay).toBeDisabled();
    await expect(box).toBeDisabled();
    await expect(page.getByTestId("plan-everything")).toBeDisabled();
    await expect(wallet).toBeVisible();
    await page.waitForTimeout(700);
    expect((await log(page)).confirms).toBe(1);
    expect(asked.length).toBe(1);
    expect(errors).toEqual([]);
  });

  for (const outcome of ["declined", "throws"] as const)
    test(`a payment that ${outcome} says so and can be tried again, or paid by card`, async ({ page, userAgent }) => {
      const { wallet, pay, asked, errors } = await ticked(page, { ...hasWallet(userAgent), stand: { taps: [outcome, outcome, "hangs"] }, sessions: [MADE, "held"] });
      await wallet.click();
      await expect(page.getByText(DECLINED)).toBeVisible();
      await expect(pay).toBeEnabled();
      await wallet.click();
      await expect.poll(async () => (await log(page)).confirms).toBe(2);
      await expect(pay).toBeEnabled();
      expect(asked.length).toBe(1); // the same session, not a new one each try
      await pay.click();
      await expect.poll(() => asked.length).toBe(2);
      expect(asked[1]).not.toHaveProperty("oneTap");
      await expect(wallet).toHaveCount(0); // on the way to the card page, the wallet can't be paid too
      expect(errors).toEqual([]);
    });

  test("a wallet sheet closed without paying changes nothing", async ({ page, userAgent }) => {
    const { wallet, pay, box } = await ticked(page, { ...hasWallet(userAgent), stand: { taps: ["cancelled"] } });
    await wallet.click();
    await wallet.click();
    await expect(pay).toBeEnabled();
    await expect(box).toBeChecked();
    await expect(wallet).toBeVisible();
    await expect(page.getByText(DECLINED)).toHaveCount(0);
  });
});

test.describe("when the button doesn't come", () => {
  for (const button of ["none", "loaderror", "badsession"] as const)
    test(`says to use the button above when Stripe answers "${button}"`, async ({ page, userAgent }) => {
      const { panel, pay } = await ticked(page, { ...hasWallet(userAgent), stand: { button } });
      await expect(panel.getByText(NONE)).toBeVisible();
      await expect(panel.getByTestId("one-tap").getByRole("status")).toHaveCount(0);
      await expect(pay).toBeEnabled();
    });

  test("says so when Stripe never answers, instead of waiting for ever", async ({ page, userAgent }) => {
    const { panel, pay } = await ticked(page, { ...hasWallet(userAgent), stand: { button: "silent" } });
    await expect(panel.getByTestId("one-tap").getByRole("status")).toBeVisible();
    await expect(panel.getByText(NONE)).toBeVisible({ timeout: 15_000 });
    await expect(panel.getByTestId("one-tap").getByRole("status")).toHaveCount(0);
    await expect(pay).toBeEnabled();
  });

  test("still shows a button that comes after that", async ({ page, userAgent }) => {
    const { panel, wallet } = await ticked(page, { ...hasWallet(userAgent), stand: { button: "slow" } });
    await expect(panel.getByText(NONE)).toBeVisible({ timeout: 15_000 });
    await expect(wallet).toBeVisible({ timeout: 10_000 });
    await expect(panel.getByText(NONE)).toHaveCount(0);
  });

  const refusals: [string, Session, string][] = [
    ["too many tries", { status: 429, json: { error: "rate_limited" } }, "Too many tries. Wait a minute and try again."],
    ["a server error", { status: 502, json: { error: "checkout_failed" } }, "Couldn’t open checkout. Please try again."],
    ["a page that isn't JSON", { status: 500, json: {} }, "Couldn’t open checkout. Please try again."],
    ["a dropped connection", "dropped", "No connection. Check it and try again."],
  ];
  for (const [name, answer, words] of refusals)
    test(`${name}: says why, and ticking again tries again`, async ({ page, userAgent }) => {
      const { box, wallet, asked, pay } = await ticked(page, { ...hasWallet(userAgent), sessions: [answer, MADE] });
      await expect(page.getByText(words)).toBeVisible();
      await expect(pay).toBeEnabled();
      await page.waitForTimeout(500);
      expect(asked.length).toBe(1); // it doesn't ask over and over by itself
      await box.uncheck();
      await box.check();
      await expect(wallet).toBeVisible();
      expect(asked.length).toBe(2);
    });
});

test.describe("changing things around it", () => {
  test("another plan is another session, and only the last one's button is there", async ({ page, userAgent }) => {
    const { panel, wallet, asked } = await ticked(page, hasWallet(userAgent));
    await expect(wallet).toHaveCount(1);
    await panel.getByTestId("plan-everything").click();
    await expect.poll(() => asked.length).toBe(2);
    expect(asked[1]).toMatchObject({ product: "everything", oneTap: true });
    await expect(wallet).toHaveCount(1);
    await expect.poll(async () => (await log(page)).live).toBe(1);
  });

  test("the add-on ticked and unticked quickly ends on what the sheet shows", async ({ page, userAgent }) => {
    const { panel, wallet, asked, errors } = await ticked(page, hasWallet(userAgent));
    const bump = panel.getByTestId("bump").getByRole("checkbox");
    for (let i = 0; i < 5; i += 1) await bump.click();
    await expect(panel.getByTestId("pay-single")).toHaveText("Pay €24.99 and send");
    await expect(wallet).toHaveCount(1);
    await expect.poll(() => asked.at(-1)).toMatchObject({ addEverything: true, oneTap: true });
    await expect.poll(async () => (await log(page)).live).toBe(1);
    expect(errors).toEqual([]);
  });

  test("unticking takes the button away, and ticking brings it back without a second session", async ({ page, userAgent }) => {
    const { box, wallet, asked } = await ticked(page, hasWallet(userAgent));
    await expect(wallet).toBeVisible();
    await box.uncheck();
    await expect(wallet).toHaveCount(0);
    await box.check();
    await expect(wallet).toBeVisible();
    expect(asked.length).toBe(1);
  });

  test("coming back from Stripe's page to a kept page, the pay button works again", async ({ page, userAgent }) => {
    await page.route("https://checkout.stripe.com/**", (route) => route.abort());
    const { pay, asked } = await ticked(page, { ...hasWallet(userAgent), sessions: [MADE, "held"] });
    await pay.click();
    await expect.poll(() => asked.length).toBe(2);
    await expect(pay).toBeDisabled();
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
    await expect(pay).toBeEnabled();
    await pay.click();
    await expect.poll(() => asked.length).toBe(3);
  });

  test("fits a 320 px phone, in English and Spanish", async ({ page, userAgent }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const prefix of ["", "/es"]) {
      await openPaySheet(page, { ...hasWallet(userAgent), path: `${prefix}/create/bouquet?onetap=1` });
      const [to, from, words, send] = prefix ? ["Su nombre", "Tu nombre", "Mensaje", "Publicar"] : ["Their name", "Your name", "Message", "Publish"];
      await expect(page.getByLabel(to)).toBeVisible({ timeout: 30_000 });
      await page.getByLabel(to).fill("Leo");
      await page.getByLabel(from).fill("Mia");
      await page.getByLabel(words, { exact: true }).fill("For every Sunday morning.");
      await page.getByRole("button", { name: send, exact: true }).click();
      const box = page.getByTestId("one-tap");
      await box.getByTestId("one-tap-consent").check();
      await expect(box.getByTestId("wallet-button")).toBeVisible();
      await expect(box).toContainText(prefix ? /o paga con/ : /or pay with/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await page.unrouteAll({ behavior: "ignoreErrors" });
    }
  });
});

/** Needs a server with the regional price on for the Philippines, and the same setting in this run (regional-price.spec.ts). */
test.describe("a lower price that ends while the sheet is open", () => {
  test.skip(!(process.env.REGIONAL_PRICE_COUNTRIES ?? "").split(",").includes("PH"), "the regional price isn't switched on for this run");
  test.use({ timezoneId: "Asia/Manila", extraHTTPHeaders: { "x-vercel-ip-country": "PH" } });

  test("is said, and the wallet's next session is at the usual price", async ({ page, userAgent }) => {
    const { pay, wallet, asked } = await ticked(page, { ...hasWallet(userAgent), sessions: [{ status: 409, json: { error: "regional_price_unavailable" } }, MADE] });
    await expect(page.getByText("That price isn’t available any more, so the usual price shows again.")).toBeVisible();
    await expect(pay).toHaveText("Pay €9.99 and send");
    await expect(wallet).toBeVisible();
    expect(asked[0]).toMatchObject({ regionalPrice: true });
    expect(asked[1]).not.toHaveProperty("regionalPrice");
    expect(asked.length).toBe(2);
  });
});
