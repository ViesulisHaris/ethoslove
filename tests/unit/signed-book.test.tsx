/**
 * The Signed Book (src/templates/signed-book), a group card: a book everyone signed, a page a person.
 *
 * Held here: the maths that lays a flat page onto the picture's page and onto the turning leaf (a homography, as CSS
 * `matrix3d`), which pictures a turn plays, a finger's drag, where the paper is heard, how the words are sized and where
 * they go on the page, what is kept for the tab, and the gift itself drawn with none, three and twenty-five notes,
 * keeping the contract for other people's words.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GiftContribution, GiftData } from "@/lib/gift/schema";
import { edgeCase } from "@/templates/_shared/e2e/edge-cases";
import { FRAME, FRAMES, META } from "@/templates/signed-book/art-map";
import {
  CONTENT_H,
  CONTENT_W,
  LEAN,
  RELEASE_AT,
  STRIPS,
  TURN_DEGS,
  TURN_END,
  TURN_STEPS,
  degAt,
  TURN_MS,
  dissolve,
  dragTo,
  flatLeaf,
  framePair,
  invert,
  leafAt,
  leafInk,
  leafStep,
  mapPoint,
  pageQuad,
  photoWindow,
  quickest,
  readPicture,
  rectToQuad,
  rustleCue,
  settleEase,
  settleTo,
  signedArea,
  squareToQuad,
  stripFacing,
  stripQuad,
  turnEase,
  turnPair,
  turnPicture,
  turnPictures,
  underClip,
  type Quad,
} from "@/templates/signed-book/geometry";
import { keep, keptKey, recall } from "@/templates/signed-book/kept";
import { MARGIN, NAME_BOX, counted, handOf, hasPhoto, nameSize, noteBox, noteSize, pagesOf, previewPage, spillsOut, titleSize, WINDOW } from "@/templates/signed-book/pages";
import { PageInk, PagePhoto, type PageWords } from "@/templates/signed-book/Page";
import { COPY, FIRST_ART, Template } from "@/templates/signed-book/Template";
import { demoData } from "@/templates/signed-book/demo-data";
import { manifest } from "@/templates/signed-book/manifest";
import { template } from "@/templates/signed-book";
import type { SignedBookFields } from "@/templates/signed-book/schema";

const close = (a: readonly number[], b: readonly number[], eps = 1e-6) => a.every((v, i) => Math.abs(v - b[i]) < eps);

/** Reads a CSS matrix3d back into a function from an element's own (x, y) to where it is drawn. */
function fromMatrix3d(css: string): (x: number, y: number) => [number, number] {
  const m = /matrix3d\(([^)]+)\)/.exec(css)![1].split(",").map(Number);
  return (x, y) => {
    const X = m[0] * x + m[4] * y + m[12];
    const Y = m[1] * x + m[5] * y + m[13];
    const W = m[3] * x + m[7] * y + m[15];
    return [X / W, Y / W];
  };
}

const QUAD: Quad = [
  [72, 281],
  [453, 267],
  [500, 857],
  [22, 861],
];

