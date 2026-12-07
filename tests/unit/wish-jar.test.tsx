/**
 * The Wish Jar (src/templates/wish-jar), a group card: a glass jar of rolled notes, one from each person, pulled out one at
 * a time and unrolled. Held here: the projective map that sets the words into the sheet, which jar picture shows for how
 * many notes are left, the pull, the opening film and its sounds, how the words are fitted, what is kept for the tab, and
 * the template drawn with none, three and twenty-five notes.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GiftContribution, GiftData } from "@/lib/gift/schema";
import { edgeCase } from "@/templates/_shared/e2e/edge-cases";
import { CUTOUTS, FRAME, FRAMES } from "@/templates/wish-jar/art-map";
import { matrix3dFor, project, squareToQuad, type Quad } from "@/templates/wish-jar/homography";
import { keep, keptKey, recall } from "@/templates/wish-jar/kept";
import {
  COVER_STEP,
  DROP,
  DROP_OVER_MOUTH,
  FOOT_CLEAR,
  LEAST_STOP,
  FILM_MS,
  FLY,
  LAST_STEP,
  MOST,
  NOTE_SIZES,
  OPEN_CUES,
  PHOTO_MOST,
  PULL_CLEAR,
  RESTING,
  ROLL,
  ROLL_HIT,
  TEXT,
  TEXT_H,
  TEXT_W,
  UNROLL,
  UNROLL_FASTEST_S,
  artFor,
  closer,
  closing,
  follow,
  footOf,
  handOf,
  jarName,
  lying,
  noteStep,
  notesIn,
  opening,
  paperFoot,
  photoBox,
  progressOf,
  pulledFrame,
  released,
  restFrame,
  revealTo,
  rollAt,
  stopStep,
} from "@/templates/wish-jar/scene";
import { COPY, Template, Words } from "@/templates/wish-jar/Template";
import { demoData } from "@/templates/wish-jar/demo-data";
import { manifest } from "@/templates/wish-jar/manifest";
import { template } from "@/templates/wish-jar";
import type { WishJarFields } from "@/templates/wish-jar/schema";

const near = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;

/** Applies a CSS matrix3d (column-major) to a point of the box, with the projective division. */
function apply(matrix: string, x: number, y: number): [number, number] {
  const m = matrix
    .replace(/^matrix3d\(|\)$/g, "")
    .split(",")
    .map(Number);
  const X = m[0] * x + m[4] * y + m[12];
  const Y = m[1] * x + m[5] * y + m[13];
  const W = m[3] * x + m[7] * y + m[15];
  return [X / W, Y / W];
}

