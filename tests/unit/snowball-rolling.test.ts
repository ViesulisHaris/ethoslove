import { describe, expect, it } from "vitest";
import { UPRIGHT, turned, type Turn } from "@/templates/_shared/scene/sphere";
import { layOut, type Ink } from "@/templates/build-a-snowman/lettering";
import { pace, Roller, type Pose, type Pressed } from "@/templates/build-a-snowman/roller";
import { BACK, BALLS, FLAT, FRONT, onSnow, reach, rolledOver, SITS, SPOT, START, wayOf } from "@/templates/build-a-snowman/snow";
import { makeDisc, makeLight, makeSkin, paintBall } from "@/templates/build-a-snowman/snowball";

/**
 * Build a Snowman's rolling, which the owner found glitchy on 22 December 2026: the ball spun like a globe
 * instead of turning over, was gone for some frames when it was set down, left dots for a track behind a
 * quick finger, and jumped when it was tapped away from the middle.
 */
const DT = 1 / 60;
const PHONE = { x0: 830, x1: 1570, quick: false };

function setUp(k = 0, view = PHONE) {
  const poses: Pose[] = [];
  const track: [Pressed, Pressed][] = [];
  const said: string[] = [];
  const r = new Roller({
    pose: (p) => poses.push(p),
    press: (a, b) => track.push([a, b]),
    grown: () => said.push("grown"),
    full: () => said.push("full"),
    still: () => said.push("still"),
    placing: () => said.push("placing"),
    placed: () => said.push("placed"),
    dropped: () => said.push("dropped"),
  });
  r.look(view);
  r.lay(k);
  const run = (frames: number, until?: () => boolean) => {
    for (let i = 0; i < frames && !until?.(); i++) r.frame(DT);
  };
  /** The most its middle, or its edge, moves from one frame to the next. */
  const worst = () => poses.slice(1).reduce((m, p, i) => Math.max(m, Math.hypot(p.x - poses[i].x, p.y - poses[i].y), Math.abs(p.r - poses[i].r)), 0);
  return { r, poses, track, said, run, worst };
}
/** Side to side under a finger till it is full. */
function grow(s: ReturnType<typeof setUp>) {
  const p = { x: s.r.x, y: s.r.y };
  s.r.hold(p);
  for (let i = 0; i < 40 && !s.r.full; i++) {
    s.r.pull({ x: i % 2 ? 900 : 1500, y: 1452 });
    s.run(30, () => s.r.full);
  }
  expect(s.r.full).toBe(true);
}

