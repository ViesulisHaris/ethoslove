import { expect, test, type Page } from "@playwright/test";
import { needPreviews } from "./server-state";

/**
 * Reasons for a buyer to come back: "every template for the difference" on the success page, and
 * the share screen's reminder card (their birthday, your anniversary, Valentine’s Day, someone else,
 * every month). Both are drawn from the development-only previews (a real success page needs a
 * finished Stripe checkout, a real share screen a published gift, and the dev server's database is
 * production), so on a production build these skip. Every button talks to the real route, which each
 * test answers itself, and looks at what was asked for: never an amount, a product or a user.
 * Prices are the euro catalogue (NEXT_PUBLIC_PRICE_CURRENCIES unset).
 */

/** Answers the POSTs to `url` and records what each asked; a GET (the card reading what's saved) goes on to the server. */
async function answer(page: Page, url: string, reply: { status: number; body: Record<string, unknown> }, delayMs = 0) {
  const asked: Record<string, unknown>[] = [];
  await page.route(url, async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    asked.push(route.request().postDataJSON() as Record<string, unknown>);
    if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
    await route.fulfill({ status: reply.status, contentType: "application/json", body: JSON.stringify(reply.body) });
  });
  return asked;
}

test.describe("every template for the difference, on the success page", () => {
  test.beforeEach(async ({ request }) => needPreviews(request));

  test("says what was paid counts, in one offer with one button, under the way back to the gift", async ({ page }) => {
    await page.goto("/checkout/success/preview?state=single");
    const card = page.getByTestId("upgrade-after");
    await expect(card).toContainText("That’s one occasion sorted.");
    await expect(card).toContainText("And their birthday, your anniversary, ");
    await expect(card).toContainText("every template, forever, for €15.00 more.");
    await expect(card.getByTestId("upgrade-after-credit")).toHaveText("You’ve already paid €9.99 of the €24.99.");
    await expect(card.getByRole("button")).toHaveCount(1);
    await expect(card.getByTestId("upgrade-after-buy")).toHaveText("Add every template for €15.00 more");
    // Credit, never a discount, and no deadline: none is set.
    await expect(card).not.toContainText(/discount|save|% off|until|expires|hurry|today only|last chance/i);
    const back = page.getByRole("link", { name: "Back to your gift" });
    await expect(back).toBeVisible();
    expect((await back.boundingBox())!.y).toBeLessThan((await card.boundingBox())!.y);
  });

  test("names the occasion only when the template leaves no doubt", async ({ page }) => {
    await page.goto("/checkout/success/preview?state=birthday");
    const card = page.getByTestId("upgrade-after");
    await expect(card).toContainText("Their birthday’s sorted.");
    await expect(card).not.toContainText("And their birthday");
    await expect(card).toContainText("And your anniversary, ");
  });

  test("after a pick three or make it special, what each of them paid", async ({ page }) => {
    await page.goto("/checkout/success/preview?state=pick3");
    await expect(page.getByTestId("upgrade-after-buy")).toHaveText("Add every template for €7.01 more");
    await expect(page.getByTestId("upgrade-after-credit")).toHaveText("You’ve already paid €17.98 of the €24.99.");
    await page.goto("/checkout/success/preview?state=extras");
    await expect(page.getByTestId("upgrade-after-buy")).toHaveText("Add every template for €17.50 more");
    await expect(page.getByTestId("upgrade-after-credit")).toHaveText("You’ve already paid €7.49 of the €24.99.");
  });

  test("counts earlier purchases too, and says when a real deadline is set", async ({ page }) => {
    await page.goto("/checkout/success/preview?state=earlier");
    await expect(page.getByTestId("upgrade-after-credit")).toHaveText("What you’ve paid so far counts towards the €24.99.");
    await expect(page.getByTestId("upgrade-after-buy")).toHaveText("Add every template for €4.99 more");
    await page.goto("/checkout/success/preview?state=until");
    await expect(page.getByTestId("upgrade-after-credit")).toContainText("You’ve already paid €9.99 of the €24.99, and that counts until ");
  });

  test("in Spanish", async ({ page }) => {
    await page.goto("/es/checkout/success/preview?state=single");
    const card = page.getByTestId("upgrade-after");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(card).toContainText("Ya tienes un regalo listo.");
    await expect(card).toContainText("Para su cumpleaños, vuestro aniversario, ");
    await expect(card).toContainText("por 15,00 € más.");
    await expect(card.getByTestId("upgrade-after-credit")).toHaveText("Ya has pagado 9,99 € de los 24,99 €.");
    await expect(card.getByTestId("upgrade-after-buy")).toHaveText("Añadir todas por 15,00 € más");
    await expect(page.getByRole("link", { name: "Volver a tu regalo" })).toBeVisible();
  });

  test("buys with the checkout it follows and nothing else, and goes where the server says", async ({ page }) => {
    const asked = await answer(page, "**/api/money/upgrade/after-checkout", { status: 200, body: { url: "/pricing?from=upgrade-test" } });
    await page.goto("/checkout/success/preview?state=single");
    await page.getByTestId("upgrade-after-buy").click();
    await page.waitForURL(/\/pricing\?from=upgrade-test/);
    expect(asked).toEqual([{ sessionId: "cs_test_previewpreviewpreview", returnTo: "/create/bouquet?resume=publish", locale: "en" }]);
  });

  test("a guest who paid for a gift goes back to it by themselves, signed in on the way", async ({ page }) => {
    // Waiting for a tap under the offer left 41 of 523 guests' gifts unsent for 15 minutes or more
    // (three weeks to 13 Nov 2026): the gift is only on their device until the editor opens again.
    const asked = await answer(page, "**/api/checkout/continue", { status: 200, body: { url: "/pricing?from=auto-continue" } });
    await page.goto("/checkout/success/preview?state=single&guest=1&auto=400");
    await expect(page.getByTestId("back-to-gift-auto")).toHaveText("Taking you back to your gift…");
    await page.waitForURL(/\/pricing\?from=auto-continue/);
    expect(asked).toEqual([{ sessionId: "cs_test_previewpreviewpreview", returnTo: "/create/bouquet?resume=publish", locale: "en" }]);
  });

  test("tapping the offer before then stays with the offer", async ({ page }) => {
    const back = await answer(page, "**/api/checkout/continue", { status: 200, body: { url: "/pricing?from=went-back" } });
    const bought = await answer(page, "**/api/money/upgrade/after-checkout", { status: 200, body: { url: "/pricing?from=upgrade-first" } }, 2500);
    await page.goto("/checkout/success/preview?state=single&guest=1&auto=1500");
    await page.getByTestId("upgrade-after-buy").click();
    await page.waitForURL(/\/pricing\?from=upgrade-first/);
    expect(bought).toHaveLength(1);
    expect(back).toEqual([]);
  });

  test("a guest's way back to the gift signs them in when tapped, not with a link drawn with the page", async ({ page }) => {
    const asked = await answer(page, "**/api/checkout/continue", { status: 200, body: { url: "/pricing?from=continue-test" } });
    await page.goto("/checkout/success/preview?state=single&guest=1");
    await page.getByTestId("back-to-gift").click();
    await page.waitForURL(/\/pricing\?from=continue-test/);
    expect(asked).toEqual([{ sessionId: "cs_test_previewpreviewpreview", returnTo: "/create/bouquet?resume=publish", locale: "en" }]);
  });

  /**
   * The real page for a guest with the card (?here=1): a sign-in asked in the background as it opens,
   * and the way back to the gift 900 ms later. Supabase keeps one sign-in link per account, so the
   * two asked side by side voided each other's link: one was refused for 14 of 64 buyers in the
   * twelve days to 13 Dec 2026, and 5 of them were sent to the sign-in page having just paid.
   */
  test("going back while the page's own sign-in is still on its way asks once, and goes where that answer says", async ({ page }) => {
    const asked = await answer(page, "**/api/checkout/continue", { status: 200, body: { url: "/create/bouquet?resume=publish" } }, 1500);
    await page.goto("/checkout/success/preview?state=single&guest=1&here=1&auto=400");
    await page.waitForURL(/\/create\/bouquet\?resume=publish/);
    expect(asked).toEqual([{ sessionId: "cs_test_previewpreviewpreview", returnTo: "/create/bouquet?resume=publish", locale: "en" }]);
  });

  test("a tap while the page's own sign-in is still on its way waits for it too", async ({ page }) => {
    const asked = await answer(page, "**/api/checkout/continue", { status: 200, body: { url: "/create/bouquet?resume=publish" } }, 1500);
    await page.goto("/checkout/success/preview?state=single&guest=1&here=1");
    await page.getByTestId("back-to-gift").click();
    await expect(page.getByTestId("back-to-gift")).toBeDisabled();
    await page.waitForURL(/\/create\/bouquet\?resume=publish/);
    expect(asked).toHaveLength(1);
  });

  test("when the page's own sign-in couldn't sign them in, the way back asks again, after it and never beside it", async ({ page }) => {
    // What each request was answered, and whether another was still open when it came.
    const seen: { overlapped: boolean; url: string }[] = [];
    let open = 0;
    await page.route("**/api/checkout/continue", async (route) => {
      const overlapped = open > 0;
      open++;
      const url = seen.length === 0 ? "/login?next=%2Fcreate%2Fbouquet%3Fresume%3Dpublish" : "/pricing?from=asked-again";
      seen.push({ overlapped, url });
      await new Promise((r) => setTimeout(r, 1200));
      open--;
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ url }) });
    });
    await page.goto("/checkout/success/preview?state=single&guest=1&here=1&auto=300");
    await page.waitForURL(/\/pricing\?from=asked-again/);
    expect(seen).toEqual([
      { overlapped: false, url: "/login?next=%2Fcreate%2Fbouquet%3Fresume%3Dpublish" },
      { overlapped: false, url: "/pricing?from=asked-again" },
    ]);
  });

  test("a way back taken after the page's own sign-in has answered asks afresh, as it always has", async ({ page }) => {
    const asked = await answer(page, "**/api/checkout/continue", { status: 200, body: { url: "/pricing?from=asked-afresh" } });
    await page.goto("/checkout/success/preview?state=single&guest=1&here=1");
    await expect.poll(() => asked.length).toBe(1);
    await page.waitForTimeout(300);
    await page.getByTestId("back-to-gift").click();
    await page.waitForURL(/\/pricing\?from=asked-afresh/);
    expect(asked).toHaveLength(2);
  });

  test("the offer tapped while the page's own sign-in is still on its way opens its checkout after it, not beside it", async ({ page }) => {
    const order: string[] = [];
    await page.route("**/api/checkout/continue", async (route) => {
      order.push("sign-in asked");
      await new Promise((r) => setTimeout(r, 1200));
      order.push("sign-in answered");
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ url: "/create/bouquet?resume=publish" }) });
    });
    await page.route("**/api/money/upgrade/after-checkout", async (route) => {
      order.push("checkout asked");
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ url: "/pricing?from=upgrade-after-sign-in" }) });
    });
    await page.goto("/checkout/success/preview?state=single&guest=1&here=1");
    await page.getByTestId("upgrade-after-buy").click();
    await page.waitForURL(/\/pricing\?from=upgrade-after-sign-in/);
    expect(order).toEqual(["sign-in asked", "sign-in answered", "checkout asked"]);
  });

  test("a double tap opens one checkout", async ({ page }) => {
    const asked = await answer(page, "**/api/money/upgrade/after-checkout", { status: 429, body: { error: "rate_limited" } }, 800);
    await page.goto("/checkout/success/preview?state=single");
    const buy = page.getByTestId("upgrade-after-buy");
    await buy.click();
    await buy.click({ force: true }).catch(() => {});
    await expect(page.getByText("Too many tries. Wait a minute and try again.")).toBeVisible();
    expect(asked).toHaveLength(1);
  });

  test("someone who already has every template sees the offer go, and why", async ({ page }) => {
    await answer(page, "**/api/money/upgrade/after-checkout", { status: 409, body: { error: "already_owned" } });
    await page.goto("/checkout/success/preview?state=single");
    await page.getByTestId("upgrade-after-buy").click();
    await expect(page.getByText("That’s already on your account. Nothing to pay.")).toBeVisible();
    await expect(page.getByTestId("upgrade-after")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Back to your gift" })).toBeVisible();
  });
});