describe("the words set into the sheet in perspective", () => {
  const quads: Quad[] = [
    [
      [10, 20],
      [110, 20],
      [114, 220],
      [6, 220],
    ],
    // a plain rectangle and a parallelogram: no division needed
    [
      [0, 0],
      [50, 0],
      [50, 80],
      [0, 80],
    ],
    [
      [5, 5],
      [65, 15],
      [70, 95],
      [10, 85],
    ],
    // a strongly keystoned one
    [
      [30, 0],
      [70, 0],
      [100, 100],
      [0, 100],
    ],
  ];

  it("carries the unit square's corners onto the quad's, in order", () => {
    for (const q of quads) {
      const p = squareToQuad(q);
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ].forEach(([u, v], i) => {
        const [x, y] = project(p, u, v);
        expect(
          near(x, q[i][0], 1e-6) && near(y, q[i][1], 1e-6),
          `corner ${i} of ${JSON.stringify(q)}`,
        ).toBe(true);
      });
    }
  });

  it("as a CSS matrix3d, lays a box of any size onto the quad", () => {
    for (const q of quads) {
      for (const [w, h] of [
        [372, 590],
        [1, 1],
        [800, 120],
      ]) {
        const m = matrix3dFor(w, h, q);
        expect(m).toMatch(/^matrix3d\((-?[\d.e+-]+,){15}-?[\d.e+-]+\)$/);
        const corners = [apply(m, 0, 0), apply(m, w, 0), apply(m, w, h), apply(m, 0, h)];
        corners.forEach(([x, y], i) => {
          expect(near(x, q[i][0], 1e-4), `x of corner ${i}`).toBe(true);
          expect(near(y, q[i][1], 1e-4), `y of corner ${i}`).toBe(true);
        });
        // the middle of the box lands inside the quad
        const [mx, my] = apply(m, w / 2, h / 2);
        expect(mx).toBeGreaterThan(Math.min(...q.map((p) => p[0])));
        expect(mx).toBeLessThan(Math.max(...q.map((p) => p[0])));
        expect(my).toBeGreaterThan(Math.min(...q.map((p) => p[1])));
        expect(my).toBeLessThan(Math.max(...q.map((p) => p[1])));
      }
    }
  });

  it("the sheet's own writing area is the render's quad, on the open sheet and inside it", () => {
    expect(TEXT).toHaveLength(4);
    const open = CUTOUTS[UNROLL[LAST_STEP]];
    for (const [x, y] of TEXT) {
      expect(x).toBeGreaterThan(open[0]);
      expect(x).toBeLessThan(open[0] + open[2]);
      expect(y).toBeGreaterThan(open[1]);
      expect(y).toBeLessThan(open[1] + open[3]);
    }
    expect(TEXT_W).toBeGreaterThan(0.5 * FRAME.w);
    expect(TEXT_H).toBeGreaterThan(0.4 * FRAME.h);
  });
});

describe("which jar picture shows", () => {
  it("with twenty-five notes, a roll a note: m-1 lying and one standing; empty, the bare jar", () => {
    expect(restFrame(0, 25)).toBe("jar-s00");
    expect(restFrame(1, 25)).toBe("jar-u00");
    expect(restFrame(8, 25)).toBe("jar-u07");
    expect(restFrame(25, 25)).toBe("jar-u24");
    // pulled: the same rolls lying and nothing in the mouth (the roll is the cut-out)
    expect(pulledFrame(1, 25)).toBe("jar-s00");
    expect(pulledFrame(8, 25)).toBe("jar-s07");
    expect(pulledFrame(25, 25)).toBe("jar-s24");
  });

  it("with fewer notes the jar still starts full and goes down by the same share a note (the owner, 7 Dec 2026)", () => {
    // eight notes: the film in which the pile looked the same for the first three taken
    expect(Array.from({ length: 8 }, (_, i) => lying(8 - i, 8))).toEqual([24, 21, 17, 14, 10, 7, 3, 0]);
    expect(restFrame(8, 8)).toBe("jar-u24");
    expect(pulledFrame(8, 8)).toBe("jar-s24");
    expect(restFrame(7, 8)).toBe("jar-u21");
    expect(restFrame(1, 8)).toBe("jar-u00");
    expect(restFrame(0, 8)).toBe("jar-s00");
    // a small group's jar is not drawn brim-full: at most four rolls a note
    expect(Array.from({ length: 3 }, (_, i) => lying(3 - i, 3))).toEqual([8, 4, 0]);
    expect(lying(1, 1)).toBe(0);
  });

  it("every note taken out leaves a smaller pile, whatever the size of the group, and the last leaves none", () => {
    for (let total = 2; total <= MOST; total++) {
      for (let m = total; m > 1; m--) expect(lying(m - 1, total), `${m - 1} of ${total}`).toBeLessThan(lying(m, total));
      expect(lying(1, total)).toBe(0);
      expect(lying(total, total)).toBeLessThanOrEqual(MOST - 1);
      // seven notes or more fill the jar
      if (total >= 7) expect(lying(total, total)).toBe(MOST - 1);
    }
  });

  it("is clamped: more than the jar has pictures for, or fewer than none, never asks for a picture that does not exist", () => {
    for (const total of [-3, 0, 1, 8, 25, 40]) {
      for (const n of [-3, -1, 0, 1, 12, 25, 26, 40]) {
        expect(FRAMES as readonly string[]).toContain(restFrame(n, total));
        expect(FRAMES as readonly string[]).toContain(pulledFrame(n, total));
      }
    }
    expect(restFrame(40, 40)).toBe(restFrame(25, 25));
  });

  it("has a picture for every count, both kinds, from none to twenty-five (or falls back to the nearest that has come in)", () => {
    for (let k = 0; k < MOST; k++) {
      for (const kind of ["s", "u"] as const) {
        const name = jarName(kind, k);
        expect(FRAMES as readonly string[]).toContain(name);
        if ((FRAMES as readonly string[]).includes(`jar-${kind}${String(k).padStart(2, "0")}`))
          expect(name).toBe(`jar-${kind}${String(k).padStart(2, "0")}`);
      }
    }
  });

  it("a note pulled from a jar of m: the jar under it changes only once the paper hangs past where the roll stood", () => {
    const foot = ROLL[1] + ROLL[3];
    expect(revealTo(COVER_STEP)).toBeGreaterThan(foot);
    if (COVER_STEP > 0) expect(revealTo(COVER_STEP - 1)).toBeLessThanOrEqual(foot);
  });

  it("the first screen's pictures are the jar, the pull and the sheet, not all fifty", () => {
    const art = artFor(8);
    expect(art).toContain("/art/wish-jar/jar-u24.webp");
    expect(art).toContain("/art/wish-jar/jar-s24.webp");
    expect(art).toContain("/art/wish-jar/roll.webp");
    expect(art).toContain(`/art/wish-jar/${UNROLL[LAST_STEP]}.webp`);
    expect(art.length).toBeLessThanOrEqual(22);
    expect(artFor(0)).toContain("/art/wish-jar/jar-s00.webp");
    expect(template.assets?.(demoData.en)).toEqual(artFor(demoData.en.contributions?.length ?? 0));
  });
});