describe("laying a flat page onto the picture's page", () => {
  it("takes the unit square's corners to the quad's, whatever its perspective", () => {
    const H = squareToQuad(QUAD);
    const corners = [mapPoint(H, 0, 0), mapPoint(H, 1, 0), mapPoint(H, 1, 1), mapPoint(H, 0, 1)];
    corners.forEach((c, i) => expect(close(c, QUAD[i])).toBe(true));
    // a parallelogram is the affine case
    const para: Quad = [
      [0, 0],
      [10, 2],
      [13, 12],
      [3, 10],
    ];
    expect(close(mapPoint(squareToQuad(para), 1, 1), [13, 12])).toBe(true);
  });

  it("undoes itself: a point through the homography and back is where it started", () => {
    const H = squareToQuad(QUAD);
    const back = invert(H);
    for (const [u, v] of [
      [0.2, 0.3],
      [0.9, 0.1],
      [0.5, 0.95],
    ]) {
      const [x, y] = mapPoint(H, u, v);
      expect(close(mapPoint(back, x, y), [u, v])).toBe(true);
    }
  });

  it("as a CSS matrix3d, lays an element's box (and any part of it) exactly on the quad", () => {
    const at = fromMatrix3d(rectToQuad(0, 0, CONTENT_W, CONTENT_H, QUAD));
    expect(close(at(0, 0), QUAD[0], 1e-4)).toBe(true);
    expect(close(at(CONTENT_W, 0), QUAD[1], 1e-4)).toBe(true);
    expect(close(at(CONTENT_W, CONTENT_H), QUAD[2], 1e-4)).toBe(true);
    expect(close(at(0, CONTENT_H), QUAD[3], 1e-4)).toBe(true);
    // a strip of the box, from its own left edge, onto a quad of its own
    const strip = fromMatrix3d(rectToQuad(100, 0, 50, CONTENT_H, QUAD));
    expect(close(strip(100, 0), QUAD[0], 1e-4)).toBe(true);
    expect(close(strip(150, CONTENT_H), QUAD[2], 1e-4)).toBe(true);
  });
});

describe("the pictures and their anchors", () => {
  it("has every picture the book plays, from the wide shot to every turn in its four versions", () => {
    for (const name of LEAN) expect(FRAMES).toContain(name);
    expect(FRAMES).toContain("book-read-print");
    // the lean: the wide shot, seventeen pictures in between, the reading view
    expect(LEAN).toHaveLength(19);
    expect(LEAN[0]).toBe("book-open");
    expect(LEAN[1]).toBe("book-lean-01");
    expect(LEAN[18]).toBe("book-read");
    // the turn: a picture every five degrees to 110, then four as the leaf's shadow goes; plain and with a print under
    // it all the way, with a print on the leaf while its face is seen
    expect(TURN_DEGS).toEqual([...Array.from({ length: 22 }, (_, i) => 5 * (i + 1)), 120, 130, 145, 160]);
    expect(TURN_STEPS).toBe(26);
    for (const deg of TURN_DEGS) {
      const d = String(deg).padStart(3, "0");
      for (const s of deg <= 70 ? ["", "-u", "-l", "-ul"] : ["", "-u"]) expect(FRAMES).toContain(`book-turn-${d}${s}`);
    }
    expect(FIRST_ART).toEqual(LEAN.map((n) => `/art/signed-book/${n}.webp`));
    expect(template.assets?.(demoData.en)).toEqual(FIRST_ART);
  });

  it("picks the turn's pictures by whether the leaf and the page under it have a photo", () => {
    expect(turnPicture(3, false, false)).toBe("book-turn-015");
    expect(turnPicture(3, false, true)).toBe("book-turn-015-u");
    expect(turnPicture(3, true, false)).toBe("book-turn-015-l");
    expect(turnPicture(3, true, true)).toBe("book-turn-015-ul");
    // past 70° the leaf shows its back: the same with a print on its face or without
    expect(turnPicture(20, true, false)).toBe("book-turn-100");
    expect(turnPicture(20, true, true)).toBe("book-turn-100-u");
    const all = turnPictures(true, false);
    expect(all).toHaveLength(TURN_END + 1);
    expect(all[0]).toBe("book-read-print");
    expect(all[1]).toBe("book-turn-005-l");
    expect(all[14]).toBe("book-turn-070-l");
    expect(all[15]).toBe("book-turn-075");
    expect(all[TURN_END]).toBe("book-read");
    // never a picture that is not there
    for (const lp of [false, true]) for (const up of [false, true]) for (const name of turnPictures(lp, up)) expect(FRAMES).toContain(name);
    expect(readPicture(false)).toBe("book-read");
  });

  it("puts the print's window inside the page, at its head, a little turned", () => {
    const [tl, tr, br, bl] = photoWindow();
    for (const [u, v] of [tl, tr, br, bl]) {
      expect(u).toBeGreaterThan(0.05);
      expect(u).toBeLessThan(0.95);
      expect(v).toBeGreaterThan(0);
      expect(v).toBeLessThan(0.45);
    }
    expect(tr[0] - tl[0]).toBeGreaterThan(0.3);
    expect(bl[1] - tl[1]).toBeGreaterThan(0.15);
    // the note starts under the print
    expect(noteBox(true).top).toBeGreaterThan(Math.max(br[1], bl[1]));
  });

  it("reads the page's corners in frame pixels, the same on the reading and the turn pictures", () => {
    const q = pageQuad("book-read");
    const raw = META["book-read"].pageRight as [number, number][];
    expect(close(q[0], [raw[0][0] * FRAME.w, raw[0][1] * FRAME.h])).toBe(true);
    expect(pageQuad("book-turn-020-ul")).toEqual(q);
  });
});

