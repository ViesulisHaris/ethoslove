import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

/**
 * "You've already paid for this one" (components/editor/paid-elsewhere.tsx), above the pay panel in a
 * browser that has paid for this template with another email address. The server's answer
 * (api/checkout/paid-elsewhere) is given here, so nothing is read or paid; who it speaks of is
 * tests/unit/paid-elsewhere.test.ts. The browser is a guest's: the notice is the same signed in.
 *
 * Without Supabase and Stripe keys there is no pay panel to stand above, so on such a server these
 * skip. SHOTS=<folder> saves pictures.
 */
const PAID = "11111111-1111-4111-8111-111111111111";
const SHOTS = process.env.SHOTS;

type Answer = { status?: number; body?: unknown } | "unreachable";
const theirs = { paid: { email: "m•••@gmail.com", unlocked: true } };

/** A browser that has paid here for these purchases, and what the server says of them. */
async function phone(page: Page, purchases: string[], answer: Answer = { body: { paid: null } }) {
  const asked: unknown[] = [];
  await page.route("**/api/checkout/paid-elsewhere", async (route) => {
    asked.push(route.request().postDataJSON());
    if (answer === "unreachable") return route.abort();
    await route.fulfill({ status: answer.status ?? 200, contentType: "application/json", body: JSON.stringify(answer.body) });
  });
  if (purchases.length) await page.addInitScript((ids) => window.localStorage.setItem("ethos:paid-here", JSON.stringify(ids)), purchases);
  return asked;
}

const words = {
  en: { theirName: "Their name", yourName: "Your name", message: "Message", publish: "Publish" },
  es: { theirName: "Su nombre", yourName: "Tu nombre", message: "Mensaje", publish: "Publicar" },
};

async function openSheet(page: Page, { locale = "en", template = "bouquet", photos = 0, reply = false }: { locale?: "en" | "es"; template?: string; photos?: number; reply?: boolean } = {}) {
  const w = words[locale];
  await page.goto(`${locale === "es" ? "/es" : ""}/create/${template}${reply ? "?ref=reply" : ""}`);
  await expect(page.getByLabel(w.theirName)).toBeVisible({ timeout: 30_000 });
  const skip = page.getByRole("button", { name: /Skip/ });
  if (await skip.count()) await skip.first().click().catch(() => {});
  await page.getByLabel(w.theirName).fill("Leo");
  await page.getByLabel(w.yourName).fill("Mia");
  await page.locator("#message").fill("For every Sunday morning.");
  if (photos) {
    await page.locator('input[type="file"][accept*="image"]').first().setInputFiles(Array.from({ length: photos }, (_, i) => path.join(process.cwd(), "public", "demo", "photos", `p${i + 1}.webp`)));
    await expect(page.getByRole("button", { name: "Remove" })).toHaveCount(photos, { timeout: 30_000 });
  }
  await page.getByRole("button", { name: w.publish, exact: true }).click();
  const sheet = page.getByRole("dialog");
  await expect(sheet).toBeVisible();
  const panel = sheet.getByTestId("pay-panel");
  const shown = await panel.waitFor({ state: "visible", timeout: 10_000 }).then(
    () => true,
    () => false,
  );
  test.skip(!shown, "this server sells nothing on the send screen (no Supabase or Stripe keys, or a note without its photos' price)");
  return { sheet, panel };
}

const shot = async (page: Page, name: string) => {
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
};