describe("the pull", () => {
  it("follows a finger mostly upward, a little sideways, leaning a little, and hardly down at all", () => {
    const up = follow(0, -0.2);
    expect(up.y).toBeCloseTo(-0.2);
    expect(follow(0, 0.3).y).toBeLessThanOrEqual(0.012);
    const side = follow(0.2, -0.2);
    expect(Math.abs(side.x)).toBeLessThan(0.2);
    expect(Math.abs(side.rot)).toBeLessThanOrEqual(10);
    expect(Math.abs(side.rot)).toBeGreaterThan(0);
  });

  it("let go low it drops back; clear of the jar, or flicked, it is out", () => {
    expect(released(follow(0, -0.05), 0)).toBe("back");
    expect(released(follow(0, -PULL_CLEAR - 0.01), 0)).toBe("out");
    expect(released(follow(0, -0.05), 2)).toBe("out");
    // a flick needs some movement: a tap with a twitch is not one
    expect(released(follow(0, -0.005), 2)).toBe("back");
    expect(released(RESTING, 0)).toBe("back");
  });

  it("the roll's tap area is round the roll and inside the picture", () => {
    expect(ROLL_HIT[0]).toBeLessThanOrEqual(ROLL[0]);
    expect(ROLL_HIT[0] + ROLL_HIT[2]).toBeGreaterThanOrEqual(ROLL[0] + ROLL[2]);
    expect(ROLL_HIT[0]).toBeGreaterThanOrEqual(0);
    expect(ROLL_HIT[0] + ROLL_HIT[2]).toBeLessThanOrEqual(1);
    // 44 px on the smallest phone (360 wide)
    expect(ROLL_HIT[2] * 360).toBeGreaterThanOrEqual(44);
  });
});

