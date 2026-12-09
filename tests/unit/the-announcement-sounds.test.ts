import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { busFor, type Voice } from "@/templates/_shared/night/foley";
import { mulberry32 } from "@/templates/_shared/random";
import { FLOOR } from "@/templates/_shared/night/sound-math";
import { CRASH_BANDS, EFFECTS } from "@/templates/the-announcement/sounds";

/**
 * The Announcement's snare roll and cymbal, built against the same recording stand-in for the audio
 * context as tests/unit/night-sounds.test.ts: a broken sound is silent in the browser (the effects run
 * inside a try/catch), so this is where a non-finite time, a ramp to zero, a source that never stops or
 * one stopped while still audible is caught.
 */

describe("what the cymbal is made of", () => {
  it("rings in inharmonic bands between 3 and 9 kHz, the high ones dying first, in about 1.8 s", () => {
    for (const b of CRASH_BANDS) {
      expect(b.hz).toBeGreaterThanOrEqual(3000);
      expect(b.hz).toBeLessThanOrEqual(9000);
      expect(b.decay).toBeLessThanOrEqual(1.85);
    }
    CRASH_BANDS.forEach((b, i) => {
      if (!i) return;
      expect(b.hz).toBeGreaterThan(CRASH_BANDS[i - 1].hz);
      expect(b.decay).toBeLessThan(CRASH_BANDS[i - 1].decay);
      // Not a chord: no band sits on a whole-number multiple of the first.
      const ratio = b.hz / CRASH_BANDS[0].hz;
      expect(Math.abs(ratio - Math.round(ratio))).toBeGreaterThan(0.05);
    });
    expect(Math.max(...CRASH_BANDS.map((b) => b.decay))).toBeGreaterThan(1.6);
  });

  it("plays over a song held under MUSIC_CEILING, as the night gifts do", () => {
    const source = readFileSync("src/templates/the-announcement/Template.tsx", "utf8");
    expect(source).toMatch(/useGiftAudio\(data\.music, mode !== "preview", MUSIC_CEILING\)/);
  });
});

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

const MOST_SECONDS: Record<keyof typeof EFFECTS, number> = { rollTap: 0.2, crash: 2.1 };
const ARGS: Partial<Record<keyof typeof EFFECTS, unknown[]>> = { rollTap: [0.6] };

describe("each sound, built against a recording stand-in", () => {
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
        expect(mine.length, `${name} seed ${seed} nodes`).toBeLessThan(120);
        let end = 0;
        for (const n of mine) {
          if (n.kind === "oscillator" || n.kind === "source") {
            expect(n.started, `${name}: a ${n.kind} that never starts`).not.toBeNull();
            expect(n.stopped, `${name}: a ${n.kind} that never stops`).not.toBeNull();
            expect(n.started!, `${name}: starts before it is asked to`).toBeGreaterThanOrEqual(t - 1e-9);
            expect(n.stopped!, `${name}: stops before it starts`).toBeGreaterThan(n.started!);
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

  it("a roll stroke handed a destination plays into it, not straight to the room", () => {
    const c = new Fake();
    const bus = busFor(c as unknown as BaseAudioContext);
    const out = c.createGain();
    const before = c.nodes.length;
    EFFECTS.rollTap({ c: c as unknown as BaseAudioContext, t: 1, bus, rnd: mulberry32(2) }, 1, out as unknown as AudioNode);
    const mine = c.nodes.slice(before);
    expect(mine.some((n) => n.outs.includes(out))).toBe(true);
    expect(FLOOR).toBeGreaterThan(0);
  });
});