describe("a ball rolled over the snow", () => {
  const up = [0, -Math.sqrt(1 - 1 / FLAT ** 2), 1 / FLAT] as const;
  it.each([[1, 0], [-1, 0], [0, 1], [0, -1], [0.6, -0.4]])("turns over like a wheel, going (%f, %f)", (dx, dy) => {
    const r = 120;
    const t: Turn = rolledOver(UPRIGHT, dx, dy, r);
    const move = (p: readonly [number, number, number]) => turned(t, p).map((v, i) => (v - p[i]) * r);
    const [tx, ty] = move(up);
    const [bx, by] = move([-up[0], -up[1], -up[2]]);
    // its top goes as far again as it does, and the place it stands on does not slip
    expect(tx).toBeCloseTo(dx, 1);
    expect(ty).toBeCloseTo(dy, 1);
    expect(bx).toBeCloseTo(-dx, 1);
    expect(by).toBeCloseTo(-dy, 1);
  });

  it("has gone round once when it has gone its own girth", () => {
    let t: Turn = UPRIGHT;
    for (let i = 0; i < 360; i++) t = rolledOver(t, (2 * Math.PI * 80) / 360, 0, 80);
    t.forEach((v, i) => expect(v).toBeCloseTo(UPRIGHT[i], 6));
  });

  it("follows a finger without a jump, however quick the finger is", () => {
    const s = setUp();
    s.r.hold({ x: START.x + 10, y: START.y - 30 });
    s.run(1);
    expect(Math.hypot(s.poses.at(-1)!.x - START.x, s.r.y - START.y)).toBeLessThan(0.01);
    for (const x of [2400, 0, 1300, 5000, -900]) {
      s.r.pull({ x, y: 1300 });
      s.run(14);
    }
    expect(s.worst()).toBeLessThan(75);
    s.poses.forEach((p) => expect(p.gy).toBeGreaterThanOrEqual(BACK - 0.01));
    s.poses.forEach((p) => expect(p.gy).toBeLessThanOrEqual(FRONT + 0.01));
  });

  it("leaves one unbroken track", () => {
    const s = setUp();
    grow(s);
    for (let i = 1; i < s.track.length; i++) expect(Math.hypot(s.track[i][0].x - s.track[i - 1][1].x, s.track[i][0].y - s.track[i - 1][1].y)).toBeLessThan(0.02);
  });

  it("rolls on a little when it is let go of, and comes to rest", () => {
    const s = setUp();
    s.r.hold(START);
    for (let i = 1; i <= 12; i++) {
      s.r.pull({ x: START.x - i * 12, y: START.y });
      s.run(1);
    }
    const at = s.r.x;
    s.r.drop();
    s.run(200, () => s.r.mode === "still");
    expect(s.r.mode).toBe("still");
    expect(at - s.r.x).toBeGreaterThan(15);
    expect(at - s.r.x).toBeLessThan(260);
  });

  it.each([[830, 1570], [0, 2400], [700, 1700]])("stays on a screen that shows %i to %i", (x0, x1) => {
    const s = setUp(0, { x0, x1, quick: false });
    grow(s);
    s.poses.forEach((p) => {
      expect(p.x - p.r * 0.84).toBeGreaterThanOrEqual(x0 - 1);
      expect(p.x + p.r * 0.84).toBeLessThanOrEqual(x1 + 1);
    });
  });
});

describe("a ball that is tapped", () => {
  it.each([[0, 900], [0, 1215], [1, 1500], [2, 1000]])("sets off from where it lies (ball %i at %i) and grows up on its way", (k, x) => {
    const s = setUp(k);
    s.r.x = x;
    s.r.y = 1240;
    s.r.lay(k);
    Object.assign(s.r, { x, y: 1240 });
    s.poses.length = 0;
    s.poses.push(s.r.pose);
    s.r.go();
    s.run(400, () => s.r.mode === "still");
    expect(s.r.full).toBe(true);
    expect(s.said).toContain("still");
    expect(s.worst()).toBeLessThan(26);
    s.poses.slice(40).forEach((p) => expect(p.x + p.r * 0.84).toBeLessThanOrEqual(1571));
  });

  it("can be taken over by a finger on its way, without a jump", () => {
    const s = setUp();
    s.r.go();
    s.run(50);
    s.r.hold({ x: s.r.x + 40, y: s.r.y - 60 });
    s.r.pull({ x: s.r.x + 60, y: s.r.y - 60 });
    s.run(20);
    expect(s.r.mode).toBe("hand");
    expect(s.worst()).toBeLessThan(26);
  });
});