describe("the opening film and putting it down", () => {
  it("flies the roll, hands over to the sheet, and unrolls it from the first step to the last", () => {
    const start = opening(0);
    expect(start.roll).not.toBeNull();
    expect(start.roll!.dx).toBeCloseTo(0);
    expect(start.roll!.dy).toBeCloseTo(0);
    expect(start.roll!.opacity).toBe(1);
    expect(start.sheet.opacity).toBe(0);
    // by the end of the flight the roll has given way to the sheet's first picture
    const landed = opening(FLY - 1e-6);
    expect(landed.roll!.opacity).toBeLessThan(0.01);
    expect(landed.sheet.opacity).toBeGreaterThan(0.99);
    expect(opening(FLY + 0.01).roll).toBeNull();
    expect(opening(1).sheet.step).toBeCloseTo(LAST_STEP);
    // never back: the unrolling only goes down
    let last = -1;
    for (let t = FLY; t <= 1; t += 0.01) {
      const step = opening(t).sheet.step;
      expect(step).toBeGreaterThanOrEqual(last - 1e-9);
      last = step;
    }
    // the jar is dimmed to about 45 %
    expect(opening(1).veil).toBeCloseTo(0.55);
  });

  it("starts the flight from wherever a finger left the roll", () => {
    const from = follow(0.05, -0.1);
    const f = opening(0, from).roll!;
    expect(f.dy).toBeCloseTo(from.y);
    expect(f.dx).toBeCloseTo(from.x);
    expect(f.rot).toBeCloseTo(from.rot);
  });

  it("the words are never ahead of the paper: shown only above the roll at every step", () => {
    for (let k = 0; k <= LAST_STEP; k++) expect(revealTo(k)).toBeLessThan(rollAt(k));
    expect(revealTo(LAST_STEP)).toBeGreaterThan(TEXT[3][1]);
  });

  it("puts it down: rolls back up, then leaves downward and the jar is lit again", () => {
    expect(closing(0).sheet.step).toBeCloseTo(LAST_STEP);
    expect(closing(0.6).sheet.step).toBe(0);
    expect(closing(1).drop).toBe(1);
    expect(closing(1).sheet.opacity).toBe(0);
    expect(closing(1).veil).toBeCloseTo(0);
  });

  it("is held closer on a short screen, and never past the picture's height", () => {
    expect(closer(844, LAST_STEP).k).toBe(1);
    const low = closer(342, LAST_STEP);
    expect(low.k).toBeGreaterThan(1.1);
    const open = CUTOUTS[UNROLL[LAST_STEP]];
    expect(open[1] - low.lift + open[3] * low.k).toBeLessThanOrEqual(1);
    expect(closer(342, 0).k).toBe(1);
  });

  it("its sounds are where the movement is: the rustle of the unrolling spans its quickest moment", () => {
    const fastest = UNROLL_FASTEST_S;
    expect(fastest).toBeGreaterThan((FILM_MS * FLY) / 1000);
    expect(fastest).toBeLessThan(FILM_MS / 1000);
    expect(OPEN_CUES.unroll.delay).toBeLessThan(fastest);
    expect(OPEN_CUES.unroll.delay + OPEN_CUES.unroll.ms / 1000).toBeGreaterThan(fastest);
  });
});