/** The day a birthday gift in these tests counts down to: the one day the card fills in by itself. */
const GIFT_DAY = "2027-03-12";

test.describe("the share screen's reminder card", () => {
  test.beforeEach(async ({ request }) => needPreviews(request));

  async function pickDay(page: Page, field: ReturnType<Page["getByRole"]>, month: string, day: number) {
    // A tap before the page has hydrated is lost (a phone's is, every time): tap until the card is open.
    const monthRadio = page.getByRole("radio", { name: month, exact: true });
    await expect(async () => {
      if ((await monthRadio.count()) === 0) await field.click();
      await expect(monthRadio).toBeVisible({ timeout: 1500 });
    }).toPass({ timeout: 15_000 });
    await monthRadio.click();
    await page.getByRole("radio", { name: String(day), exact: true }).click();
    // The card closes on the day; the next field is for after it has gone.
    await expect(page.getByRole("radio", { name: month, exact: true })).toHaveCount(0);
  }

  test("asks for two days, fills in the one the gift tells, and adds nothing until 'Remind me'", async ({ page }) => {
    const reminders = await answer(page, "**/api/reminders", { status: 201, body: {} });
    await page.goto(`/reminders/preview?template=birthday-cinema&name=Ana&photos=3&countdown=${GIFT_DAY}`);
    const card = page.getByTestId("remind-card");
    await expect(card).toContainText("Never be late for their day.");
    await expect(card).toContainText("We'll email you 7 days before, with your photos already in a new gift.");
    const birthday = card.getByTestId("remind-field-birthday");
    await expect(birthday).toContainText("Ana’s birthday");
    await expect(birthday).toContainText("from this gift");
    await expect(birthday).toContainText("12 March");
    // Named, so a gift for a mother never files the sender's own anniversary under her name.
    await expect(card.getByTestId("remind-field-anniversary")).toContainText("Your anniversary with Ana");
    await expect(card.getByTestId("remind-field-anniversary")).toContainText("Pick the day");
    await expect(card).toContainText("Three short emails before each day: 7 days, 2 days and the day before. They stop once your gift is made.");
    // The other rows wait behind "Add another day".
    await expect(card.getByTestId("remind-row-valentines")).toHaveCount(0);
    await card.getByTestId("remind-another").click();
    await expect(card.getByTestId("remind-row-valentines")).toContainText("Valentine’s Day");
    await expect(card.getByTestId("remind-row-monthly")).toContainText("Every month too");
    await expect(card.getByTestId("remind-row-someone")).toContainText("Someone else");
    // A birthday gift's own day is a field, not a row as well.
    await expect(card.getByTestId("remind-row-next")).toHaveCount(0);
    await expect(card.getByText("Added")).toHaveCount(0);
    expect(reminders).toHaveLength(0);
  });

  test("promises photos only for a gift that has some: a note without them gets both names", async ({ page }) => {
    await page.goto("/reminders/preview?template=the-letter&name=Ana");
    await expect(page.getByTestId("remind-card")).toContainText("We'll email you 7 days before, with both names already in a new gift.");
    await expect(page.getByTestId("remind-card")).not.toContainText("your photos");
    await page.goto("/es/reminders/preview?template=the-letter&name=Ana");
    await expect(page.getByTestId("remind-card")).toContainText("Te escribimos 7 días antes, con los dos nombres ya puestos en un regalo nuevo.");
  });

  test("'Remind me' moves focus to the saved line, which says when the first e-mail comes", async ({ page }) => {
    await answer(page, "**/api/reminders", { status: 201, body: {} });
    await page.goto(`/reminders/preview?template=birthday-cinema&name=Ana&countdown=${GIFT_DAY}`);
    const card = page.getByTestId("remind-card");
    await card.getByTestId("remind-save-dates").click();
    const saved = card.getByTestId("remind-saved");
    await expect(saved).toContainText("Saved. Your first email comes on");
    await expect(saved).toBeFocused();
  });

  test("'Remind me' is off until a day is in, then saves each day once", async ({ page }) => {
    const reminders = await answer(page, "**/api/reminders", { status: 201, body: {} });
    await page.goto("/reminders/preview?template=bouquet&name=Ana");
    const card = page.getByTestId("remind-card");
    const save = card.getByTestId("remind-save-dates");
    // Valentine's Day is neither of the two days: both start empty.
    await expect(save).toBeDisabled();
    await pickDay(page, card.getByRole("button", { name: "Your anniversary with Ana", exact: true }), "March", 5);
    await pickDay(page, card.getByRole("button", { name: "Ana’s birthday", exact: true }), "November", 30);
    await expect(save).toBeEnabled();
    await save.click();
    await expect(card.getByTestId("remind-saved")).toContainText("Saved. Your first email comes on");
    await expect(card.getByTestId("remind-saved")).toContainText("Your anniversary with Ana · 5 March");
    await expect(card.getByTestId("remind-saved")).toContainText("Ana’s birthday · 30 November");
    expect(reminders).toEqual([
      { recipientName: "Ana", occasion: "birthday", month: 11, day: 30, locale: "en", currency: "eur", templateSlug: "bouquet", forThisGift: false },
      { recipientName: "Ana", occasion: "anniversary", month: 3, day: 5, locale: "en", currency: "eur", templateSlug: "bouquet", forThisGift: false },
    ]);
  });

  test("the day the gift tells is saved as this gift's", async ({ page }) => {
    const reminders = await answer(page, "**/api/reminders", { status: 201, body: {} });
    await page.goto(`/reminders/preview?template=birthday-cinema&name=Ana&countdown=${GIFT_DAY}`);
    const card = page.getByTestId("remind-card");
    await card.getByTestId("remind-save-dates").click();
    await expect(card.getByTestId("remind-saved")).toBeVisible();
    expect(reminders).toHaveLength(1);
    expect(reminders[0]).toMatchObject({ recipientName: "Ana", occasion: "birthday", templateSlug: "birthday-cinema", currency: "eur" });
    expect(reminders[0]).not.toHaveProperty("forThisGift");
  });

  test("a day the account already has for them shows as added, and isn't asked for again", async ({ page }) => {
    const reminders = await answer(page, "**/api/reminders", { status: 201, body: {} });
    await page.route("**/api/reminders", (route) =>
      route.request().method() === "GET"
        ? route.fulfill({ json: { reminders: [{ id: "r1", recipientName: "ana", occasion: "valentines", month: 2, day: 14, locale: "en", templateSlug: null }, { id: "r2", recipientName: "Ana", occasion: "anniversary", month: 6, day: 9, locale: "en", templateSlug: null }] } })
        : route.fallback(),
    );
    await page.route("**/api/monthsaries", (route) => (route.request().method() === "GET" ? route.fulfill({ json: { monthsaries: [{ id: "m1", partnerName: "Ana", since: "2025-04-03", locale: "en" }] } }) : route.fallback()));
    await page.goto(`/reminders/preview?template=birthday-cinema&name=Ana&countdown=${GIFT_DAY}`);
    const anniversary = page.getByTestId("remind-field-anniversary");
    await expect(anniversary).toContainText("9 June");
    await expect(anniversary.getByText("Added")).toBeVisible();
    await page.getByTestId("remind-another").click();
    await expect(page.getByTestId("remind-row-valentines").getByText("Added")).toBeVisible();
    await expect(page.getByTestId("remind-row-monthly")).toContainText("Day 3 of each month");
    // Saving now sends only the birthday.
    await page.getByTestId("remind-save-dates").click();
    await expect(page.getByTestId("remind-saved")).toContainText("Your anniversary with Ana · 9 June");
    expect(reminders).toHaveLength(1);
    expect(reminders[0]).toMatchObject({ occasion: "birthday" });
  });

  test("a day the account already has can't be changed on the card, where the change would never be saved", async ({ page }) => {
    const reminders = await answer(page, "**/api/reminders", { status: 201, body: {} });
    await page.route("**/api/reminders", (route) =>
      route.request().method() === "GET"
        ? route.fulfill({ json: { reminders: [{ id: "r1", recipientName: "Mia", occasion: "birthday", month: 11, day: 30, locale: "en", templateSlug: null, sentYear: 2026, sentStage: 1 }] } })
        : route.fallback(),
    );
    await page.goto("/reminders/preview?template=bouquet&name=Mia");
    const card = page.getByTestId("remind-card");
    // The card's question is a heading.
    await expect(card.getByRole("heading", { name: "Never be late for their day." })).toBeVisible();
    const birthday = card.getByTestId("remind-field-birthday");
    await expect(birthday.getByTestId("remind-locked-birthday")).toHaveText(/Mia’s birthday:\s*30 November\s*Added/);
    // No picker to change it with: the reminders page is where it changes.
    await expect(birthday.getByRole("button")).toHaveCount(0);
    // And it is drawn as text, not as a field that a tap would do nothing on.
    expect(await birthday.getByTestId("remind-locked-birthday").evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe("0px");
    await expect(birthday.getByRole("link", { name: "Mia’s birthday: change it on your reminders page" })).toHaveAttribute("href", "/account/reminders");
    await pickDay(page, card.getByRole("button", { name: "Your anniversary with Mia", exact: true }), "June", 12);
    await card.getByTestId("remind-save-dates").click();
    await expect(card.getByTestId("remind-saved")).toContainText("Mia’s birthday · 30 November");
    await expect(card.getByTestId("remind-saved")).toContainText("Your anniversary with Mia · 12 June");
    expect(reminders).toEqual([{ recipientName: "Mia", occasion: "anniversary", month: 6, day: 12, locale: "en", currency: "eur", templateSlug: "bouquet", forThisGift: false }]);
  });

  test("a gift of several occasions never calls its countdown's day an anniversary: it is offered as a day of its own", async ({ page }) => {
    const reminders = await answer(page, "**/api/reminders", { status: 201, body: {} });
    // Scrapbook lists the anniversary first; its gift counts down to Christmas.
    await page.goto("/reminders/preview?template=scrapbook&name=Ana&countdown=2026-12-25");
    const card = page.getByTestId("remind-card");
    await expect(card.getByTestId("remind-from-gift")).toHaveCount(0);
    await expect(card.getByTestId("remind-field-anniversary")).toContainText("Pick the day");
    await expect(card.getByTestId("remind-field-birthday")).toContainText("Pick the day");
    await expect(card.getByTestId("remind-save-dates")).toBeDisabled();
    await card.getByTestId("remind-another").click();
    const row = card.getByTestId("remind-row-next");
    await expect(row).toContainText("A day for Ana");
    await expect(row).toContainText("25 December · from this gift");
    await row.getByRole("button", { name: "Remind me: A day for Ana" }).click();
    await expect(row.getByText("Added")).toBeVisible();
    expect(reminders).toEqual([{ recipientName: "Ana", occasion: "other", month: 12, day: 25, locale: "en", currency: "eur", templateSlug: "scrapbook", giftDay: "2026-12-25" }]);
  });

  test("Valentine’s Day is one tap, as another day than the gift's", async ({ page }) => {
    const reminders = await answer(page, "**/api/reminders", { status: 201, body: {} });
    await page.goto(`/reminders/preview?template=birthday-cinema&name=Ana&countdown=${GIFT_DAY}`);
    await page.getByTestId("remind-another").click();
    const row = page.getByTestId("remind-row-valentines");
    await row.getByRole("button", { name: "Remind me: Valentine’s Day" }).click();
    await expect(row.getByText("Added")).toBeVisible();
    expect(reminders).toEqual([{ recipientName: "Ana", occasion: "valentines", month: 2, day: 14, locale: "en", currency: "eur", templateSlug: "birthday-cinema", forThisGift: false }]);
    await expect(page.getByRole("link", { name: "All your reminders" })).toBeVisible();
  });

  test("a Valentine's gift's own day is one tap behind 'Add another day', and skips this year when it's the day just made for", async ({ page }) => {
    const reminders = await answer(page, "**/api/reminders", { status: 201, body: {} });
    await page.goto("/reminders/preview?template=bouquet&name=Ana");
    await page.getByTestId("remind-another").click();
    await page.getByTestId("remind-row-next").getByRole("button", { name: "Remind me: Valentine’s Day" }).click();
    await expect(page.getByTestId("remind-row-next").getByText("Added")).toBeVisible();
    expect(reminders).toHaveLength(1);
    expect(reminders[0]).toMatchObject({ recipientName: "Ana", occasion: "valentines", month: 2, day: 14, templateSlug: "bouquet" });
    expect(reminders[0]).not.toHaveProperty("forThisGift");
  });

  test("a gift with no name asks whose days they are first", async ({ page }) => {
    const reminders = await answer(page, "**/api/reminders", { status: 201, body: {} });
    await page.goto(`/reminders/preview?template=birthday-cinema&name=&countdown=${GIFT_DAY}`);
    const card = page.getByTestId("remind-card");
    const save = card.getByTestId("remind-save-dates");
    await expect(save).toBeDisabled();
    await card.getByTestId("remind-name").fill("Ana");
    await expect(save).toBeEnabled();
    await save.click();
    await expect(card.getByTestId("remind-saved")).toBeVisible();
    expect(reminders[0]).toMatchObject({ recipientName: "Ana", occasion: "birthday" });
  });

  test("someone else: a name and a day, and then another", async ({ page }) => {
    const reminders = await answer(page, "**/api/reminders", { status: 201, body: {} });
    await page.goto("/reminders/preview?template=bouquet&name=Ana");
    await page.getByTestId("remind-another").click();
    const row = page.getByTestId("remind-row-someone");
    await row.getByRole("button", { name: "Remind me: Someone else" }).click();
    const save = row.getByTestId("remind-save-someone");
    await expect(save).toBeDisabled();
    await row.getByLabel("Who it’s for").fill("Mum");
    await pickDay(page, row.getByRole("button", { name: "Date", exact: true }), "May", 4);
    await save.click();
    await expect(row).toContainText("Mum · Birthday · 4 May");
    await expect(row).toContainText("Someone else too");
    // Someone else's day has nothing to do with this gift's template.
    expect(reminders).toEqual([{ recipientName: "Mum", occasion: "birthday", month: 5, day: 4, locale: "en", currency: "eur", forThisGift: false }]);
    await row.getByRole("button", { name: "Remind me: Someone else" }).click();
    await row.getByLabel("Who it’s for").fill("Sam");
    await pickDay(page, row.getByRole("button", { name: "Date", exact: true }), "July", 9);
    await row.getByTestId("remind-save-someone").click();
    await expect(row).toContainText("Sam · Birthday · 9 July");
    expect(reminders).toHaveLength(2);
  });

  test("every month: a day that has come, a check the day before, nothing ever sent to the partner", async ({ page }) => {
    const monthly = await answer(page, "**/api/monthsaries", { status: 201, body: {} });
    await page.goto("/reminders/preview?template=bouquet&name=Ana");
    await page.getByTestId("remind-another").click();
    const row = page.getByTestId("remind-row-monthly");
    await row.getByRole("button", { name: "Remind me: Every month too" }).click();
    await expect(row).toContainText("The day before each one, we’ll ask if it’s still on, and only remind you if you say yes. Nothing is ever sent to Ana.");
    const save = row.getByTestId("remind-save-monthly");
    await expect(save).toBeDisabled();
    // Tomorrow's day this year hasn't come yet.
    const tomorrow = new Date(Date.now() + 86_400_000);
    const thisYear = new Date().getFullYear();
    test.skip(tomorrow.getFullYear() !== thisYear, "on 31 December no day of this year is still to come");
    const month = new Intl.DateTimeFormat("en-GB", { month: "long" }).format(tomorrow);
    await pickDay(page, row.getByRole("button", { name: "Together since", exact: true }), month, tomorrow.getDate());
    // Unless the year is changed, a day still to come counts from last year.
    const year = row.getByRole("button", { name: /^Year/ });
    await expect(year).toContainText(String(thisYear - 1));
    const chooseYear = async (value: number) => {
      // The menu animates in and out: open it until its choice is there, then wait for it to go.
      await expect(async () => {
        if ((await page.getByRole("menu").count()) === 0) await year.click();
        await page.getByRole("menuitemradio", { name: String(value) }).click({ timeout: 1500 });
      }).toPass({ timeout: 15_000 });
      await expect(page.getByRole("menu")).toHaveCount(0);
      await expect(year).toContainText(String(value));
    };
    await chooseYear(thisYear);
    await expect(row.getByText("That day hasn’t come yet.")).toBeVisible();
    await expect(save).toBeDisabled();
    await chooseYear(thisYear - 1);
    await expect(row.getByText("That day hasn’t come yet.")).toHaveCount(0);
    await save.click();
    await expect(row.getByText("Added")).toBeVisible();
    const day = `${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;
    expect(monthly).toEqual([{ partnerName: "Ana", since: `${thisYear - 1}-${day}`, locale: "en" }]);
  });

  test("says when the account already has fifty reminders", async ({ page }) => {
    await answer(page, "**/api/reminders", { status: 409, body: { error: "too_many", max: 50 } });
    await page.goto(`/reminders/preview?template=birthday-cinema&name=Ana&countdown=${GIFT_DAY}`);
    const card = page.getByTestId("remind-card");
    await card.getByTestId("remind-save-dates").click();
    await expect(card.getByRole("alert")).toHaveText("You already have 50 reminders. Remove one on your account page to add this one.");
  });

  test("in Spanish", async ({ page }) => {
    await page.goto(`/es/reminders/preview?template=birthday-cinema&name=Ana&countdown=${GIFT_DAY}`);
    const card = page.getByTestId("remind-card");
    await expect(card).toContainText("Que no se te pase su día.");
    await expect(card.getByTestId("remind-field-birthday")).toContainText("El cumpleaños de Ana");
    await expect(card.getByTestId("remind-field-birthday")).toContainText("de este regalo");
    await expect(card.getByTestId("remind-field-anniversary")).toContainText("Tu aniversario con Ana");
    await expect(card.getByTestId("remind-save-dates")).toHaveText("Recuérdamelo");
    await card.getByTestId("remind-another").click();
    await expect(card.getByTestId("remind-row-monthly")).toContainText("Y cada mes");
    await expect(card.getByTestId("remind-row-monthly")).toContainText("A Ana no le enviamos nada.");
    await expect(card.getByTestId("remind-row-someone")).toContainText("Otra persona");
  });

  test("a gift with no countdown tells no day: nothing is filled in or marked as from the gift", async ({ page }) => {
    const reminders = await answer(page, "**/api/reminders", { status: 201, body: {} });
    // The free Letter: its first occasion is the anniversary, and today is no one's anniversary by default.
    await page.goto("/reminders/preview?template=the-letter&name=Ana");
    const card = page.getByTestId("remind-card");
    await expect(card.getByTestId("remind-field-anniversary")).toContainText("Pick the day");
    await expect(card.getByTestId("remind-from-gift")).toHaveCount(0);
    await expect(card.getByTestId("remind-save-dates")).toBeDisabled();
    await page.goto("/reminders/preview?template=birthday-cinema&name=Ana");
    await expect(card.getByTestId("remind-field-birthday")).toContainText("Pick the day");
    await expect(card.getByTestId("remind-from-gift")).toHaveCount(0);
    await expect(card.getByTestId("remind-save-dates")).toBeDisabled();
    expect(reminders).toHaveLength(0);
  });

  test("a gift made for its own day says next year's first e-mail with its year", async ({ page }) => {
    await answer(page, "**/api/reminders", { status: 201, body: {} });
    const now = new Date();
    const y = now.getUTCFullYear();
    const m = now.getUTCMonth();
    const d = now.getUTCDate();
    test.skip(m === 1 && d === 29, "29 February comes round in four years");
    const today = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    // The gift counts down to today: this year's e-mails are done, the first is next year's, 7 days before.
    const at = new Date(Date.UTC(y + 1, m, d) - 7 * 86_400_000);
    const words = `${at.getUTCDate()} ${new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" }).format(at)}${at.getUTCFullYear() !== y ? ` ${at.getUTCFullYear()}` : ""}`;
    await page.goto(`/reminders/preview?template=birthday-cinema&name=Ana&countdown=${today}`);
    const card = page.getByTestId("remind-card");
    await card.getByTestId("remind-save-dates").click();
    await expect(card.getByTestId("remind-saved")).toContainText(`Saved. Your first email comes on ${words}.`);
  });

  test("a day the account had, with an e-mail gone for it already, says its next e-mail, not its first", async ({ page }) => {
    await answer(page, "**/api/reminders", { status: 201, body: {} });
    const day = (n: number) => new Date(Date.now() + n * 86_400_000);
    const birthday = day(10);
    await page.route("**/api/reminders", (route) =>
      route.request().method() === "GET"
        ? route.fulfill({
            json: { reminders: [{ id: "r1", recipientName: "Ana", occasion: "birthday", month: birthday.getUTCMonth() + 1, day: birthday.getUTCDate(), locale: "en", templateSlug: null, sentYear: birthday.getUTCFullYear(), sentStage: 1 }] },
          })
        : route.fallback(),
    );
    await page.goto(`/reminders/preview?template=birthday-cinema&name=Ana&countdown=${GIFT_DAY}`);
    const card = page.getByTestId("remind-card");
    await expect(card.getByTestId("remind-field-birthday").getByText("Added")).toBeVisible();
    const anniversary = day(200);
    await pickDay(page, card.getByRole("button", { name: "Your anniversary with Ana", exact: true }), new Intl.DateTimeFormat("en-GB", { month: "long" }).format(anniversary), anniversary.getDate());
    await card.getByTestId("remind-save-dates").click();
    await expect(card.getByTestId("remind-saved")).toContainText("Saved. Your next email comes on");
  });

  test("in Spanish on a phone, 'de este regalo' never cuts the date short", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/es/reminders/preview?template=birthday-cinema&name=Ana&countdown=2027-09-24");
    const field = page.getByTestId("remind-field-birthday");
    await expect(field).toContainText("de este regalo");
    const date = field.getByRole("button").getByText("24 de septiembre", { exact: true });
    await expect(date).toBeVisible();
    expect(await date.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
});

test.describe("the routes behind them", () => {
  test("the upgrade route takes nothing it can't check, and sells nothing without payments", async ({ request }) => {
    for (const data of [{}, { sessionId: "pi_123" }, { sessionId: "cs_test_x'; drop table purchases;--" }, { sessionId: "cs_test_previewpreviewpreview", returnTo: "//evil.example" }]) {
      const response = await request.post("/api/money/upgrade/after-checkout", { data });
      // Without Stripe configured the route answers 503 before it looks; with it, 400.
      expect([400, 503]).toContain(response.status());
    }
  });

  test("monthly reminders need a sign-in to list, save or stop", async ({ request }) => {
    expect((await request.get("/api/monthsaries")).status()).toBe(401);
    expect((await request.post("/api/monthsaries", { data: { partnerName: "Ana", since: "2026-03-03" } })).status()).toBe(401);
    expect((await request.delete("/api/monthsaries?id=5f0c6f7e-3a55-4d2b-9a57-0e8a3f1b2c4d")).status()).toBe(401);
  });

  for (const path of ["/api/monthsaries/yes", "/api/monthsaries/stop"]) {
    test(`${path} with a forged token shows a page and acts on nothing`, async ({ page, request }) => {
      const response = await page.goto(`${path}?t=5f0c6f7e-3a55-4d2b-9a57-0e8a3f1b2c4d.forged&l=en`);
      expect([404, 503]).toContain(response?.status());
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(/This link doesn’t work\.|Something went wrong\./);
      await expect(page.getByRole("button")).toHaveCount(0);
      const oneClick = await request.post(`${path}?t=forged`, { form: { "List-Unsubscribe": "One-Click" } });
      expect([404, 503]).toContain(oneClick.status());
    });
  }
});
