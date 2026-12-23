import { clamp, lerp } from "../_shared/scene/fit";
import { UPRIGHT, type Turn } from "../_shared/scene/sphere";
import { type P2 } from "../_shared/scene/stage";
import { BACK, BALLS, FAR, FRONT, inHand, near, onSnow, reach, rolledOver, SITS, SMALL, SPOT, START, wander, wayOf } from "./snow";

/** How the ball is to be drawn: its middle and radius, how it is turned, and the place on the snow under it. */
export type Pose = { x: number; y: number; r: number; turn: Turn; gx: number; gy: number; /** How grown it is, up to 1. */ size: number };
export type Pressed = { x: number; y: number; r: number };
export type RollerEvents = {
  pose: (p: Pose) => void;
  /** It has pressed the snow down from one place to the next. */
  press: (a: Pressed, b: Pressed) => void;
  /** It has grown by another seventh. */
  grown: (size: number) => void;
  /** It is as big as it gets. */
  full: (at: P2) => void;
  /** It lies still, or has set off by itself. */
  still: (at: P2) => void;
  /** It is on its way to its place, and there. */
  placing: () => void;
  placed: (k: number) => void;
  dropped: () => void;
};
type Mode = "still" | "hand" | "coast" | "self" | "place" | "drop";

/** As fast as it ever goes, in the picture's pixels a second. */
const FAST = 3400;
const smooth = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};
/** From nothing to one at an even pace, with a gentle start and a gentle stop. */
export const pace = (t: number, ramp = 0.2) => {
  const c = clamp(t, 0, 1);
  const v = 1 / (1 - ramp);
  if (c < ramp) return (v * c * c) / (2 * ramp);
  if (c > 1 - ramp) return 1 - (v * (1 - c) ** 2) / (2 * ramp);
  return v * (c - ramp / 2);
};

/**
 * The snowball in play. A finger says where it should be; it follows with a weight of its own, turning
 * and growing by exactly the way it goes, and rolls on a little when it is let go of. Everything about it
 * moves in one place, once a frame, so the ball, its shadow and its track can never be a frame apart.
 */
export class Roller {
  k = 0;
  x = START.x;
  y = START.y;
  size = SMALL;
  mode: Mode = "still";
  full = false;
  /** Off the snow: its middle and size, and where it was picked up. */
  private air: { x: number; y: number; r: number; from: Pressed } | null = null;
  private turn: Turn = UPRIGHT;
  private v = { x: 0, y: 0 };
  private off = { x: 0, y: 0 };
  private want = { x: 0, y: 0 };
  private t = 0;
  private told = 0;
  /** Where a way of its own began: its middle, the snow under it, its size; and how long it takes. */
  private path = { x: 0, y: 0, r: 0, gy: 0, size: SMALL, ms: 1 };
  private raf = 0;
  private last = 0;
  /** What of the picture shows, side to side, and whether to do without movement. */
  private view = { x0: 830, x1: 1570, quick: false };

  constructor(private on: RollerEvents) {}

  look(view: { x0: number; x1: number; quick: boolean }) {
    this.view = view;
  }
  /** The next one, small, lying ready. */
  lay(k: number) {
    this.stop();
    Object.assign(this, { k, x: START.x, y: START.y, size: SMALL, full: false, air: null, told: 0, mode: "still" });
    this.v = { x: 0, y: 0 };
    this.show();
  }
  stop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
  get pose(): Pose {
    if (this.air) return { x: this.air.x, y: this.air.y, r: this.air.r, turn: this.turn, gx: this.air.x, gy: this.mode === "place" ? this.path.gy : BACK, size: 1 };
    return { ...onSnow(this.k, this.x, this.y, this.size), turn: this.turn, gx: this.x, gy: this.y, size: this.size };
  }
  /** Whether a finger may take it now. */
  get free() {
    return this.mode !== "place" && this.mode !== "drop";
  }

