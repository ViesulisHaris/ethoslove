import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { busFor, type Voice } from "@/templates/_shared/night/foley";
import { mulberry32 } from "@/templates/_shared/random";
import { FLOOR, LOUDEST_EFFECT_DB } from "@/templates/_shared/night/sound-math";
import { CRASH_SECONDS, CYMBAL, EFFECTS, MIX, applauseShape, claps, rollStrokes } from "@/templates/the-award/sounds";

/**
 * The awards night's sounds: what they are made of, and every one built against the recording stand-in
 * for the audio context that tests/unit/night-sounds.test.ts uses (copied here), which fails on the things a
 * browser refuses or a speaker clicks on: a non-finite time, a ramp to zero, a source never stopped, a
 * source stopped while still audible, a gain that is not silent before its envelope speaks.
 */

describe("what the awards night is made of", () => {
  it("rolls about 22 strokes a second, never quite evenly, louder towards the hit, the same roll for the same seed", () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const strokes = rollStrokes(mulberry32(seed), 1.8);
      expect(strokes.length / 1.8, `seed ${seed}`).toBeGreaterThan(18);
      expect(strokes.length / 1.8, `seed ${seed}`).toBeLessThan(26);
      const gaps = strokes.slice(1).map((s, i) => s.at - strokes[i].at);
      expect(new Set(gaps.map((g) => g.toFixed(4))).size).toBeGreaterThan(gaps.length / 2);
      for (const s of strokes) {
        expect(s.hz).toBeGreaterThanOrEqual(2000);
        expect(s.hz).toBeLessThanOrEqual(5000);
      }
      const early = strokes.filter((s) => s.at < 0.5).map((s) => s.level);
      const late = strokes.filter((s) => s.at > 1.3).map((s) => s.level);
      const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
      expect(mean(late)).toBeGreaterThan(mean(early));
    }
    expect(rollStrokes(mulberry32(9), 1.8)).toEqual(rollStrokes(mulberry32(9), 1.8));
  });

  it("puts the cymbal between 3 and 9 kHz, the lower partials ringing longest, for a little under two seconds", () => {
    for (const p of CYMBAL) {
      expect(p.hz).toBeGreaterThanOrEqual(3000);
      expect(p.hz).toBeLessThanOrEqual(9000);
    }
    for (let i = 1; i < CYMBAL.length; i++) expect(CYMBAL[i].ring).toBeLessThanOrEqual(CYMBAL[i - 1].ring);
    // Not a run of harmonics: no partial is a whole multiple of another.
    for (const a of CYMBAL) for (const b of CYMBAL) if (b.hz > a.hz) expect(Math.abs(b.hz / a.hz - Math.round(b.hz / a.hz))).toBeGreaterThan(0.05);
    expect(CRASH_SECONDS).toBeGreaterThanOrEqual(1.8);
  });

  it("claps densely between 1 and 3 kHz, swelling fast and thinning slowly", () => {
    const list = claps(mulberry32(4), 2.5);
    expect(list.length / 2.5).toBeGreaterThan(25);
    for (const c of list) {
      expect(c.hz).toBeGreaterThanOrEqual(1000);
      expect(c.hz).toBeLessThanOrEqual(3000);
    }
    expect(applauseShape(0)).toBe(0);
    expect(applauseShape(0.18)).toBeCloseTo(1, 6);
    expect(applauseShape(0.6)).toBeLessThan(applauseShape(0.3));
    expect(applauseShape(1)).toBeCloseTo(0, 6);
  });

  it("is mixed under the loudest any effect may be, so nothing clips on top of the song", () => {
    // MIX was set by rendering each one offline (as scripts/sfx-bench.mjs does) to peaks of -16, -13 and -16 dBFS.
    for (const db of Object.values(MIX)) expect(db).toBeLessThan(3);
    expect(LOUDEST_EFFECT_DB).toBe(-11);
  });

  it("is played muted with the song, and through MUSIC_CEILING", () => {
    const source = readFileSync("src/templates/the-award/Template.tsx", "utf8");
    expect(source).toMatch(/useGiftAudio\(data\.music, mode !== "preview", MUSIC_CEILING\)/);
    for (const name of ["playRoll", "playCrash", "playApplause", "playRub"]) expect(source).toMatch(new RegExp(`${name}\\(mutedRef\\.current`));
  });
});

/* ---------------------------------------------------------------- the recording stand-in (from night-sounds.test.ts) */

type Event = { kind: string; time: number; value?: number };

class Param {
  /** What a fresh parameter holds before anything is scheduled on it: 1 for a gain, which is the whole trap. */
  value: number;
  events: Event[] = [];
  constructor(initial = 0) {
    this.value = initial;
  }
  private add(kind: string, time: number, value?: number) {
    expect(Number.isFinite(time), `${kind} time`).toBe(true);
    expect(time, `${kind} time`).toBeGreaterThanOrEqual(0);
    if (value !== undefined) expect(Number.isFinite(value), `${kind} value`).toBe(true);
    const last = this.events[this.events.length - 1];
    if (last) expect(time, `${kind} scheduled before the one ahead of it`).toBeGreaterThanOrEqual(last.time - 1e-9);
    this.events.push({ kind, time, value });
    return this;
  }
  setValueAtTime(value: number, time: number) {
    return this.add("set", time, value);
  }
  linearRampToValueAtTime(value: number, time: number) {
    return this.add("linear", time, value);
  }
  exponentialRampToValueAtTime(value: number, time: number) {
    expect(value, "an exponential ramp has to end above zero").toBeGreaterThan(0);
    return this.add("exp", time, value);
  }
  setValueCurveAtTime(values: Float32Array, time: number, duration: number) {
    expect(values.length).toBeGreaterThanOrEqual(2);
    expect(values.every(Number.isFinite)).toBe(true);
    expect(duration).toBeGreaterThan(0);
    this.add("curve", time);
    return this.add("curve-end", time + duration);
  }
}