describe("unrolling only as far as the words need", () => {
  it("maps the content's foot onto the frame through the quad", () => {
    expect(footOf(0)).toBeCloseTo(TEXT[0][1], 4);
    expect(footOf(1)).toBeCloseTo(Math.max(TEXT[2][1], TEXT[3][1]), 4);
    expect(footOf(0.5)).toBeGreaterThan(footOf(0.4));
    expect(footOf(-1)).toBe(footOf(0));
    expect(footOf(2)).toBe(footOf(1));
  });

  it("stops at the first step whose roll clears the words by a margin, and never earlier", () => {
    for (let v = 0; v <= 1.0001; v += 0.01) {
      const k = stopStep(v);
      expect(k).toBeGreaterThanOrEqual(LEAST_STOP);
      expect(k).toBeLessThanOrEqual(LAST_STEP);
      if (k < LAST_STEP) {
        // the roll never touches a word
        expect(revealTo(k)).toBeGreaterThanOrEqual(footOf(v) + FOOT_CLEAR);
        // and it is the first that does (from the least on)
        if (k > LEAST_STOP) expect(revealTo(k - 1)).toBeLessThan(footOf(v) + FOOT_CLEAR);
      }
    }
  });

  it("a short note stops short; a long one, or one not yet measured, opens the whole sheet", () => {
    expect(stopStep(0)).toBe(LEAST_STOP);
    expect(LEAST_STOP).toBe(6);
    expect(stopStep(0.2)).toBeLessThan(LAST_STEP);
    // a full writing box takes the sheet to its last steps, the roll still clear of the last word
    expect(stopStep(1)).toBeGreaterThanOrEqual(LAST_STEP - 1);
    expect(stopStep(0.8)).toBeGreaterThan(stopStep(0.3));
    expect(stopStep(null)).toBe(LAST_STEP);
    expect(stopStep(undefined)).toBe(LAST_STEP);
    expect(stopStep(Number.NaN)).toBe(LAST_STEP);
    // more words never unroll less paper
    let last = 0;
    for (let v = 0; v <= 1; v += 0.02) {
      expect(stopStep(v)).toBeGreaterThanOrEqual(last);
      last = stopStep(v);
    }
  });

  it("unrolls to the stop, and rolls back up from it", () => {
    const k = stopStep(0.25);
    expect(k).toBeLessThan(LAST_STEP);
    expect(opening(1, RESTING, k).sheet.step).toBeCloseTo(k);
    let most = 0;
    for (let t = 0; t <= 1; t += 0.01) most = Math.max(most, opening(t, RESTING, k).sheet.step);
    expect(most).toBeLessThanOrEqual(k + 1e-9);
    expect(closing(0, k).sheet.step).toBeCloseTo(k);
    expect(closing(0.6, k).sheet.step).toBe(0);
    for (let t = 0; t <= 1; t += 0.01)
      expect(closing(t, k).sheet.step).toBeLessThanOrEqual(k + 1e-9);
  });

  it("the paper's foot is the roll's top edge, inside its cut-out", () => {
    for (let k = 0; k <= LAST_STEP; k++) {
      const f = paperFoot(k);
      expect(f).toBeGreaterThan(0);
      expect(f).toBeLessThan(1);
      const box = CUTOUTS[UNROLL[k]];
      expect(box[1] + f * box[3]).toBeCloseTo(revealTo(k), 6);
    }
  });

  it("a sheet stopped short is held closer only as far as the picture's height; the falling roll passes the mouth within its fall", () => {
    for (let k = LEAST_STOP; k <= LAST_STEP; k++) {
      const near = closer(342, k, k);
      expect(near.k).toBeGreaterThan(1);
      // the roll at its foot stays inside the picture
      const top = CUTOUTS[UNROLL[k]][1];
      expect(
        top - near.lift + (rollAt(k) + (rollAt(k) - revealTo(k)) - top) * near.k,
      ).toBeLessThanOrEqual(1);
    }
    expect(DROP_OVER_MOUTH).toBeGreaterThan(0);
    expect(DROP_OVER_MOUTH).toBeLessThan(1);
    expect(DROP_OVER_MOUTH * DROP).toBeGreaterThan(
      ROLL[1] - CUTOUTS[UNROLL[0]][1] - CUTOUTS[UNROLL[0]][3],
    );
  });
});