  /** A finger has it, here on the picture. */
  hold(p: P2) {
    if (!this.free) return;
    this.mode = "hand";
    this.v = { x: 0, y: 0 };
    this.off = { x: p.x - this.x, y: p.y - this.y };
    this.pull(p);
  }
  pull(p: P2) {
    if (this.mode !== "hand") return;
    this.want = { x: p.x - this.off.x, y: p.y - this.off.y };
    this.wake();
  }
  /** The finger has gone. */
  drop() {
    if (this.mode !== "hand") return;
    // let go of over its place by a finger too quick for it: it goes there all the same
    if (this.aimed()) return this.place();
    if (this.air) {
      const to = BALLS[this.k];
      if (Math.hypot(this.air.x - to.x, this.air.y - to.y) < 300) return this.place();
      this.path = { ...this.path, x: this.air.x, y: this.air.y, r: this.air.r, ms: 320 };
      this.x = clamp(this.air.x, ...reach(this.k, BACK, 1, this.view.x0, this.view.x1));
      this.y = BACK;
      this.t = 0;
      this.mode = "drop";
    } else if (this.home(330)) return this.place();
    else this.mode = "coast";
    this.wake();
  }
  /** By itself: about on the snow until it is big enough, and then, told again, to its place. */
  go() {
    if (this.mode === "self" || !this.free) return;
    if (this.full) return this.place();
    this.mode = "self";
    this.t = 0;
    this.path = { ...this.path, x: this.x, gy: this.y, size: this.size, ms: this.view.quick ? 60 : 1100 + 2100 * (1 - 0.18 * this.k) * (1 - this.size) };
    this.wake();
  }
  place() {
    const p = this.pose;
    const to: P2 = this.k ? BALLS[this.k] : SPOT;
    const way = this.k ? Math.hypot(p.x - to.x, p.y - to.y) : wayOf(this.x - to.x, this.y - to.y);
    this.path = { x: p.x, y: p.y, r: p.r, gy: p.gy, size: this.size, ms: this.view.quick ? 1 : clamp(way * (this.k ? 1.25 : 1.6), 260, 820) };
    if (this.k) this.air ??= { x: p.x, y: p.y, r: p.r, from: { x: p.x, y: p.y, r: p.r } };
    this.t = 0;
    this.mode = "place";
    this.on.placing();
    this.wake();
  }

  /** One frame of `dt` seconds. */
  frame(dt: number) {
    const { mode, path } = this;
    if (mode === "hand") this.follow(dt);
    else if (mode === "coast") {
      // the bigger it is, the sooner it lies still
      const k = Math.exp(-dt / (0.28 - 0.12 * this.size));
      this.v = { x: this.v.x * k, y: this.v.y * k };
      const at = { x: this.x, y: this.y };
      this.roll(this.x + this.v.x * dt, this.y + this.v.y * dt);
      if (this.home(185)) return this.place();
      if (Math.hypot(this.x - at.x, this.y - at.y) < 16 * dt) this.rest();
    } else if (mode === "self") {
      this.t = Math.min(1, this.t + (dt * 1000) / path.ms);
      const e = pace(this.t);
      const [lo, hi] = reach(this.k, this.y, this.size, this.view.x0, this.view.x1);
      // to the back of the snow, or from there to the front
      const w = wander(e, (hi - lo) / 2, (path.gy > (BACK + FRONT) / 2 ? BACK + 50 : FRONT - 30) - path.gy);
      const own = 1 - smooth(this.t / 0.6);
      const mid = (lo + hi) / 2;
      this.roll(mid + (path.x - mid) * own + w.x, path.gy + w.y, lerp(path.size, 1, e));
      if (this.t >= 1) this.rest();
    } else if (mode === "place") {
      this.t = Math.min(1, this.t + (dt * 1000) / path.ms);
      const e = this.view.quick ? this.t : 0.5 - Math.cos(Math.PI * this.t) / 2;
      const to = BALLS[this.k];
      if (this.air) {
        const arc = Math.sin(Math.PI * this.t) * Math.min(70, Math.abs(path.y - to.y) * 0.16);
        Object.assign(this.air, { x: lerp(path.x, to.x, e), y: lerp(path.y, to.y, e) - arc, r: lerp(path.r, to.r, e) });
      } else this.roll(lerp(path.x, SPOT.x, e), lerp(path.gy, SPOT.y, e), this.size, true);
      if (this.t >= 1) {
        this.show();
        this.mode = "still";
        this.stop();
        return this.on.placed(this.k);
      }
    } else if (mode === "drop") {
      // let go of in the air: back down on the snow
      this.t = Math.min(1, this.t + (dt * 1000) / (this.view.quick ? 1 : path.ms));
      const to = onSnow(this.k, this.x, this.y, 1);
      this.air = { x: lerp(path.x, to.x, this.t), y: lerp(path.y, to.y, this.t ** 2), r: lerp(path.r, to.r, this.t), from: to };
      if (this.t >= 1) {
        this.air = null;
        this.on.dropped();
        this.rest();
      }
    }
    this.show();
  }

