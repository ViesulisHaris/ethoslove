/**
 * What a play (scripts/lib/plays/<slug>.mjs) is handed: a finger, a way to find things, a wait, and
 * `shot`, which the player gives a meaning (a picture, a poster, nothing).
 *
 * A play goes through one of the ten gifts of December 2026 the way a recipient does, from the
 * first touch to the end of the letter. tests/e2e/december-gifts.spec.ts runs them against the
 * site, and scripts/capture-thumbnails.mjs films them.
 */
export const DECEMBER_GIFTS = ["the-ornament", "the-stocking", "northern-lights", "christmas-cracker", "build-a-snowman", "box-of-chocolates", "darkroom", "the-last-piece", "fireflies", "the-fine-print"];

/** Not part of a cover: the pulsing dot and the line that say what to do, and the button to the letter. */
export const NOT_ON_A_COVER = "[data-cue], [data-testid=hint], [data-testid=read] { visibility: hidden !important; }";

/** For the films: the moment that is the gift's cover, and the moment its film ends on. */
export const DECEMBER_FILMS = {
  "the-ornament": ["lit", "back"],
  "the-stocking": ["after2", "held5"],
  "northern-lights": ["line", "line"],
  "christmas-cracker": ["whole", "answer"],
  "build-a-snowman": ["done", "done"],
  "box-of-chocolates": ["open", "bitten3"],
  darkroom: ["lit", "look"],
  "the-last-piece": ["missing", "done"],
  fireflies: ["name", "name"],
  "the-fine-print": ["seen", "after1"],
};

export function hands(page, { shot = async () => {}, reduce = false, lang = "en" } = {}) {
  const { width: w, height: h } = page.viewportSize();
  const wait = (ms) => page.waitForTimeout(ms);
  /** From a to b with the button down; `at`: { 0.8: async () => … } is done on the way, finger still down. */
  const drag = async (a, b, { steps = 18, ms = 14, hold = 0, up = true, at = {} } = {}) => {
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    const stops = Object.entries(at).map(([k, f]) => [Math.round(Number(k) * steps), f]);
    for (let i = 1; i <= steps; i++) {
      await page.mouse.move(a.x + ((b.x - a.x) * i) / steps, a.y + ((b.y - a.y) * i) / steps);
      await wait(ms);
      for (const [n, f] of stops) if (n === i) await f();
    }
    if (hold) await wait(hold);
    if (up) await page.mouse.up();
  };
  const centre = async (sel) => {
    const b = await page.locator(sel).first().boundingBox();
    if (!b) throw new Error(`no box: ${sel}`);
    return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height, left: b.x, top: b.y };
  };
  /** The letter, to its last step. */
  const letter = async (max = 14) => {
    for (let i = 0; i < max; i++) {
      await wait(reduce ? 250 : 950);
      await shot(`letter${i}`);
      const next = page.getByTestId("step-next");
      if (!(await next.count()) || (await next.isDisabled())) break;
      await next.click();
    }
  };
  return { page, shot, wait, drag, centre, letter, say: () => {}, w, h, lang, phone: w < 700 || h < 500, reduce, opt: {} };
}