describe("a ball on its way to its place", () => {
  it.each([0, 1, 2])("ball %i is carried there by a finger in one movement, and ends exactly where the finished one is", (k) => {
    const s = setUp(k);
    grow(s);
    const goal = k ? { x: BALLS[k].x, y: BALLS[k].y + BALLS[k].r * SITS } : SPOT;
    const from = { x: s.r.x, y: s.r.y };
    for (let i = 1; i <= 30; i++) {
      s.r.pull({ x: from.x + ((goal.x - from.x) * i) / 30, y: from.y + ((goal.y - from.y) * i) / 30 });
      s.run(1);
    }
    s.run(120, () => s.said.includes("placed"));
    expect(s.said).toContain("placed");
    const p = s.poses.at(-1)!;
    const at = k ? BALLS[k] : onSnow(0, SPOT.x, SPOT.y, 1);
    expect(p.x).toBeCloseTo(at.x, 0);
    expect(p.y).toBeCloseTo(at.y, 0);
    expect(p.r).toBeCloseTo(at.r, 0);
    expect(s.worst()).toBeLessThan(75);
  });

  it("falls back on the snow when it is let go of in the air", () => {
    const s = setUp(1);
    grow(s);
    s.r.pull({ x: 1500, y: 1100 });
    s.run(60);
    s.r.drop();
    s.run(90, () => s.r.mode === "still");
    expect(s.said).toContain("dropped");
    expect(s.poses.at(-1)!.gy - s.poses.at(-1)!.y).toBeCloseTo(s.poses.at(-1)!.r * SITS, 1);
    expect(s.worst()).toBeLessThan(75);
  });
});

describe("the ball's own picture", () => {
  const skin = makeSkin(11);
  const light = makeLight();
  const disc = makeDisc(148);
  const shot = (t: Turn) => {
    const out = new Uint8ClampedArray(148 * 148 * 4);
    paintBall(new Uint32Array(out.buffer), disc, skin, light, t, 1);
    return out;
  };

  it("is solid in the middle, clear in the corners, and the colour of snow in lamplight", () => {
    const p = shot(UPRIGHT);
    const at = (x: number, y: number) => [...p.slice((y * 148 + x) * 4, (y * 148 + x) * 4 + 4)];
    expect(at(74, 74)[3]).toBe(255);
    expect(at(2, 2)[3]).toBe(0);
    for (const v of at(74, 74).slice(0, 3)) {
      expect(v).toBeGreaterThan(110);
      expect(v).toBeLessThan(240);
    }
  });

  it("changes a little, never all at once, from one frame of rolling to the next", () => {
    const a = shot(UPRIGHT);
    const b = shot(rolledOver(UPRIGHT, 3, 0, 120));
    let sum = 0;
    for (let i = 0; i < a.length; i += 4) sum += Math.abs(a[i] - b[i]);
    const mean = sum / (a.length / 4);
    expect(mean).toBeGreaterThan(0.1);
    expect(mean).toBeLessThan(5);
  });
});

it("a small one is whiter than the snow it lies on to its very edge, or it looks like glass", () => {
  const n = 104;
  const disc = makeDisc(n);
  const rim = (fresh: number) => {
    const out = new Uint8ClampedArray(n * n * 4);
    paintBall(new Uint32Array(out.buffer), disc, makeSkin(11), makeLight(), UPRIGHT, 1, fresh);
    // the last solid dots along the top and the lamp's side
    const sums: number[] = [];
    for (let deg = 150; deg <= 270; deg += 10) {
      const [dx, dy] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
      for (let r = n * 0.49; r > 0; r -= 0.5) {
        const o = (Math.round(n / 2 + dy * r) * n + Math.round(n / 2 + dx * r)) * 4;
        if (out[o + 3] < 255) continue;
        sums.push((out[o] + out[o + 1] + out[o + 2]) / 3);
        break;
      }
    }
    return sums.reduce((x, y) => x + y, 0) / sums.length;
  };
  // the garden's snow, where it starts, is about 172
  expect(rim(1)).toBeGreaterThan(180);
  expect(rim(0)).toBeLessThan(rim(1));
});