describe("the turning leaf", () => {
  const flat = flatLeaf();

  it("starts flat on the page and passes through each picture's own leaf at its step", () => {
    expect(leafAt(0)).toEqual(flat);
    for (let k = 1; k <= TURN_STEPS; k++) {
      expect(leafStep(k), `step ${k}`).not.toBeNull();
      expect(leafAt(k)).toEqual(leafStep(k));
    }
    expect(leafAt(TURN_END)).toBeNull();
    // flat, its head and foot are the page's own edges
    const q = pageQuad("book-read");
    expect(close(flat.top[0], q[0])).toBe(true);
    expect(close(flat.top[STRIPS], q[1])).toBe(true);
    expect(close(flat.bottom[STRIPS], q[2])).toBe(true);
  });

  it("moves without a jump between two pictures, and holds while one of them is shown", () => {
    const a = leafAt(2.5)!;
    const b = leafAt(2.501)!;
    expect(Math.hypot(a.top[STRIPS][0] - b.top[STRIPS][0], a.top[STRIPS][1] - b.top[STRIPS][1])).toBeLessThan(1);
    // in the first three tenths of a step the picture and the words stay on the step's own leaf
    expect(leafAt(3.2)).toEqual(leafStep(3));
    expect(turnPair(3.2)).toEqual({ lower: 3, frac: 0 });
    expect(turnPair(3.8).frac).toBe(1);
    expect(dissolve(0.5)).toBeCloseTo(0.5);
  });

  it("never steps the leaf's far edge more than a sixth of the page between two pictures (seven pictures did a third)", () => {
    const q = pageQuad("book-read");
    const width = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
    let worst = 0;
    for (let k = 0; k < TURN_STEPS; k++) {
      const a = k === 0 ? flat : leafStep(k)!;
      const b = leafStep(k + 1)!;
      // only while the leaf is in the picture
      if (TURN_DEGS[k] > 110) break;
      worst = Math.max(worst, Math.hypot(a.top[STRIPS][0] - b.top[STRIPS][0], a.top[STRIPS][1] - b.top[STRIPS][1]));
    }
    expect(worst).toBeGreaterThan(0);
    // the widest step is mid-turn, where the leaf stands toward the camera: 115 px of a 763 px page
    expect(worst).toBeLessThan(width / 6);
  });

  it("knows the leaf's angle at every position: 0 at rest, the pictures' own at each step, 180 on the other side", () => {
    expect(degAt(0)).toBe(0);
    expect(degAt(1)).toBe(5);
    expect(degAt(1.5)).toBeCloseTo(7.5);
    expect(degAt(22)).toBe(110);
    expect(degAt(TURN_STEPS)).toBe(160);
    expect(degAt(TURN_END)).toBe(180);
    expect(degAt(-3)).toBe(0);
    expect(degAt(99)).toBe(180);
    for (let p = 0; p < TURN_END; p += 0.25) expect(degAt(p + 0.25)).toBeGreaterThan(degAt(p));
  });

  it("inks a strip only while its face is toward the reader", () => {
    for (let i = 0; i < STRIPS; i++) expect(stripFacing(flat, i)).toBe(1);
    // by the last step the leaf has gone over: its back is seen
    const over = leafStep(21)!;
    expect(Array.from({ length: STRIPS }, (_, i) => stripFacing(over, i)).filter((f) => f > 0).length).toBeLessThan(3);
    // which way round the corners go is what says so
    expect(Math.sign(signedArea(stripQuad(flat, 0)))).not.toBe(0);
  });

  it("fades the leaf's words as it stands up, and they are gone by 75°", () => {
    expect(leafInk(0)).toBe(1);
    expect(leafInk(12)).toBe(1); // 60°
    expect(leafInk(13.5)).toBeCloseTo(0.5); // 67.5°
    expect(leafInk(15)).toBe(0); // 75°
    expect(leafInk(TURN_END)).toBe(0);
  });

  it("cuts the leaf's outline out of the page under it", () => {
    const clip = underClip(leafAt(3))!;
    expect(clip.startsWith("polygon(evenodd,")).toBe(true);
    // the frame's outline, closed (5 points), then the leaf's 34 and back to its first
    expect(clip.split(",").length - 1).toBe(5 + 2 * (STRIPS + 1) + 1);
    expect(underClip(null)).toBeUndefined();
  });
});

