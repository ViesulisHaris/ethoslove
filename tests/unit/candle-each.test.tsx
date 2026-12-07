/**
 * A Candle Each, a group card (docs/GROUP.md): a birthday cake with a candle for each person.
 *
 * Held here: the maths the pictures are read by (which cake, where each wick is, how a flame sits on it, which candle
 * a finger meant, where the card is held up, the words laid onto the card's own surface), what is kept for the tab,
 * and the template drawn with none, three and twenty-five notes, plainly, as the contract says.
 */
import { existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GiftContribution, GiftData } from "@/lib/gift/schema";
import { CUTOUTS, FRAME, FRAMES, META } from "@/templates/candle-each/art-map";
import {
  ASPECT,
  BLOW_S,
  CARD_ASPECT,
  CARD_QUAD,
  LEAST,
  MOST,
  NOTE_STEPS,
  READABLE_PX,
  WICK_SINK,
  artFor,
  blowDelays,
  cakeNames,
  candlesFor,
  fitTries,
  flameBox,
  flameHeight,
  flickerOf,
  photoBox,
  pickCandle,
  placeCard,
  stageOn,
  stretchFor,
  tipsFor,
  warmth,
} from "@/templates/candle-each/cake";
import { keep, keptKey, recall } from "@/templates/candle-each/kept";
import { mapPoint, quadBox, quadMatrix, squareToQuad, type Quad } from "@/templates/candle-each/quad";
import { demoData } from "@/templates/candle-each/demo-data";
import { manifest } from "@/templates/candle-each/manifest";
import { template } from "@/templates/candle-each";
import { COPY, Template, WishCard } from "@/templates/candle-each/Template";
import type { CandleEachFields } from "@/templates/candle-each/schema";

const close = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;

function memory(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k) => map.get(k) ?? null,
    key: (i) => [...map.keys()][i] ?? null,
    removeItem: (k) => void map.delete(k),
    setItem: (k, v) => void map.set(k, String(v)),
  };
}

const notesOf = (n: number): GiftContribution[] => Array.from({ length: n }, (_, i) => ({ key: `k${String(i).padStart(9, "0")}`, name: `Person ${i + 1}`, note: `Wish number ${i + 1}.` }));
const withNotes = (n: number, locale: "en" | "es" = "en"): GiftData<CandleEachFields> => ({ ...demoData[locale], contributions: notesOf(n) });

describe("the words laid onto the card", () => {
  const quad: Quad = [
    [10, 20],
    [110, 18],
    [118, 160],
    [4, 150],
  ];

  it("takes the box's four corners to the quad's four, clockwise from the top left", () => {
    const { w, h } = { w: 200, h: 300 };
    const corners: [number, number][] = [
      [0, 0],
      [w, 0],
      [w, h],
      [0, h],
    ];
    corners.forEach(([x, y], i) => {
      const [px, py] = mapPoint(quad, w, h, x, y);
      expect(close(px, quad[i][0], 1e-6) && close(py, quad[i][1], 1e-6), `corner ${i}: ${px},${py}`).toBe(true);
    });
  });

  it("is affine for a parallelogram and the identity for a box laid on itself", () => {
    expect(squareToQuad([
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ])).toEqual([1, 0, 0, 0, 1, 0, 0, 0]);
    expect(quadMatrix([
      [0, 0],
      [50, 0],
      [50, 80],
      [0, 80],
    ], 50, 80)).toBe("matrix3d(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1)");
  });

  it("the card's quad is inside the card, a hair wider at its foot, and its box is the quad's own size", () => {
    for (const [x, y] of CARD_QUAD) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(1);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(1);
    }
    expect(CARD_QUAD[2][0] - CARD_QUAD[3][0]).toBeGreaterThan(CARD_QUAD[1][0] - CARD_QUAD[0][0]);
    const box = quadBox(CARD_QUAD);
    expect(box.w).toBeGreaterThan(0.7);
    expect(box.h).toBeGreaterThan(0.8);
  });
});