describe("fitting the words", () => {
  it("a longer note, or one with a photo, starts smaller; never past the smallest size", () => {
    expect(noteStep(30, false)).toBeLessThan(noteStep(170, false));
    expect(noteStep(30, true)).toBeGreaterThan(noteStep(30, false));
    expect(noteStep(180, true)).toBeLessThan(NOTE_SIZES.length);
  });

  it("a photo is printed in its own shape, at most 38 % of the writing area's height and never wider than it", () => {
    for (const [w, h] of [
      [1080, 1920],
      [1024, 1024],
      [1600, 800],
      [4000, 1000],
      [0, 0],
    ]) {
      const box = photoBox(w, h);
      expect(box.h).toBeLessThanOrEqual(TEXT_H * PHOTO_MOST + 1e-9);
      expect(box.w).toBeLessThanOrEqual(TEXT_W);
      if (w && h) expect(box.w / box.h).toBeCloseTo(w / h, 5);
    }
  });

  it("each person's hand is a little their own, and the same every time", () => {
    expect(handOf("wishjar0a1")).toEqual(handOf("wishjar0a1"));
    expect(handOf("wishjar0a1")).not.toEqual(handOf("wishjar0a2"));
    const h = handOf("e2e0000003");
    expect(Math.abs(h.rot)).toBeLessThan(2);
    expect(h.size).toBeGreaterThan(0.9);
    expect(h.size).toBeLessThan(1.1);
  });

  it("other people's words are plain text in their own direction: never markup, never a link", () => {
    const note: GiftContribution = {
      key: "k000000001",
      name: "<b>Sam</b>",
      note: "Look at https://evil.example <img src=x onerror=alert(1)> **bold**",
      photo: { url: "/x.webp", width: 800, height: 600 },
    };
    const html = renderToStaticMarkup(<Words note={note} s={COPY.en} />);
    expect(html).not.toMatch(/<a\b|<b>|<img src="x"|<strong>/);
    expect(html).toContain("&lt;b&gt;Sam&lt;/b&gt;");
    expect(html.match(/dir="auto"/g)).toHaveLength(2);
    expect(html).toMatch(/overflow-wrap:anywhere|\[overflow-wrap:anywhere\]/);
    // the photo's box is reserved from its own size, and it is named for its person
    expect(html).toContain('width="800"');
    expect(html).toContain('height="600"');
    expect(html).toContain('alt="a photo from &lt;b&gt;Sam&lt;/b&gt;"');
    expect(html).toContain('loading="lazy"');
    // an Arabic name in our own sentence is isolated
    const arabic = renderToStaticMarkup(
      <Words note={{ ...note, name: "عبد الرحمن" }} s={COPY.es} />,
    );
    expect(arabic).toContain("una foto de ⁨عبد الرحمن⁩");
  });
});

describe("what is kept for the tab", () => {
  const store = () => {
    const map = new Map<string, string>();
    return {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
      removeItem: (k: string) => void map.delete(k),
      map,
    } as unknown as Storage & { map: Map<string, string> };
  };

  it("keeps the notes read, and takes back only those still in this jar", () => {
    const s = store();
    const key = keptKey("Rose", "Ellie", ["a", "b", "c"]);
    keep(s, key, ["a", "c"]);
    expect(recall(s, key, ["a", "b", "c"])).toEqual(["a", "c"]);
    expect(recall(s, key, ["a", "b"])).toEqual(["a"]);
    keep(s, key, []);
    expect(recall(s, key, ["a", "b", "c"])).toEqual([]);
  });

  it("another jar is another key, and nothing in it names the gift", () => {
    expect(keptKey("Rose", "Ellie", ["a"])).not.toBe(keptKey("Rose", "Ellie", ["b"]));
    expect(keptKey("Rose", "Ellie", ["a"])).not.toMatch(/Rose|Ellie/);
  });

  it("storage that is broken or missing keeps nothing and breaks nothing", () => {
    const broken = {
      getItem: () => "{not json",
      setItem: () => {
        throw new Error("full");
      },
      removeItem: () => undefined,
    } as unknown as Storage;
    expect(recall(broken, "k", ["a"])).toEqual([]);
    expect(() => keep(broken, "k", ["a"])).not.toThrow();
    expect(recall(null, "k", ["a"])).toEqual([]);
  });
});