describe("a finger, the film and the sound", () => {
  it("turns forward as the finger goes left, and only as far as the turn goes", () => {
    expect(dragTo(0, 300, 300, 400)).toBe(0);
    expect(dragTo(0, 300, 300 - 0.7 * 400 * 0.5, 400)).toBeCloseTo(TURN_END / 2);
    expect(dragTo(0, 300, -2000, 400)).toBe(TURN_END);
    expect(dragTo(TURN_END, 50, 400, 400)).toBeLessThan(TURN_END);
    expect(dragTo(TURN_END, 50, 5000, 400)).toBe(0);
  });

  it("finishes a turn let go past the middle, and falls back before it", () => {
    expect(settleTo(RELEASE_AT + 0.1)).toBe(TURN_END);
    expect(settleTo(RELEASE_AT - 0.1)).toBe(0);
  });

  it("is heard where the leaf is quickest, not where the movement starts", () => {
    expect(quickest(turnEase)).toBeCloseTo(0.5, 1);
    expect(quickest(settleEase)).toBeLessThan(0.02);
    const film = rustleCue(TURN_MS, turnEase, 0);
    const centre = film.delay + film.ms / 2000;
    expect(Math.abs(centre - TURN_MS / 2000)).toBeLessThan(0.02);
    // after a finger lets go the leaf is quickest at once: the sound starts with it
    expect(rustleCue(500, settleEase, 0.04).delay).toBeCloseTo(0.04, 2);
  });

  it("cross-fades the right pair of pictures", () => {
    expect(framePair(0, 8)).toEqual({ lower: 0, frac: 0 });
    expect(framePair(8, 8)).toEqual({ lower: 7, frac: 1 });
    expect(framePair(3.25, 8)).toEqual({ lower: 3, frac: 0.25 });
  });
});

const words: PageWords = { title: "Thirty-one years", forLine: "for Mrs. Okafor", signed: "signed by 7 people", more: "and one more,", from: "from Dana", read: "read the letter", photoOf: (n) => `${n}’s photo` };
const LONG_WORD = "Donaudampfschifffahrtsgesellschaftskapitänsmütze";