describe("the pictures", () => {
  it("has a dark cake and a lit one for every count from 3 to 25, each on disk, each with a wick per candle", () => {
    for (let n = LEAST; n <= MOST; n++) {
      const { off, on } = cakeNames(n);
      expect(FRAMES).toContain(off);
      expect(FRAMES).toContain(on);
      for (const name of [off, on]) expect(existsSync(`public/art/candle-each/${name}.webp`), name).toBe(true);
      const tips = tipsFor(n);
      expect(tips).toHaveLength(n);
      for (const [x, y] of tips) {
        expect(x).toBeGreaterThan(0.2);
        expect(x).toBeLessThan(0.8);
        expect(y).toBeGreaterThan(0.38);
        expect(y).toBeLessThan(0.55);
      }
    }
    expect(CUTOUTS.card).toBeDefined();
    expect(CUTOUTS.flame).toBeDefined();
    expect(META.card).toBeDefined();
    expect(artFor(9)).toEqual(["/art/candle-each/cake-09-off.webp", "/art/candle-each/cake-09-on.webp", "/art/candle-each/flame.webp", "/art/candle-each/card.webp"]);
  });

  it("uses the three-candle cake under three notes and never more than twenty-five", () => {
    expect([0, 1, 2, 3, 9, 25, 30].map(candlesFor)).toEqual([3, 3, 3, 3, 9, 25, 25]);
    expect(template.assets?.(withNotes(1))).toEqual(artFor(3));
    expect(template.assets?.(withNotes(25))).toEqual(artFor(25));
  });

  it("stands each flame with its wick a little into its foot, smaller on a crowded cake", () => {
    expect(flameHeight(3)).toBeCloseTo(0.055);
    expect(flameHeight(25)).toBeCloseTo(0.04);
    for (let n = LEAST; n < MOST; n++) expect(flameHeight(n + 1)).toBeLessThan(flameHeight(n));
    const tip: [number, number] = [0.5, 0.45];
    const { box, origin } = flameBox(tip, 9);
    // the flame's own wick point, in the stage
    expect(box[0] + origin[0] * box[2]).toBeCloseTo(tip[0], 6);
    expect(box[1] + origin[1] * box[3]).toBeCloseTo(tip[1] + WICK_SINK * flameHeight(9), 6);
    // wick to tip is the flame's height
    const meta = META.flame as { wick: [number, number]; tip: [number, number] };
    const span = ((meta.wick[1] - meta.tip[1]) / CUTOUTS.flame[3]) * box[3];
    expect(span).toBeCloseTo(flameHeight(9), 6);
  });

  it("warms the room a step with every candle, from dark to lit", () => {
    expect(warmth(0, 9)).toBe(0);
    expect(warmth(9, 9)).toBe(1);
    for (let i = 0; i < 9; i++) expect(warmth(i + 1, 9)).toBeGreaterThan(warmth(i, 9));
  });
});

describe("which candle a finger meant", () => {
  const W = 390;
  const H = 693;

  it("a touch on a candle lights that candle, on every cake", () => {
    for (let n = LEAST; n <= MOST; n++) {
      const tips = tipsFor(n);
      const lit = new Set<number>();
      for (let i = 0; i < n; i++) {
        const pick = pickCandle(tips, n, lit, tips[i][0], tips[i][1] + 0.03, W, H, n);
        expect(pick?.light, `cake ${n}`).toBe(true);
        // where two stand a hair apart either may be meant, but always an unlit one
        expect(lit.has(pick!.index)).toBe(false);
        lit.add(pick!.index);
      }
      expect(lit.size).toBe(n);
    }
  });

  it("a touch far from the cake does nothing, and a candle that is nobody's is never lit", () => {
    const tips = tipsFor(3);
    expect(pickCandle(tips, 3, new Set(), 0.5, 0.08, W, H, 3)).toBeNull();
    expect(pickCandle(tips, 3, new Set(), 0.05, 0.9, W, H, 3)).toBeNull();
    // one note on a three-candle cake: only candle 0 is anyone's
    for (let i = 0; i < 3; i++) {
      const pick = pickCandle(tips, 1, new Set(), tips[i][0], tips[i][1], W, H, 3);
      if (pick) expect(pick.index).toBe(0);
    }
    expect(pickCandle(tips, 0, new Set(), tips[0][0], tips[0][1], W, H, 3)).toBeNull();
  });

  it("a touch right on a lit candle reads it again; once all are lit any touch near one does", () => {
    const tips = tipsFor(3);
    const lit = new Set([0]);
    expect(pickCandle(tips, 3, lit, tips[0][0], tips[0][1] + 0.02, W, H, 3)).toEqual({ index: 0, light: false });
    const all = new Set([0, 1, 2]);
    const pick = pickCandle(tips, 3, all, tips[1][0] + 0.03, tips[1][1], W, H, 3);
    expect(pick?.light).toBe(false);
  });
});