test.describe("a phone that has already paid for this template with another email", () => {
  test("says so above the pay buttons, with the way to sign in, and paying stays possible", async ({ page }) => {
    const asked = await phone(page, [PAID], { body: theirs });
    const { sheet, panel } = await openSheet(page);
    const notice = sheet.getByTestId("paid-elsewhere");
    await expect(notice).toContainText("You’ve already paid for this one.");
    await expect(notice).toContainText("It’s on the account for m•••@gmail.com. Sign in with that email to send it. There’s nothing more to pay.");
    expect(asked).toEqual([{ purchases: [PAID], slug: "bouquet" }]);
    await shot(page, "paid-elsewhere-guest");

    const above = (await notice.boundingBox())!;
    const below = (await panel.boundingBox())!;
    expect(above.y + above.height).toBeLessThanOrEqual(below.y);
    // Nothing of the pay panel is taken away.
    await expect(panel.getByTestId("pay-single")).toBeEnabled();

    // Back to this gift, publishing, once signed in: where the success page's own "Sign in" leads.
    const signIn = notice.getByRole("link", { name: "Sign in with that email" });
    await expect(signIn).toHaveAttribute("href", `/login?next=${encodeURIComponent("/create/bouquet?resume=publish")}`);
    await signIn.click();
    await page.waitForURL(/\/login\?next=/);
    await expect(page.getByLabel(/email/i).first()).toBeVisible();
  });

  test("in Spanish", async ({ page }) => {
    await phone(page, [PAID], { body: theirs });
    const { sheet } = await openSheet(page, { locale: "es" });
    const notice = sheet.getByTestId("paid-elsewhere");
    await expect(notice).toContainText("Este ya lo has pagado.");
    await expect(notice).toContainText("Está en la cuenta de m•••@gmail.com.");
    await expect(notice.getByRole("link", { name: "Iniciar sesión con ese correo" })).toHaveAttribute("href", `/es/login?next=${encodeURIComponent("/create/bouquet?resume=publish")}`);
    await shot(page, "paid-elsewhere-es");
  });

  test("brings a reply back as the reply: the template's own page can hold a gift for someone else", async ({ page }) => {
    await phone(page, [PAID], { body: theirs });
    const { sheet } = await openSheet(page, { reply: true });
    const signIn = sheet.getByTestId("paid-elsewhere").getByRole("link", { name: "Sign in with that email" });
    await expect(signIn).toHaveAttribute("href", `/login?next=${encodeURIComponent("/create/bouquet?resume=publish&ref=reply")}`);
  });

  test("says so when they come back from paying with the browser's own Back button", async ({ page }) => {
    // The page is then shown as it was left, before the payment: nothing in it runs again but this event.
    const asked = await phone(page, [], { body: theirs });
    const { sheet, panel } = await openSheet(page);
    await expect(panel.getByTestId("pay-single")).toBeEnabled();
    expect(asked).toEqual([]);
    await page.evaluate((id) => {
      window.localStorage.setItem("ethos:paid-here", JSON.stringify([id]));
      window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
    }, PAID);
    await expect(sheet.getByTestId("paid-elsewhere")).toContainText("You’ve already paid for this one.");
  });

  test("says nothing when that account would still have something to pay", async ({ page }) => {
    // They paid for a note with photos: that sends no premium template.
    await phone(page, [PAID], { body: { paid: { email: "m•••@gmail.com", unlocked: false } } });
    const { sheet } = await openSheet(page);
    await page.waitForTimeout(500);
    await expect(sheet.getByTestId("paid-elsewhere")).toHaveCount(0);
  });

  test("says it of a Letter whose photos that account paid for", async ({ page }) => {
    await phone(page, [PAID], { body: { paid: { email: "m•••@gmail.com", unlocked: false } } });
    const { sheet } = await openSheet(page, { template: "the-letter", photos: 2 });
    await expect(sheet.getByTestId("paid-elsewhere")).toContainText("You’ve already paid for this one.");
  });
});

test.describe("every other phone", () => {
  test("one that has paid for nothing asks nothing and sees the pay panel as ever", async ({ page }) => {
    const asked = await phone(page, []);
    const { sheet, panel } = await openSheet(page);
    await expect(panel.getByTestId("pay-single")).toBeEnabled();
    await expect(sheet.getByTestId("paid-elsewhere")).toHaveCount(0);
    expect(asked).toEqual([]);
  });

  for (const [what, answer] of [
    ["knows of nothing", { body: { paid: null } }],
    ["has had too many asks", { status: 429, body: { error: "rate_limited" } }],
    ["can't be reached", "unreachable"],
  ] as [string, Answer][]) {
    test(`says nothing when the server ${what}, and the pay panel is as ever`, async ({ page }) => {
      const asked = await phone(page, [PAID], answer);
      const { sheet, panel } = await openSheet(page);
      await expect.poll(() => asked.length).toBe(1);
      await expect(panel.getByTestId("pay-single")).toBeEnabled();
      await expect(sheet.getByTestId("paid-elsewhere")).toHaveCount(0);
    });
  }
});
