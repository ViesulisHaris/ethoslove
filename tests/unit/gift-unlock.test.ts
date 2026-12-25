/**
 * The lock screen of a gift with a password. The password is compared by its hash, exact to the letter,
 * and a phone changes one between two people: the sender's keyboard starts it with a capital, leaves a
 * space after a suggested word and curls an apostrophe, and the recipient's box, which hides what is
 * typed, does none of that. In the week to 25 Dec 2026 sixteen of thirty-three tries were refused, and
 * one person gave up after three. Every other trouble (ten tries in ten minutes, a line that dropped)
 * was told as "That's not it", or left the button on "Checking…".
 */
import { readFileSync } from "node:fs";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const world = vi.hoisted(() => ({ password: "", asked: [] as (string | null)[], gone: false, limited: false, dropped: 0 }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: async () => !world.limited }));
vi.mock("@/lib/crypto", () => ({ seal: async (text: string) => `sealed:${text}` }));
vi.mock("@/lib/gift/public", () => ({
  passwordCookieName: (shortId: string) => `pw_${shortId}`,
  // As the database does it: the hash of exactly what was typed.
  fetchPublicGift: async (_shortId: string, password: string | null) => {
    world.asked.push(password);
    return world.gone || world.asked.length === world.dropped ? null : { requiresPassword: true, passwordOk: password === world.password };
  },
}));

const { POST } = await import("@/app/api/gift/[shortId]/unlock/route");
const { unlockAnswer } = await import("@/lib/gift/unlock-answer");

const SHORT = "abc234def";
const type = (password: string) =>
  POST(new NextRequest(`https://tryethos.io/api/gift/${SHORT}/unlock`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) }), { params: Promise.resolve({ shortId: SHORT }) });

beforeEach(() => {
  world.password = "";
  world.asked = [];
  world.gone = false;
  world.limited = false;
  world.dropped = 0;
});

describe("what a recipient types", () => {
  it.each([
    ["the very same", "rose", "rose"],
    ["a capital the sender's phone put there", "Rose", "rose"],
    ["a capital the recipient put there", "rose", "Rose"],
    ["a capital on every word", "New York", "new york"],
    ["all in capitals", "new york", "NEW YORK"],
    ["a space the sender's phone left behind", "Rose ", "rose"],
    ["a space the recipient's left behind", "rose", "rose "],
    ["a curly apostrophe", "Leo’s", "leo's"],
    ["accents and all", "Ángel", "ángel"],
  ])("opens it with %s", async (_what, set, typed) => {
    world.password = set;
    const answer = await type(typed);
    expect(answer.status).toBe(200);
    // The page asks again with what is in the cookie, so that has to be the one that opened it.
    expect(answer.cookies.get(`pw_${SHORT}`)?.value).toBe(`sealed:${set}`);
  });

  it("is asked as typed first, and nothing more is asked when that is right", async () => {
    world.password = "rose";
    await type("rose");
    expect(world.asked).toEqual(["rose"]);
  });

  it("is still a password: another word doesn't open it, and only a handful of ways of writing one are tried", async () => {
    world.password = "marmalade";
    for (const typed of ["rose", "marmalad", "marmalade1", "marma lade"]) expect((await type(typed)).status).toBe(401);
    world.asked = [];
    await type("it's our song, isn't it");
    expect(new Set(world.asked).size).toBe(world.asked.length);
    expect(world.asked.length).toBeLessThanOrEqual(12);
  });

  it("never says a word is wrong when nobody looked", async () => {
    // The second way of writing it, the right one, got no answer from the database.
    world.password = "Rose";
    world.dropped = 2;
    expect((await type("rose")).status).toBe(503);
    expect((await type("rose")).status).toBe(200);
    world.gone = true;
    expect((await type("rose")).status).toBe(404);
    world.gone = false;
    world.limited = true;
    expect((await type("rose")).status).toBe(429);
  });
});

describe("what the lock screen says", () => {
  it("tells a wrong word from too many tries, and both from a try that got no answer", () => {
    expect(unlockAnswer(200)).toBe("open");
    expect(unlockAnswer(401)).toBe("wrong");
    expect(unlockAnswer(429)).toBe("many");
    for (const status of [null, 0, 400, 404, 500, 502, 504]) expect(unlockAnswer(status)).toBe("failed");
  });

  // Read from the source: the screen needs a browser, and tests/unit has none.
  it("has its own sentence for each, in both languages, and never waits for ever", () => {
    const screen = readFileSync("src/components/gift/lock-screen.tsx", "utf8");
    for (const key of ["wrong", "many", "failed"]) expect(screen.match(new RegExp(`\\b${key}: "`, "g")), key).toHaveLength(2);
    expect(screen).toMatch(/\.catch\(\(\) => null\)/);
    expect(screen).toMatch(/unlockAnswer\(/);
    expect(screen).toMatch(/\.abort\(\)/);
  });

  it("gets a password the sender's phone hasn't changed on the way in", () => {
    const extras = readFileSync("src/components/editor/sections/extras.tsx", "utf8");
    const box = extras.slice(extras.indexOf(`id="password"\n`.replace("\n", extras.includes("\r\n") ? "\r\n" : "\n")), extras.indexOf("passwordKept ? ("));
    for (const attribute of [`autoCapitalize="none"`, `autoCorrect="off"`, `spellCheck={false}`]) expect(box).toContain(attribute);
  });
});