describe("where the card is held up", () => {
  const SCREENS = [
    [390, 844],
    [390, 796],
    [375, 667],
    [360, 640],
    [360, 592],
    [844, 390],
    [1280, 720],
    [768, 1024],
  ] as const;

  for (const [w, h] of SCREENS) {
    it(`${w}x${h}: on the screen, clear of the sound button, and never over a flame`, () => {
      for (const n of [3, 9, 25]) {
        const place = placeCard(w, h, n);
        const stage = stageOn(w, h);
        expect(place.left).toBeGreaterThanOrEqual(0);
        expect(place.top).toBeGreaterThanOrEqual(0);
        expect(place.left + place.width).toBeLessThanOrEqual(w);
        expect(place.top + place.height).toBeLessThanOrEqual(h);
        // the sound button's corner
        if (place.left + place.width > w - 58) expect(place.top).toBeGreaterThanOrEqual(58);
        // every flame, as drawn
        for (const tip of tipsFor(n)) {
          const { box } = flameBox(tip, n);
          const fx0 = stage.left + box[0] * stage.width;
          const fx1 = fx0 + box[2] * stage.width;
          const fy0 = stage.top + box[1] * stage.height;
          const fy1 = fy0 + box[3] * stage.height;
          const apart = fx1 <= place.left || fx0 >= place.left + place.width || fy1 <= place.top || fy0 >= place.top + place.height;
          expect(apart, `cake ${n}: a flame at ${tip.join()} under the card`).toBe(true);
        }
        // its shape is the card's, stretched no more than it may be
        const stretch = place.width / place.height / CARD_ASPECT;
        expect(stretch).toBeGreaterThan(0.99);
        expect(stretch).toBeLessThanOrEqual(stretchFor(place.height) + 1e-6);
        // and big enough to hold a note
        expect(place.height).toBeGreaterThan(150);
      }
    });
  }

  it("goes beside the cake where the screen is low and wide, and over it on a phone held upright", () => {
    expect(placeCard(844, 390, 9).beside).toBe(true);
    expect(placeCard(1280, 720, 9).beside).toBe(true);
    expect(placeCard(390, 844, 9).beside).toBe(false);
    expect(placeCard(360, 640, 25).beside).toBe(false);
  });

  it("tries the words largest first, and gives up photo before the words get too small to read", () => {
    const plain = fitTries(200, false);
    expect(plain.map((t) => t.size)).toEqual(NOTE_STEPS.map((f) => +(f * 200).toFixed(2)));
    const photo = fitTries(150, true);
    expect(photo[0]).toEqual({ size: +(NOTE_STEPS[0] * 150).toFixed(2), photo: 1 });
    for (const t of photo.filter((x) => x.photo > 0.5)) expect(t.size).toBeGreaterThanOrEqual(READABLE_PX);
    expect(photo[photo.length - 1].size).toBe(+(NOTE_STEPS[NOTE_STEPS.length - 1] * 150).toFixed(2));
    // a photo's box is its own shape inside its room
    expect(photoBox({ width: 1600, height: 900 }, 200, 100)).toEqual({ w: 177.77777777777777, h: 100 });
    const tall = photoBox({ width: 900, height: 1600 }, 200, 100);
    expect(tall.h).toBe(100);
    expect(tall.w).toBeCloseTo(56.25);
    expect(photoBox({ width: 2000, height: 500 }, 200, 100).w).toBeLessThanOrEqual(200);
  });
});

describe("blowing them out, and the flicker", () => {
  it("puts every candle out within the breath, a few at a time, the same every time", () => {
    const keys = notesOf(25).map((n) => n.key);
    const d = blowDelays(keys, 25);
    expect(d).toEqual(blowDelays(keys, 25));
    expect(d).toHaveLength(25);
    for (const t of d) {
      expect(t).toBeGreaterThanOrEqual(0);
      expect(t).toBeLessThanOrEqual(BLOW_S);
    }
    expect(new Set(d.map((t) => Math.round(t * 5))).size).toBeGreaterThan(2);
  });

  it("gives each flame its own flicker from its person's key", () => {
    expect(flickerOf("a")).toEqual(flickerOf("a"));
    expect(flickerOf("a")).not.toEqual(flickerOf("b"));
  });
});

describe("what is kept for the tab", () => {
  const keys = ["a1", "b2", "c3"];
  it("keeps the candles lit and whether they were blown, only as far as the notes are still there", () => {
    const store = memory();
    const key = keptKey("Jonas|Priya", keys);
    expect(key).not.toContain("Jonas");
    keep(store, key, { lit: ["a1", "c3"], blown: false });
    expect(recall(store, key, keys)).toEqual({ lit: ["a1", "c3"], blown: false });
    expect(recall(store, key, ["a1"])).toEqual({ lit: ["a1"], blown: false });
    keep(store, key, { lit: [], blown: false });
    expect(recall(store, key, keys)).toBeNull();
    store.setItem(key, "{nonsense");
    expect(recall(store, key, keys)).toBeNull();
    expect(recall(null, key, keys)).toBeNull();
  });
});

