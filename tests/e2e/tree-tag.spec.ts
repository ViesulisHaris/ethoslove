import { expect, test, type Page } from "@playwright/test";
import before from "./print-card-before.json";
import { measureCard } from "./print-measure";

/**
 * The Tree Tag, the print page's second shape (components/dashboard/print-card.tsx), drawn from its
 * development-only preview: a real print page needs a signed-in owner and a paid gift, and the dev
 * server's database is production. On a production build the preview is a 404 and these skip.
 * Chromium only for the PDFs (page.pdf).
 */

/** CSS pixels per millimetre. */
const MM = 96 / 25.4;

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.getByTestId("tree-tag").first().locator(".tag-qr img")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

const pdfPages = (pdf: Buffer) => (pdf.toString("latin1").match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length;

test.describe("The Tree Tag", () => {
  // Development pages, and two PDF renders: held on the builders' machines, never in CI (as the plan asks).
  test.skip(!!process.env.CI, "the Tree Tag's previews are development-only; these run locally");

  test.beforeEach(async ({ request }) => {
    const status = (await request.get("/print-preview")).status();
    test.skip(status === 404, "/print-preview is development-only: a production build answers 404");
  });

  test("a sheet holds four tags, each 74 by 105 mm, with the name, the code and who it is from", async ({ page }) => {
    await open(page, "/print-preview?shape=tree-tag");
    const tags = page.getByTestId("tree-tag");
    await expect(tags).toHaveCount(4);
    const box = (await tags.first().boundingBox())!;
    expect(box.width / MM).toBeCloseTo(74, 0);
    expect(box.height / MM).toBeCloseTo(105, 0);
    const first = tags.first();
    await expect(first.getByText("For", { exact: true })).toBeVisible();
    await expect(first.getByText("Mia", { exact: true })).toBeVisible();
    await expect(first.getByText("Scan on Christmas morning")).toBeVisible();
    await expect(first.getByText("from Leo")).toBeVisible();
    await expect(page.getByRole("button", { name: "Print The Tree Tag" })).toBeEnabled();
  });

  test("is named for what it prints, and read once, not four times", async ({ page }) => {
    await open(page, "/print-preview?shape=tree-tag");
    await expect(page).toHaveTitle("The Tree Tag · Ethos");
    await expect(page.getByRole("heading", { level: 1, name: "The Tree Tag" })).toBeAttached();
    await expect(page.getByRole("img", { name: "QR code for the gift" })).toHaveCount(1);
    await expect(page.getByTestId("tree-tag")).toHaveCount(4);
  });

  test("on a phone every control in the toolbar is a 44 px target", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await open(page, "/print-preview?shape=tree-tag");
    const heights = [
      (await page.getByRole("button", { name: "Print The Tree Tag" }).boundingBox())!.height,
      ...(await page.locator(".papers button").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))),
      (await page.locator(".check").boundingBox())!.height,
      // The three text fields: their name, the line under the code, and who it is from.
      ...(await page.locator(".adjust input[type=text]").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))),
    ];
    expect(heights).toHaveLength(9);
    for (const height of heights) expect(height).toBeGreaterThan(43.5);
  });

  test("a sender in a right-to-left script is read 'from' first, not with 'from' in the middle of a wrapped name", async ({ page }) => {
    // Where "from" sits on its line against the name's words there: on a right-to-left line it is the rightmost.
    const fromPlace = () =>
      page
        .getByTestId("tree-tag")
        .first()
        .locator(".tag-from span")
        .evaluate((span) => {
          const range = document.createRange();
          range.setStart(span.firstChild!, 0);
          range.setEnd(span.firstChild!, span.firstChild!.textContent!.length);
          const word = range.getBoundingClientRect();
          const name = document.createRange();
          name.selectNodeContents(span.querySelector("bdi")!);
          const pieces = [...name.getClientRects()].filter((r) => Math.abs(r.top - word.top) < 2);
          return { dir: span.getAttribute("dir"), lines: Math.round(span.getBoundingClientRect().height / word.height), pieces: pieces.length, left: pieces.filter((r) => r.right <= word.left + 1).length, right: pieces.filter((r) => r.left >= word.right - 1).length };
        });
    const arabic = "فاطمة الزهراء وعائلتها الكبيرة";
    await open(page, `/print-preview?shape=tree-tag&sender=${encodeURIComponent(arabic)}`);
    await expect(page.locator(".tag-from bdi").first()).toHaveText(arabic);
    const rtl = await fromPlace();
    // Two lines: "from" and the name's first words on the first, read from the right; the rest under them.
    expect(rtl).toMatchObject({ dir: "rtl", lines: 2, right: 0 });
    expect(rtl.left).toBe(rtl.pieces);
    expect(rtl.pieces).toBeGreaterThan(0);
    // A name in a left-to-right script is unchanged: "from" leads on the left.
    await open(page, `/print-preview?shape=tree-tag&sender=${encodeURIComponent("Grandma Rose and Grandpa Peter")}`);
    expect(await fromPlace()).toMatchObject({ dir: null, left: 0 });
  });

  test("the code is at least 34 mm wide, and a 40-character name stays in its tag without moving it", async ({ page }) => {
    // Where the code sits inside its tag, in CSS pixels from the tag's top.
    const codeTop = async () => page.getByTestId("tree-tag").first().evaluate((tag) => tag.querySelector(".tag-qr img")!.getBoundingClientRect().top - tag.getBoundingClientRect().top);
    await open(page, "/print-preview?shape=tree-tag");
    const short = (await page.getByTestId("tree-tag").first().locator(".tag-qr img").boundingBox())!;
    expect(short.width / MM).toBeGreaterThanOrEqual(34);
    expect(short.height / MM).toBeGreaterThanOrEqual(34);
    const top = await codeTop();

    const long = "Maximiliana Alexandria Montgomery-Smithe"; // 40 characters
    expect(long).toHaveLength(40);
    await open(page, `/print-preview?shape=tree-tag&name=${encodeURIComponent(long)}`);
    const tag = page.getByTestId("tree-tag").first();
    const tagBox = (await tag.boundingBox())!;
    const name = (await tag.locator(".tag-name span").boundingBox())!;
    expect(name.x).toBeGreaterThanOrEqual(tagBox.x);
    expect(name.x + name.width).toBeLessThanOrEqual(tagBox.x + tagBox.width);
    // Every letter shows: nothing is cut off by the two-line limit.
    expect(await tag.locator(".tag-name span").evaluate((el) => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
    expect(await codeTop()).toBeCloseTo(top, 1);

    // A name in another script, with an emoji, and no name at all, hold the code where it is too.
    for (const other of ["美咲 🎄", ""]) {
      await open(page, `/print-preview?shape=tree-tag&name=${encodeURIComponent(other)}`);
      expect(await codeTop()).toBeCloseTo(top, 1);
    }
  });

  test("the tree can be left off, and nothing of the toolbar prints", async ({ page }) => {
    await open(page, "/print-preview?shape=tree-tag");
    await expect(page.locator(".tag-tree")).toHaveCount(4);
    await page.getByRole("checkbox", { name: "Show the tree" }).uncheck();
    await expect(page.locator(".tag-tree")).toHaveCount(0);
    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".toolbar")).toBeHidden();
    await expect(page.locator(".adjust")).toBeHidden();
    // Nor the site around it: the header, the account row, the footer.
    for (const part of ["header[data-app-hide]", "[data-account-bar]", "footer[data-app-hide]"]) await expect(page.locator(part)).toBeHidden();
  });

  test("on a 375 px phone the tags stand in one column, with nothing off the side", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await open(page, "/print-preview?shape=tree-tag");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    const [a, b] = await page.getByTestId("tree-tag").evaluateAll((tags) => tags.slice(0, 2).map((t) => t.getBoundingClientRect().left));
    expect(a).toBeCloseTo(b, 0);
  });

  test("prints on one page of A4 and one of Letter", async ({ page, browserName }, info) => {
    test.skip(browserName !== "chromium", "page.pdf is Chromium's");
    await open(page, "/print-preview?shape=tree-tag");
    for (const format of ["A4", "Letter"] as const) {
      const pdf = await page.pdf({ format, printBackground: true });
      await info.attach(`tree-tag-${format}.pdf`, { body: pdf, contentType: "application/pdf" });
      expect(pdfPages(pdf), format).toBe(1);
    }
  });

  test("in Spanish", async ({ page }) => {
    await open(page, "/es/print-preview?shape=tree-tag&lang=es&name=Luc%C3%ADa");
    const first = page.getByTestId("tree-tag").first();
    await expect(first.getByText("Para", { exact: true })).toBeVisible();
    await expect(first.getByText("Lucía", { exact: true })).toBeVisible();
    await expect(first.getByText("Escanear la mañana de Navidad")).toBeVisible();
    await expect(first.getByText("de Leo")).toBeVisible();
    await expect(page.getByRole("button", { name: "Imprimir la etiqueta" })).toBeVisible();
    await expect(page.getByText("Imprime cuatro etiquetas por página.", { exact: false })).toBeVisible();
  });

  test("the share screen offers it under the ways to send, above the QR card, when the publish stamped it, with the code's design in the link", async ({ page }) => {
    await page.goto("/print-preview/share");
    const row = page.getByTestId("tree-tag-row");
    await expect(row).toBeVisible();
    await expect(row.getByText("Comes with this gift")).toBeVisible();
    await expect(row.getByText("The Tree Tag", { exact: true })).toBeVisible();
    await expect(row.getByText("Print it and hang it on the tree. They scan it on Christmas morning.")).toBeVisible();
    const link = row.getByRole("link", { name: "Print The Tree Tag" });
    await expect(link).toHaveAttribute("href", /\/dashboard\/gift\/[0-9a-f-]+\/print\?shape=tree-tag&dots=rounded&/);
    // It sits right under the ways to send, above the QR card, so it is seen without scrolling far, and
    // its button is a 44 px target.
    const whatsapp = (await page.getByRole("link", { name: "WhatsApp" }).boundingBox())!;
    const qrTitle = (await page.getByText("QR card", { exact: true }).first().boundingBox())!;
    const box = (await row.boundingBox())!;
    expect(box.y).toBeGreaterThan(whatsapp.y);
    expect(box.y + box.height).toBeLessThan(qrTitle.y);
    // h-11, 44 px; a phone's fractional pixel ratio reads it as 43.9998.
    expect((await link.boundingBox())!.height).toBeGreaterThan(43.5);
    // The code's design travels with it, as it does to the print card.
    await page.getByRole("radio", { name: "Square" }).click();
    await expect(link).toHaveAttribute("href", /shape=tree-tag&dots=square&/);
    // And it is kept in this browser for that gift, so the dashboard's Tree Tag link (TreeTagRow
    // rememberFor) prints the same code later (lib/qr/remember.ts; tests/unit/qr-remember.test.ts).
    const giftId = (await link.getAttribute("href"))!.match(/\/dashboard\/gift\/([0-9a-f-]+)\/print/)![1];
    await expect.poll(() => page.evaluate((id) => localStorage.getItem(`ethos.qr-design.${id}`), giftId)).toMatch(/^dots=square&/);
  });

  test("the share screen offers nothing for a gift the publish did not stamp", async ({ page }) => {
    // Which gifts are stamped (the days, paid, a first send, the switch) is held by tests/unit/holiday-extras.test.ts.
    await page.goto("/print-preview/share?extra=0");
    await expect(page.getByRole("link", { name: "Print-ready card" })).toBeVisible();
    await expect(page.getByTestId("tree-tag-row")).toHaveCount(0);
  });

  test("a long sender prints whole on two lines, and can be changed, without moving the code", async ({ page }) => {
    const codeTop = async () => page.getByTestId("tree-tag").first().evaluate((tag) => tag.querySelector(".tag-qr img")!.getBoundingClientRect().top - tag.getBoundingClientRect().top);
    await open(page, "/print-preview?shape=tree-tag");
    const top = await codeTop();
    const fromBox = async () => (await page.getByTestId("tree-tag").first().locator(".tag-from").boundingBox())!;
    const height = (await fromBox()).height;

    const long = "Grandma Rose and Grandpa Peter"; // 30 characters
    expect(long).toHaveLength(30);
    await open(page, `/print-preview?shape=tree-tag&sender=${encodeURIComponent(long)}`);
    const from = page.getByTestId("tree-tag").first().locator(".tag-from span");
    await expect(from).toHaveText(`from ${long}`);
    // Nothing cut off: every letter fits its two lines, and the box keeps its height.
    expect(await from.evaluate((el) => el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    expect((await fromBox()).height).toBeCloseTo(height, 1);
    expect(await codeTop()).toBeCloseTo(top, 1);
    // Clear of the tree in the corner.
    const tree = (await page.getByTestId("tree-tag").first().locator(".tag-tree").boundingBox())!;
    const box = await fromBox();
    expect(box.x + box.width <= tree.x || box.y + box.height <= tree.y).toBe(true);

    // The toolbar changes who it is from, on every tag.
    await page.getByRole("textbox", { name: "From" }).fill("Mum and Dad");
    await expect(page.locator(".tag-from span")).toHaveText(Array(4).fill("from Mum and Dad"));
  });

  test("the longest sender the field takes prints whole, on screen and in print, in both languages", async ({ page }) => {
    const longest = "Grandma Rosalind and Grandpa Bartholomew"; // 40 characters, the field's limit
    expect(longest).toHaveLength(40);
    const whole = async () =>
      page.locator(".tag-from span").first().evaluate((el) => el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1);
    for (const [path, word] of [
      ["/print-preview?shape=tree-tag", "from"],
      ["/es/print-preview?shape=tree-tag&lang=es", "de"],
    ] as const) {
      await open(page, `${path}&sender=${encodeURIComponent(longest)}`);
      await expect(page.locator(".tag-from span").first()).toHaveText(`${word} ${longest}`);
      await page.evaluate(() => document.fonts.ready);
      expect(await whole()).toBe(true);
      await page.emulateMedia({ media: "print" });
      expect(await whole()).toBe(true);
      await page.emulateMedia({ media: "screen" });
    }
  });

  test("the line under the code says when to scan it, even when the QR designer gave the code a label", async ({ page }) => {
    // The designer's field suggests "for Mia ♡": on the tag that would print the name twice and no instruction.
    await open(page, `/print-preview?shape=tree-tag&label=${encodeURIComponent("for Mia ♡")}`);
    const first = page.getByTestId("tree-tag").first();
    await expect(first.locator(".tag-line")).toHaveText("Scan on Christmas morning");
    await expect(first.getByText("for Mia ♡", { exact: false })).toHaveCount(0);
    // The toolbar still changes it, on every tag.
    await page.getByRole("textbox", { name: "Line under the code" }).fill("Open me first");
    await expect(page.locator(".tag-line")).toHaveText(Array(4).fill("Open me first"));
  });

  test("the card prints as it did before the tag: the same words, every part in the same place", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop-chrome", "measured at the desktop width");
    await page.setViewportSize({ width: 1280, height: 720 });
    for (const [key, path] of [["en", "/print-preview"], ["es", "/es/print-preview?lang=es"]] as const) {
      await page.goto(path);
      await expect(page.locator(".sheet .card .qr img").first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      // The words and the number of cards exactly. The places were measured on the owner's Windows PC, and another font
      // renderer (Linux's) sets the same words wider or narrower: on Linux the centred address runs 13.6px wider, the
      // line under the name 5px. So every part keeps its place, its top, its height and its centre, within 3px, no
      // more; the card, the code and the sound line keep their whole box; a run of words may take the width its font gives it.
      const now = await measureCard(page);
      const was = before[key];
      expect(now.text).toBe(was.text);
      expect(now.cards).toBe(was.cards);
      expect(Object.keys(now.parts).sort(), "the same parts on the card").toEqual(Object.keys(was.parts).sort());
      const WORDS = ["head", "name", "line", "cta", "url"];
      for (const [part, numbers] of Object.entries(was.parts) as [string, number[]][]) {
        const got = now.parts[part];
        const where = `${key} ${part}: [${got.join(", ")}] against [${numbers.join(", ")}]`;
        expect(got, where).toHaveLength(numbers.length);
        if (numbers.length === 4) {
          const [left, top, width, height] = numbers;
          expect(Math.abs(got[0] + got[2] / 2 - (left + width / 2)), `${where}: its centre`).toBeLessThanOrEqual(3);
          expect(Math.abs(got[1] - top), `${where}: its top`).toBeLessThanOrEqual(3);
          expect(Math.abs(got[3] - height), `${where}: its height`).toBeLessThanOrEqual(3);
        }
        if (!WORDS.includes(part)) expect(Math.max(...numbers.map((n, i) => Math.abs(got[i] - n))), `${where}: its box`).toBeLessThanOrEqual(3);
      }
    }
  });
});