  /** After the finger: the bigger it is, the more it weighs. */
  private follow(dt: number) {
    const ease = 1 - Math.exp(-dt / (0.03 + 0.045 * this.size));
    if (this.air) {
      const dx = this.want.x - this.air.x;
      const dy = this.want.y - this.air.r * SITS - this.air.y;
      const step = Math.min(ease, (FAST * dt) / Math.max(1, Math.hypot(dx, dy)));
      this.air.x += dx * step;
      this.air.y += dy * step;
      this.air.r = inHand(this.k, this.air, this.air.from).r;
      const to = BALLS[this.k];
      if (Math.hypot(this.air.x - to.x, this.air.y - to.y) < 74) return this.place();
      if (this.want.y > BACK + 8 && this.air.y > this.air.from.y - 6) {
        this.x = this.air.x;
        this.y = BACK;
        this.air = null;
      }
      return;
    }
    const far = this.full && this.k === 0 ? SPOT.y : BACK;
    const [lo, hi] = reach(this.k, this.y, this.size, this.view.x0, this.view.x1);
    const at = { x: this.x, y: this.y };
    let dx = (clamp(this.want.x, lo, hi) - at.x) * ease;
    let dy = (clamp(this.want.y, far, FRONT) - at.y) * ease;
    // never so fast that it seems to turn the other way, nor so fast that it is only here and then there
    const most = Math.min(FAST, onSnow(this.k, at.x, at.y, this.size).r * 40) * dt;
    const way = wayOf(dx, dy);
    if (way > most) [dx, dy] = [(dx * most) / way, (dy * most) / way];
    this.roll(at.x + dx, at.y + dy);
    const s = Math.min(1, dt / 0.06);
    this.v.x += ((this.x - at.x) / dt - this.v.x) * s;
    this.v.y += ((this.y - at.y) / dt - this.v.y) * s;
    if (this.home(185)) return this.place();
    // pushed on past the back of the snow, a full one comes up off it
    if (this.full && this.k && this.want.y < BACK - 12 && this.y < BACK + 5) {
      const from = onSnow(this.k, this.x, this.y, 1);
      this.air = { ...from, from };
    }
  }

  /** Over the snow to (x, y): it turns, presses its track, and grows by the way it has gone or to the size it is told. */
  private roll(x: number, y: number, size?: number, anywhere = false) {
    const was = onSnow(this.k, this.x, this.y, this.size);
    const old = { x: this.x, y: this.y, r: was.r };
    const [lo, hi] = anywhere ? [x, x] : reach(this.k, y, this.size, this.view.x0, this.view.x1);
    this.y = anywhere ? y : clamp(y, this.full && this.k === 0 ? SPOT.y : BACK, FRONT);
    this.x = clamp(x, lo, hi);
    const dx = this.x - old.x;
    const dy = this.y - old.y;
    const way = wayOf(dx, dy);
    this.size = Math.min(1, size ?? this.size + (way / near(this.y) / FAR[this.k]) * (1 - SMALL));
    const now = onSnow(this.k, this.x, this.y, this.size);
    this.turn = rolledOver(this.turn, dx, dy, (old.r + now.r) / 2);
    if (way > 0.01) this.on.press(old, { x: this.x, y: this.y, r: now.r });
    const step = Math.floor(((this.size - SMALL) / (1 - SMALL)) * 5.2);
    if (step > this.told) {
      this.told = step;
      this.on.grown(this.size);
    }
    if (this.size >= 1 && !this.full) {
      this.full = true;
      this.on.full({ x: this.x, y: this.y });
    }
  }
  /** The first one, full and as near as this to where he will stand. */
  private home(within: number) {
    return this.full && this.k === 0 && Math.hypot(this.x - SPOT.x, (this.y - SPOT.y) * 1.6) < within;
  }
  /** Full, and the finger where it goes. */
  private aimed() {
    if (!this.full) return false;
    if (!this.k) return Math.hypot(this.want.x - SPOT.x, (this.want.y - SPOT.y) * 1.6) < 330;
    const to = BALLS[this.k];
    return Math.hypot(this.want.x - to.x, this.want.y - onSnow(this.k, to.x, BACK, 1).r * SITS - to.y) < 300 && this.want.y < BACK;
  }
  private rest() {
    this.mode = "still";
    this.v = { x: 0, y: 0 };
    this.on.still({ x: this.x, y: this.y });
  }
  private show() {
    this.on.pose(this.pose);
  }
  private wake() {
    if (this.raf || typeof requestAnimationFrame === "undefined") return;
    this.last = 0;
    const tick = (now: number) => {
      const dt = this.last ? clamp((now - this.last) / 1000, 0.001, 0.04) : 1 / 60;
      this.last = now;
      this.raf = requestAnimationFrame(tick);
      this.frame(dt);
      // a finger that rests holds it still: nothing to draw till it moves again
      const idle = this.mode === "still" || (this.mode === "hand" && !this.air && Math.hypot(this.v.x, this.v.y) < 0.4);
      if (idle) this.stop();
    };
    this.raf = requestAnimationFrame(tick);
  }
}