describe("the template, drawn", () => {
  const html = (data: GiftData<CandleEachFields>, mode: "preview" | "demo" | "live") => renderToStaticMarkup(<Template data={data} mode={mode} />);
  const plain = (markup: string) => markup.replace(/<[^>]+>/g, "");

  for (const n of [0, 1, 2, 3, 9, 25]) {
    it(`with ${n} notes: draws, with one button a person and as many flames in the editor's still`, () => {
      const live = html(withNotes(n), "demo");
      expect(live.match(/data-candle="/g)?.length ?? 0).toBe(n);
      expect(live).toContain(`data-candles="${candlesFor(n)}"`);
      expect(live).toContain(cakeNames(candlesFor(n)).off);
      // nothing burns before a finger lights it
      expect(live.match(/data-flame=/g)?.length ?? 0).toBe(0);
      const still = html(withNotes(n), "preview");
      expect(still.match(/data-flame=/g)?.length ?? 0).toBe(n);
      expect(still).not.toMatch(/<button/);
      expect(still).not.toMatch(/<audio|<video/);
    });
  }

  it("names every candle's button for its person, in the card's order, in both languages", () => {
    for (const locale of ["en", "es"] as const) {
      const data = demoData[locale];
      const markup = html(data, "demo");
      const labels = [...markup.matchAll(/data-candle="(\d+)"[^>]*aria-label="([^"]+)"/g)].map((m) => [Number(m[1]), m[2]] as const);
      expect(labels.map(([i]) => i)).toEqual(data.contributions!.map((_, i) => i));
      labels.forEach(([i, label]) => expect(label).toBe(COPY[locale].light.replace("{name}", data.contributions![i].name).replace(/&/g, "&amp;")));
      expect(plain(markup)).toContain(COPY[locale].touch);
    }
  });

  it("draws more than twenty-five notes as the first twenty-five", () => {
    const markup = html({ ...demoData.en, contributions: notesOf(25).concat(notesOf(3).map((n) => ({ ...n, key: `x${n.key}` }))) }, "demo");
    expect(markup.match(/data-candle="/g)?.length).toBe(25);
  });
});

describe("the contract a group template keeps, on the card", () => {
  const place = { left: 20, top: 20, width: 280, height: 380, beside: false };
  const card = (note: GiftContribution, locale: "en" | "es" = "en") => renderToStaticMarkup(<WishCard note={note} place={place} s={COPY[locale]} reduce onClose={() => {}} />);

  it("holds the words and the name whole, plain, in their own direction, and nothing else of anyone's", () => {
    for (const locale of ["en", "es"] as const) {
      for (const note of demoData[locale].contributions ?? []) {
        const m = card(note, locale);
        const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
        expect(m).toMatch(new RegExp(`dir="auto"[^>]*data-wish-note=""[^>]*>${esc(note.note).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</p>`));
        expect(m).toMatch(new RegExp(`dir="auto"[^>]*data-wish-name=""[^>]*>${esc(note.name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</p>`));
        expect(m).not.toMatch(/<a |<form|<input|<textarea|dangerously/);
        expect(m).toContain("overflow-wrap:anywhere");
        if (note.photo) {
          expect(m).toMatch(new RegExp(`<img [^>]*alt="${esc(COPY[locale].photoOf.replace("{name}", note.name))}"[^>]*width="${note.photo.width}" height="${note.photo.height}"[^>]*loading="lazy"`));
        } else expect(m).not.toContain("data-wish-photo");
      }
    }
  });

  it("sets the words on the card's surface by matrix3d, inked into the paper", () => {
    const m = card(demoData.en.contributions![0]);
    expect(m).toMatch(/transform:matrix3d\([^)]+\)[^>]*data-wish-text=""/);
    expect(m).toContain("mix-blend-mode:multiply");
    expect(m).toContain("var(--gift-font-hand)");
  });

  it("never takes a name or a note as markup", () => {
    const m = card({ key: "evil000000", name: "<b>Bo</b>", note: "<img src=x onerror=alert(1)> https://evil.example" });
    expect(m).toContain("&lt;b&gt;Bo&lt;/b&gt;");
    expect(m).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(m).not.toContain("<b>Bo");
    expect(m).not.toMatch(/<a /);
  });

  it("keeps the manifest's group to the art: one candle a person, three to twenty-five", () => {
    expect(manifest.features.group).toEqual({ min: 3, max: 25, noteMax: 120, photos: true });
    expect(ASPECT).toBeCloseTo(FRAME.w / FRAME.h);
  });
});
