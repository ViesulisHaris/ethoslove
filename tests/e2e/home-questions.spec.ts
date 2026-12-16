import { expect, test } from "@playwright/test";
import en from "../../messages/en.json";
import es from "../../messages/es.json";

/**
 * The front page says in plain words what Ethos is, what a gift costs, that it opens in a browser
 * with no app, how fast it arrives and that it goes to any country: five questions in one closed row
 * under the games, and the same five as FAQPage data. An assistant asked for "a digital gift to send
 * today" quotes the sites whose front page states these (16 Dec 2026), and reads the page without
 * running its script, so every answer has to be in the HTML as served, with the price filled in and
 * no placeholder left.
 */
const PRICE = /(?:[$€£]\d+\.\d{2}|\d+,\d{2}\s(?:€|US\$|GBP))/;

type Node = { "@type"?: string; mainEntity?: { name: string; acceptedAnswer: { text: string } }[] };

for (const [home, messages] of [["/", en], ["/es", es]] as const) {
  test(`${home}: the five questions are in the page as served, in its FAQ data and its description, with a price`, async ({ request }) => {
    const html = await (await request.get(home)).text();
    const questions = messages.platform.questions.items;
    expect(questions).toHaveLength(5);

    const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const nodes: Node[] = blocks.flatMap((b) => (Array.isArray(b["@graph"]) ? b["@graph"] : [b]));
    const faq = nodes.filter((n) => n["@type"] === "FAQPage");
    expect(faq, "one FAQPage node").toHaveLength(1);
    expect(faq[0].mainEntity?.map((q) => q.name)).toEqual(questions.map((q) => q.q));

    const answers = faq[0].mainEntity!.map((q) => q.acceptedAnswer.text);
    for (const answer of answers) expect(answer, "a placeholder was left in").not.toMatch(/[{}]/);
    expect(answers[1], "the price answer names a price").toMatch(PRICE);

    // What people read is what machines read: each question and answer is in the HTML, in the closed row.
    const text = html.replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"');
    for (const [i, answer] of answers.entries()) {
      expect(text, questions[i].q).toContain(`>${questions[i].q}</dt>`);
      expect(text, answer.slice(0, 40)).toContain(`>${answer}</dd>`);
    }

    const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
    expect(description).toMatch(PRICE);
    expect(description).not.toMatch(/[{}]/);
    expect(description.length).toBeLessThanOrEqual(160);
  });

  test(`${home}: the questions are one closed row that opens, and the page does not scroll sideways`, async ({ page }) => {
    await page.goto(home);
    const section = page.getByTestId("home-questions");
    await section.scrollIntoViewIfNeeded();
    const row = section.locator("summary");
    await expect(row).toHaveCount(1);
    await expect(row).toHaveText(messages.platform.questions.title);
    await expect(section.locator("details[open]")).toHaveCount(0);
    await expect(section.locator("dt").first()).toBeHidden();
    // Tall enough for a thumb.
    expect((await row.boundingBox())?.height).toBeGreaterThanOrEqual(44);

    await row.click();
    await expect(section.locator("dt")).toHaveText(messages.platform.questions.items.map((q) => q.q));
    await expect(section.locator("dd").nth(1)).toBeVisible();
    await expect(section.locator("dd").nth(1)).toContainText(PRICE);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

    await row.click();
    await expect(section.locator("details[open]")).toHaveCount(0);
  });
}
