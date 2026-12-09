import { describe, expect, it } from "vitest";
import { busFor, type Voice } from "@/templates/_shared/night/foley";
import { mulberry32 } from "@/templates/_shared/random";
import { EFFECTS, MIX } from "@/templates/do-not-press/sounds";

/**
 * Do Not Press's sounds, built against the same recording stand-in for the audio context as the night's
 * (tests/unit/night-sounds.test.ts): nothing the browser would refuse, every source started, stopped and held
 * silent by an envelope until it speaks, and over in good time.
 */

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

/** How long each may run, from the moment it starts, before it has to be over: the sound plus its room. */
const MOST_SECONDS: Record<keyof typeof EFFECTS, number> = { cover: 0.8, button: 0.7, plate: 0.7, beep: 0.6, powerDown: 1 };
const ARGS: Partial<Record<keyof typeof EFFECTS, unknown[]>> = { beep: [false] };

describe("every Do Not Press sound, built against a recording stand-in", () => {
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
        expect(mine.length, `${name} seed ${seed} nodes`).toBeLessThan(200);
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

  it("builds the alarm's tone far quieter than the strikes around it", () => {
    // Measured offline the tone peaks at -23 dBFS and the others at -14: the tone is built 0.05 loud against strikes of
    // several bands, so its MIX entry may sit near theirs. This holds it from being turned up past them by mistake.
    expect(MIX.beep).toBeLessThanOrEqual(Math.min(MIX.cover, MIX.button, MIX.plate, MIX.powerDown) + 0.5);
  });

  it("puts the button's body and the alarm's tones where a phone can play them", () => {
    const c = new Fake();
    const bus = busFor(c as unknown as BaseAudioContext);
    const before = c.nodes.length;
    EFFECTS.button({ c: c as unknown as BaseAudioContext, t: 1, bus, rnd: mulberry32(1) });
    const bands = c.nodes.slice(before).filter((n) => n.kind === "filter" && n.type === "bandpass").map((n) => n.frequency.value);
    expect(bands.filter((hz) => hz >= 600 && hz <= 900).length).toBeGreaterThanOrEqual(2);
    for (const high of [true, false]) {
      const k = new Fake();
      const b = busFor(k as unknown as BaseAudioContext);
      const from = k.nodes.length;
      EFFECTS.beep({ c: k as unknown as BaseAudioContext, t: 1, bus: b, rnd: mulberry32(1) }, high);
      const osc = k.nodes.slice(from).find((n) => n.kind === "oscillator")!;
      expect(osc.frequency.value).toBe(high ? 780 : 620);
      expect(osc.type).toBe("square");
    }
  });
});