describe("the template", () => {
  const withNotes = (n: number, locale: "en" | "es" = "en"): GiftData<WishJarFields> => {
    const demo = demoData[locale];
    const base = demo.contributions ?? [];
    return {
      ...demo,
      contributions: Array.from({ length: n }, (_, i) => ({
        ...base[i % base.length],
        key: `t${String(i).padStart(9, "0")}`,
      })),
    };
  };

  for (const n of [0, 1, 2, 3, 8, 25]) {
    it(`draws a jar of ${n} in the editor's still frame: the full jar, nothing to press, no sound`, () => {
      const html = renderToStaticMarkup(<Template data={withNotes(n)} mode="preview" />);
      expect(html).toContain(`data-jar="${restFrame(n, n)}"`);
      expect(html).not.toMatch(/<button|<audio|<video/);
      expect(html).not.toContain(COPY.en.pull);
    });
  }

  for (const n of [0, 3, 25]) {
    it(`plays with ${n} notes: the jar, and a roll to pull while any are left`, () => {
      for (const locale of ["en", "es"] as const) {
        const html = renderToStaticMarkup(<Template data={withNotes(n, locale)} mode="demo" />);
        expect(html).toContain(`data-jar="${restFrame(n, n)}"`);
        if (n > 0) {
          expect(html).toContain(`aria-label="${COPY[locale].pullButton}"`);
          expect(html).toContain(COPY[locale].pull);
        } else {
          expect(html).not.toContain(COPY[locale].pullButton);
          // with nothing to read, the letter is there at once
          expect(html).toContain('data-testid="wish-letter"');
        }
        expect(html).not.toMatch(/\bundefined\b|\bNaN\b/);
      }
    });
  }

  it("never holds more notes than the jar has pictures for", () => {
    expect(notesIn(Array.from({ length: 30 }, (_, i) => i))).toHaveLength(MOST);
    expect(notesIn(undefined)).toEqual([]);
    const html = renderToStaticMarkup(<Template data={withNotes(25)} mode="preview" />);
    expect(html).toContain('data-jar="jar-u24"');
  });

  it("draws every test case's notes (the long ones, the plain ones, min and max) without a word of ours missing", () => {
    for (const name of ["notes-3", "notes-25-long", "notes-12-plain", "min", "max"]) {
      const data = edgeCase(template as never, "en", name) as GiftData<WishJarFields> | null;
      expect(data, name).not.toBeNull();
      const html = renderToStaticMarkup(<Template data={data!} mode="live" />);
      expect(html, name).toContain(
        `data-jar="${restFrame(Math.min(MOST, data!.contributions?.length ?? 0), Math.min(MOST, data!.contributions?.length ?? 0))}"`,
      );
    }
  });

  it("progress climbs with the notes read and stays under the letter's", () => {
    expect(progressOf(0, 8)).toBeLessThan(progressOf(4, 8));
    expect(progressOf(8, 8)).toBeLessThanOrEqual(65);
    expect(progressOf(0, 0)).toBe(5);
  });

  it("every line of its own is in both languages, and the hints are short", () => {
    expect(Object.keys(COPY.es).sort()).toEqual(Object.keys(COPY.en).sort());
    for (const locale of ["en", "es"] as const) {
      for (const [k, line] of Object.entries(COPY[locale]))
        expect(line.trim(), `${locale}.${k}`).not.toBe("");
      expect(COPY[locale].pull.length).toBeLessThan(20);
    }
  });

  it("declares itself a group card of three to twenty-five, with photos", () => {
    expect(manifest.features.group).toEqual({ min: 3, max: 25, noteMax: 180, photos: true });
  });
});