/** What an automated parameter is at `time`, following its ramps the way the browser does. */
function valueAt(p: Param, time: number): number {
  let value = 0;
  for (let i = 0; i < p.events.length; i++) {
    const e = p.events[i];
    if (e.value === undefined) continue;
    if (e.time <= time) {
      value = e.value;
      continue;
    }
    if ((e.kind === "linear" || e.kind === "exp") && i > 0) {
      const from = p.events.slice(0, i).reverse().find((x) => x.value !== undefined);
      if (from && from.value !== undefined && e.time > from.time) {
        const x = (time - from.time) / (e.time - from.time);
        return e.kind === "linear" ? from.value + (e.value - from.value) * x : from.value > 0 ? from.value * (e.value / from.value) ** x : from.value;
      }
    }
    return value;
  }
  return value;
}

class Node {
  gain = new Param(1);
  frequency = new Param(440);
  Q = new Param(1);
  pan = new Param(0);
  type = "";
  loop = false;
  oversample = "none";
  curve: Float32Array | null = null;
  buffer: { duration: number } | null = null;
  started: number | null = null;
  stopped: number | null = null;
  outs: Node[] = [];
  constructor(readonly kind: string, readonly ctx: Fake) {
    ctx.nodes.push(this);
  }
  connect<T>(to: T): T {
    if (to instanceof Node) this.outs.push(to);
    return to;
  }
  start(when = 0, offset = 0) {
    expect(Number.isFinite(when)).toBe(true);
    expect(offset).toBeGreaterThanOrEqual(0);
    if (this.buffer && this.loop) expect(offset).toBeLessThan(this.buffer.duration);
    this.started = when;
  }
  stop(when = 0) {
    expect(Number.isFinite(when)).toBe(true);
    this.stopped = when;
  }
  copyToChannel() {}
}

class Fake {
  sampleRate = 44100;
  currentTime = 0;
  nodes: Node[] = [];
  destination = new Node("destination", this);
  createGain = () => new Node("gain", this);
  createOscillator = () => new Node("oscillator", this);
  createBufferSource = () => new Node("source", this);
  createBiquadFilter = () => new Node("filter", this);
  createStereoPanner = () => new Node("panner", this);
  createConvolver = () => new Node("convolver", this);
  createWaveShaper = () => new Node("shaper", this);
  createBuffer = (_channels: number, length: number, rate: number) => ({ duration: length / rate, length, getChannelData: () => new Float32Array(length), copyToChannel() {} });
}

const MOST_SECONDS: Record<keyof typeof EFFECTS, number> = { roll: 4, crash: 3.6, applause: 4.8 };
const ARGS: Partial<Record<keyof typeof EFFECTS, unknown[]>> = { roll: [1.8], applause: [2.5] };

describe("every awards-night sound, built against a recording stand-in", () => {
  for (const [name, effect] of Object.entries(EFFECTS) as [keyof typeof EFFECTS, (v: Voice, ...args: never[]) => void][]) {
    it(`${name}: schedules nothing the browser would refuse, stops everything it starts, and is over in good time`, () => {
      for (const seed of [1, 2, 3, 4, 5, 6]) {
        const c = new Fake();
        const bus = busFor(c as unknown as BaseAudioContext);
        const before = c.nodes.length;
        const t = 1;
        effect({ c: c as unknown as BaseAudioContext, t, bus, rnd: mulberry32(seed) }, ...((ARGS[name] ?? []) as never[]));
        const mine = c.nodes.slice(before);
        expect(mine.length, `${name} seed ${seed}`).toBeGreaterThan(2);
        expect(mine.length, `${name} seed ${seed} nodes`).toBeLessThan(900);
        let end = 0;
        for (const n of mine) {
          if (n.kind === "oscillator" || n.kind === "source") {
            expect(n.started, `${name}: a ${n.kind} that never starts`).not.toBeNull();
            expect(n.stopped, `${name}: a ${n.kind} that never stops`).not.toBeNull();
            expect(n.started!).toBeGreaterThanOrEqual(t - 1e-9);
            expect(n.stopped!).toBeGreaterThan(n.started!);
            end = Math.max(end, n.stopped!);
          }
          for (const p of [n.gain, n.frequency, n.Q, n.pan]) for (const e of p.events) end = Math.max(end, e.time);
        }
        expect(end - t, `${name} seed ${seed} runs for`).toBeLessThan(MOST_SECONDS[name]);
        for (const n of mine) {
          if (n.kind !== "oscillator" && n.kind !== "source") continue;
          const shapers: Node[] = [];
          const seen = new Set<Node>();
          const walk = (from: Node) => {
            for (const next of from.outs) {
              if (seen.has(next)) continue;
              seen.add(next);
              if (next.kind === "gain" && next.gain.events.length >= 2) shapers.push(next);
              walk(next);
            }
          };
          walk(n);
          expect(shapers.length, `${name}: a ${n.kind} with no envelope`).toBeGreaterThan(0);
          expect(shapers.some((g) => g.gain.value === 0), `${name}: a ${n.kind} that no envelope holds silent before it speaks`).toBe(true);
          expect(shapers.some((g) => valueAt(g.gain, n.stopped!) <= 0.002), `${name}: a ${n.kind} stopped while still audible`).toBe(true);
        }
      }
    });
  }

  it("fades to a floor nobody can hear", () => {
    expect(20 * Math.log10(FLOOR)).toBeLessThanOrEqual(-70);
  });
});
