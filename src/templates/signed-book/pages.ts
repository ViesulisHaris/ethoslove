import type { GiftContribution } from "@/lib/gift/schema";
import { hashString, mulberry32 } from "../_shared/random";
import { photoWindow, printFoot } from "./geometry";

/**
 * What is on each page, and how the words are set on it. A page's words are laid out in a box of the page's own shape
 * (geometry.ts, CONTENT_W × CONTENT_H), in units of a hundredth of its width (`pw`), so they come out the same on any
 * screen and on any resolution of the pictures.
 */
export type BookPage =
  | { kind: "title"; key: "title" }
  | { kind: "note"; key: string; note: GiftContribution; index: number }
  | { kind: "last"; key: "last" };

/** The book in order: its title page, one page a person in the card's order, and the page that hands over to the letter. */
export function pagesOf(notes: readonly GiftContribution[]): BookPage[] {
  return [{ kind: "title", key: "title" }, ...notes.map((note, index): BookPage => ({ kind: "note", key: note.key, note, index })), { kind: "last", key: "last" }];
}

export const hasPhoto = (page: BookPage | undefined): boolean => page?.kind === "note" && !!page.note.photo;

/** Where a page opens in the editor's still frame: on the first person's page, so the sender sees a note in place; else the title. */
export const previewPage = (notes: number) => (notes > 0 ? 1 : 0);

/** "3 of 9": the page in hand, counted from one, and how many there are. */
export const counted = (page: number, pages: number) => ({ n: Math.min(pages, Math.max(1, page + 1)), total: pages });

// ---------- where the words go, as shares of the page (u across from the gutter, v down from the head) ----------

/** Clear of the gutter's shadow on the left, and of the fore-edge on the right. */
export const MARGIN = { left: 0.115, right: 0.09 } as const;
/** The name's line at the foot of the page. */
export const NAME_BOX = { top: 0.835, bottom: 0.94, width: 0.66 } as const;
/** The print's window on the page (its four corners), and where its paper ends. */
export const WINDOW = photoWindow();
export const PRINT_FOOT = printFoot();

/** The note's box: under the print when there is one (the lower ~45% of the page), else from near the head. */
export function noteBox(photo: boolean): { top: number; bottom: number } {
  return { top: photo ? Math.min(0.5, PRINT_FOOT + 0.045) : 0.085, bottom: NAME_BOX.top - 0.012 };
}

/**
 * Whether set words spill out of their box. Everything is measured against the type's own size, never a count of
 * pixels: the box is laid out at the picture's full size, so a pixel slack would be generous at one picture size and
 * miserly at another. A face's tall letters and tails reach past a tightly led line by part of an em (about 0.07 em for
 * the display face at 1.08), which is not spilling; a line that does not fit spills by more than a whole line.
 */
export const SPILL_SLACK_EM = 0.3;
export const SPILL_WIDE_EM = 0.05;
export function spillsOut(m: { scrollH: number; room: number; scrollW: number; clientW: number; fontPx: number }): boolean {
  return m.scrollH > m.room + SPILL_SLACK_EM * m.fontPx || m.scrollW > m.clientW + SPILL_WIDE_EM * m.fontPx;
}

/**
 * The note's size by its length, in steps, in pw. Chosen for the handwriting faces at the note's longest (220 letters)
 * in the room each kind of page has; anything a face sets wider is brought down further by measuring (FitText).
 */
export function noteSize(length: number, photo: boolean): number {
  const steps: readonly [number, number][] = photo
    ? [
        [50, 8.6],
        [90, 7.8],
        [140, 7.0],
        [190, 6.3],
        [Infinity, 5.8],
      ]
    : [
        [50, 10.6],
        [90, 9.4],
        [140, 8.4],
        [190, 7.6],
        [Infinity, 7.0],
      ];
  return steps.find(([most]) => length <= most)![1];
}

/** The smallest a note is ever set, in pw: still about 12 px on a small phone. */
export const NOTE_LEAST = 3.6;

/** The signature's size by its length, in pw: a short name large, as people sign; a long one smaller, on two lines at most. */
export function nameSize(length: number): number {
  return length <= 10 ? 10 : length <= 16 ? 8.4 : 6.8;
}
export const NAME_LEAST = 3.8;

/** The title page's title, set as print: large when short. */
export function titleSize(length: number): number {
  return length <= 18 ? 13 : length <= 34 ? 11 : length <= 56 ? 9 : 7.4;
}
export const TITLE_LEAST = 4.2;

/**
 * A person's hand: each page leans and sits a little differently, so twenty-five pages do not look set in type. Seeded
 * from the note's own key, so the same on the server, in the browser and on every replay; small on purpose.
 */
export function handOf(key: string): { tilt: number; scale: number; lead: number; nudge: number; signTilt: number } {
  const rnd = mulberry32(hashString(`${key}|signed-book`));
  return {
    tilt: -1.1 + rnd() * 2.2,
    scale: 0.96 + rnd() * 0.08,
    lead: 1.26 + rnd() * 0.1,
    nudge: -0.8 + rnd() * 1.6,
    signTilt: -4.5 + rnd() * 3,
  };
}