describe("a finger too quick for the ball", () => {
  it.each([0, 1, 2])("ball %i goes on him when it is let go of over him, though it has not caught up", (k) => {
    const s = setUp(k);
    grow(s);
    s.r.drop();
    s.run(120, () => s.r.mode === "still" || s.said.includes("placed"));
    if (s.said.includes("placed")) return;
    const to = k ? BALLS[k] : SPOT;
    const p = { x: s.r.x, y: s.r.y };
    s.r.hold(p);
    // three frames from one end to the other
    for (let i = 1; i <= 3; i++) {
      s.r.pull({ x: p.x + ((to.x - p.x) * i) / 3, y: p.y + ((to.y + (k ? 90 : 0) - p.y) * i) / 3 });
      s.run(1);
    }
    s.r.drop();
    s.run(120, () => s.said.includes("placed"));
    expect(s.said).toContain("placed");
    expect(s.worst()).toBeLessThan(75);
  });
  it("and stays on the snow when it is let go of anywhere else", () => {
    const s = setUp(1);
    grow(s);
    const p = { x: s.r.x, y: s.r.y };
    s.r.drop();
    s.run(120, () => s.r.mode === "still");
    s.r.hold({ x: s.r.x, y: s.r.y });
    s.r.pull({ x: p.x > 1200 ? 900 : 1500, y: 1460 });
    s.run(4);
    s.r.drop();
    s.run(200, () => s.r.mode === "still");
    expect(s.said).not.toContain("placed");
  });
});

describe("the words on the sign", () => {
  // letters of a made-up font: wide ones, narrow ones, some that hang under the line
  const measure = (text: string, px: number): Ink => ({ left: -0.04 * px, right: [...text].reduce((s, c) => s + (/[ilj' ]/.test(c) ? 0.24 : /[mw]/.test(c) ? 0.72 : 0.46), 0) * px, up: (/[bdfhklit]/.test(text) ? 0.72 : 0.46) * px, down: (/[gjpqy]/.test(text) ? 0.2 : 0.01) * px });
  const [W, H] = [228, 144];

  it.each(["do not melt him", "prohibido derretirlo", "Maisie's snowman", "Bo", "el muñeco de Bartholomew-Alexander", "no lifting before March, thank you", "a", "wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww"])("%s: all on the board, and in the middle of it", (text) => {
    const { size, lines } = layOut(text, W, H, measure);
    expect(size).toBeGreaterThan(16);
    const inks = lines.map((l) => ({ l, m: measure(l.text, size) }));
    for (const { l, m } of inks) {
      const [a, b] = [l.x - m.left, l.x + m.right];
      expect(a).toBeGreaterThanOrEqual(-0.5);
      expect(b).toBeLessThanOrEqual(W + 0.5);
      expect((a + b) / 2).toBeCloseTo(W / 2, 1);
    }
    const top = inks[0].l.y - inks[0].m.up;
    const end = inks.at(-1)!.l.y + inks.at(-1)!.m.down;
    expect(top).toBeGreaterThanOrEqual(-0.5);
    expect((top + end) / 2).toBeCloseTo(H / 2, 1);
    expect(lines.map((l) => l.text).join("").replace(/ /g, "")).toBe(text.replace(/ /g, ""));
  });

  it("breaks a long name at its hyphen, not in the middle of a word", () => {
    expect(layOut("el muñeco de Bartholomew-Alexander", W, H, measure).lines.map((l) => l.text)).toEqual(["el muñeco de", "Bartholomew-", "Alexander"]);
    expect(layOut("Anne-Lou", W, H, measure).lines.map((l) => l.text).join("")).toBe("Anne-Lou");
    expect(layOut("Christopherson's snowman", W, H, measure).lines.map((l) => l.text)).toContain("Christopherson's");
  });

  it("says nothing for an empty sign", () => expect(layOut("  ", W, H, measure).lines).toEqual([]));
});

it("keeps an even pace between a gentle start and a gentle stop", () => {
  expect(pace(0)).toBe(0);
  expect(pace(1)).toBe(1);
  expect(pace(0.5)).toBeCloseTo(0.5, 6);
  for (let t = 0; t < 1; t += 0.01) expect(pace(t + 0.01) - pace(t)).toBeGreaterThanOrEqual(0);
  expect(wayOf(3, 0)).toBe(3);
  expect(reach(0, 1452, 1, 830, 1570)[0]).toBeLessThan(reach(0, 1452, 1, 830, 1570)[1]);
});