describe("the pages and their words", () => {
  const notes = demoData.en.contributions!;

  it("are the title, one page a person in the card's order, and the hand-over to the letter", () => {
    const pages = pagesOf(notes);
    expect(pages.map((p) => p.key)).toEqual(["title", ...notes.map((n) => n.key), "last"]);
    expect(pagesOf([]).map((p) => p.kind)).toEqual(["title", "last"]);
    expect(pages.filter(hasPhoto)).toHaveLength(2);
    expect(counted(2, 9)).toEqual({ n: 3, total: 9 });
    expect(previewPage(0)).toBe(0);
    expect(previewPage(3)).toBe(1);
  });

  it("sets a note smaller as it gets longer, and smaller still under a print", () => {
    let last = Infinity;
    for (const len of [10, 60, 100, 150, 200, 220]) {
      expect(noteSize(len, false)).toBeLessThanOrEqual(last);
      last = noteSize(len, false);
      expect(noteSize(len, true)).toBeLessThan(noteSize(len, false));
    }
    expect(nameSize(24)).toBeLessThan(nameSize(5));
    expect(titleSize(80)).toBeLessThan(titleSize(10));
  });

  it("keeps the words clear of the gutter and the fore-edge, and the name at the foot", () => {
    expect(MARGIN.left).toBeGreaterThanOrEqual(0.09);
    expect(MARGIN.right).toBeGreaterThanOrEqual(0.09);
    expect(noteBox(false).bottom).toBeLessThan(NAME_BOX.top);
    expect(NAME_BOX.bottom).toBeLessThan(0.97);
    expect(WINDOW).toHaveLength(4);
  });

  it("writes each person's hand a little differently, the same every time, and only a little", () => {
    expect(handOf("signed00a1")).toEqual(handOf("signed00a1"));
    expect(handOf("signed00a1")).not.toEqual(handOf("signed00a2"));
    for (const n of notes) {
      const h = handOf(n.key);
      expect(Math.abs(h.tilt)).toBeLessThanOrEqual(1.1);
      expect(h.scale).toBeGreaterThanOrEqual(0.96);
      expect(h.scale).toBeLessThanOrEqual(1.04);
    }
  });

  it("draws a name and a note as plain text in their own direction, never as markup or a link", () => {
    const note: GiftContribution = { key: "k000000001", name: "<b>Sam</b> https://evil.com", note: "**bold** <script>x</script> see evil.com", photo: { url: "/demo/photos/p8.jpg", width: 800, height: 1200 } };
    const [, page] = pagesOf([note]);
    const html = renderToStaticMarkup(<PageInk page={page} words={words} />);
    expect(html).toContain("&lt;b&gt;Sam&lt;/b&gt; https://evil.com");
    expect(html).toContain("**bold** &lt;script&gt;x&lt;/script&gt; see evil.com");
    expect(html).not.toMatch(/<a\b|<form|<input|<textarea|<script/);
    expect(html.match(/dir="auto"/g)!.length).toBeGreaterThanOrEqual(2);
    expect(html.match(/overflow-wrap:anywhere/g)!.length).toBeGreaterThanOrEqual(2);
    // the photo: its own size, the person's name in its words, never an empty alt
    const photo = renderToStaticMarkup(<PagePhoto page={page} words={words} lazy />);
    expect(photo).toContain('width="800"');
    expect(photo).toContain('height="1200"');
    expect(photo).toContain('loading="lazy"');
    expect(photo).toMatch(/alt="&lt;b&gt;Sam&lt;\/b&gt; https:\/\/evil.com’s photo"/);
    expect(photo).toContain("object-cover");
  });

  it("starts the long note's first word at the left and lets it break, and sets Arabic from the right", () => {
    const [, page] = pagesOf([{ key: "k000000002", name: "Wolfeschlegelsteinhausen", note: `${LONG_WORD} and then every single thing` }]);
    const html = renderToStaticMarkup(<PageInk page={page} words={words} />);
    expect(html).toContain(LONG_WORD);
    expect(html).toMatch(/<blockquote dir="auto"/);
  });
});

describe("where the reader had got to, kept for the tab", () => {
  const store = () => {
    const m = new Map<string, string>();
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m } as unknown as Storage & { m: Map<string, string> };
  };

  it("keeps a page past the first and gives it back only while the book still has it", () => {
    const s = store();
    const key = keptKey("Nora", "Tom", ["a", "b", "c"]);
    keep(s, key, 3);
    expect(recall(s, key, 5)).toBe(3);
    expect(recall(s, key, 3)).toBeNull();
    keep(s, key, 0);
    expect(recall(s, key, 5)).toBeNull();
    expect(keptKey("Nora", "Tom", ["a", "b"])).not.toBe(key);
    expect(key).not.toMatch(/Nora|Tom/);
    expect(recall(null, key, 5)).toBeNull();
  });
});

