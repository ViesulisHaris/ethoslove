/** The coupon as a flat sheet of the page's own, before it is laid on the picture: its shape on the desk, seen from above. */
export const SHEET = { w: 666, h: 1099 } as const;
export const COVER = { w: 672, h: 158 } as const;

export type Coupon = { readonly good: string; readonly small: string };
type Ours = { readonly coupons: readonly string[]; readonly small: readonly string[]; readonly final: string; readonly nobody: string };

/** The book as it is torn through: the sender's coupons, ours where there are none, and small print under every one. */
export function bookOf(own: { coupons: readonly string[]; smallPrint: readonly string[]; final: string }, sender: string, ours: Ours): { coupons: readonly Coupon[]; final: string } {
  const theirs = own.coupons.map((c) => c.trim());
  const mine = theirs.some(Boolean);
  const who = sender.trim() || ours.nobody;
  const goods = mine ? theirs : ours.coupons;
  const coupons = goods
    .map((good, i) => {
      const said = own.smallPrint[i]?.trim();
      return { good, small: said || ours.small[i % ours.small.length].replaceAll("{sender}", who) };
    })
    .filter((c) => c.good);
  return { coupons, final: own.final.trim() || ours.final };
}

/** Small print is known by its star. */
export const starred = (small: string) => (small.startsWith("*") ? small : `* ${small}`);

/** How wide a letter of the headline is, of its size: the widest of the five faces a sender can choose, near enough. */
const EM = 0.54;

/** The size of the headline, in the sheet's pixels: one line as big as it goes, two when it would get too small for that. */
export function headline(text: string): { readonly size: number; readonly lines: 1 | 2 } {
  const room = SHEET.w * 0.74;
  const one = room / Math.max(1, text.length * EM);
  if (one >= 41 || !text.includes(" ")) return { size: Math.min(76, one), lines: 1 };
  const longest = Math.max(...balanced(text).map((l) => l.length));
  return { size: Math.min(47, room / (longest * EM)), lines: 2 };
}
/** Two lines of about the same length. */
export function balanced(text: string): [string, string] {
  const words = text.split(" ");
  let best: [string, string] = [text, ""];
  let off = Infinity;
  for (let i = 1; i < words.length; i++) {
    const pair: [string, string] = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const d = Math.abs(pair[0].length - pair[1].length);
    if (d < off) [best, off] = [pair, d];
  }
  return best;
}
/** The size of the small print: as small as is funny, smaller when there is much of it. */
export const smallSize = (text: string) => (text.length > 96 ? 20.5 : 22.5);

/** Where the one torn off `i`th comes to lie on the pile, from where it was in the book, and how it is turned. */
export const pile = (i: number) => ({ x: 366 + [0, 26, -18, 34, 8][i % 5], y: 948 + [0, -14, 12, -26, -8][i % 5], turn: 22 + [0, 9, -7, 15, 3][i % 5] });