describe("the gift drawn as the editor's still frame", () => {
  const still = (data: GiftData<SignedBookFields>) => renderToStaticMarkup(<Template data={data} mode="preview" />);
  const withNotes = (n: number): GiftData<SignedBookFields> => (edgeCase(template as never, "en", `notes-${n}`) ?? demoData.en) as GiftData<SignedBookFields>;

  it("with no notes yet: the title page, and nothing to press", () => {
    const html = still({ ...demoData.en, contributions: [] });
    expect(html).toContain('data-page="0"');
    expect(html).toContain('data-pages="2"');
    expect(html).toContain("Thirty-one years of Room 12");
    expect(html).not.toMatch(/<button/);
  });

  it("with three notes: open on the first person's page, so the sender sees a note in place", () => {
    const data = withNotes(3);
    expect(data.contributions).toHaveLength(3);
    const html = still(data);
    expect(html).toContain('data-page="1"');
    expect(html).toContain('data-pages="5"');
    expect(html).toContain(data.contributions![0].name);
    expect(html).not.toMatch(/<a\b|<form/);
  });

  it("with twenty-five long notes, in both languages, without a crash", () => {
    for (const locale of ["en", "es"] as const) {
      const data = edgeCase(template as never, locale, "notes-25-long") as GiftData<SignedBookFields>;
      expect(data.contributions).toHaveLength(25);
      const html = still(data);
      expect(html).toContain('data-pages="27"');
      expect(html).toContain(data.contributions![0].note);
    }
  });

  it("follows the list as it changes: a note taken out of the front moves the still frame to the next person", () => {
    const data = withNotes(3);
    const html = still({ ...data, contributions: data.contributions!.slice(1) });
    expect(html).toContain(data.contributions![1].name);
    expect(html).not.toContain(`>${data.contributions![0].note}<`);
  });
});

describe("its own words", () => {
  it("has every line in both languages", () => {
    expect(Object.keys(COPY.es).sort()).toEqual(Object.keys(COPY.en).sort());
    for (const line of Object.values(COPY.es)) expect(line.trim().length).toBeGreaterThan(0);
  });

  it("is a group card of at least three and at most twenty-five, with room for a 220-letter note", () => {
    expect(manifest.features.group).toEqual({ min: 3, max: 25, noteMax: 220, photos: true });
  });
});

describe("words fitted to their box the same at any picture size", () => {
  // Measured in the title box at 11 pw: its glyphs reach 7 px past a 205 px box at the full-size pictures (95 px type).
  const title = { scrollH: 212, room: 205, scrollW: 687, clientW: 687, fontPx: 95.04 };
  const scaled = (m: typeof title, k: number) => ({ scrollH: m.scrollH * k, room: m.room * k, scrollW: m.scrollW * k, clientW: m.clientW * k, fontPx: m.fontPx * k });

  it("a face's tall letters past a tightly led line are not a spill, at half, full or double size", () => {
    for (const k of [0.5, 1, 2]) expect(spillsOut(scaled(title, k))).toBe(false);
  });

  it("a line that does not fit is a spill at every size", () => {
    const over = { ...title, scrollH: title.room + title.fontPx * 1.08 };
    for (const k of [0.5, 1, 2]) expect(spillsOut(scaled(over, k))).toBe(true);
    const wide = { ...title, scrollW: title.clientW + title.fontPx * 0.4 };
    for (const k of [0.5, 1, 2]) expect(spillsOut(scaled(wide, k))).toBe(true);
  });

  it("the answer never changes with the scale alone", () => {
    for (let over = -10; over <= 60; over += 1.5) {
      const m = { ...title, scrollH: title.room + over };
      const answers = [0.25, 0.5, 1, 2, 4].map((k) => spillsOut(scaled(m, k)));
      expect(new Set(answers).size).toBe(1);
    }
  });
});
