"use client";

/**
 * The awards night, made on the spot with WebAudio: a snare roll, a cymbal, a room applauding. Built
 * with the night kit's tools (../_shared/night/foley), so they play in the same room as every other
 * gift's noises and are silent when the gift is muted. The weight of each sits between 1 and 9 kHz,
 * where a phone's speaker plays it; nothing here leans on a low note.
 */
import { guard } from "../_shared/synth";
import { mulberry32 } from "../_shared/random";
import { busFor, filter, hit, noiseSource, send, sprinkle, swell, type Voice } from "../_shared/night/foley";
import { between, clamp, dB, grains, type Grain, type Rnd } from "../_shared/night/sound-math";
import { playScrape } from "../_shared/night/sfx";

/**
 * Where each sits in the mix, in dB against how it is built, measured offline the way scripts/sfx-bench.mjs
 * measures the night's sounds: the roll and the applause peak near -16 dBFS, the crash near -13, all under
 * LOUDEST_EFFECT_DB (-11) so none of them clips on top of the song.
 */
export const MIX = {
  roll: -5.2,
  crash: 0.5,
  applause: -2.7,
};

/** Snare strokes about 22 a second, never quite even, getting louder towards the hit. */
export function rollStrokes(rnd: Rnd, seconds: number): Grain[] {
  const length = clamp(seconds, 0.4, 4);
  return grains(rnd, { length, rate: 22, hz: [2400, 4600], len: [0.022, 0.04], level: [0.7, 1], shape: (x) => 0.4 + 0.6 * clamp(x, 0, 1) ** 1.6 });
}

/**
 * A room clapping: many short claps at once, quick to swell and slower to thin out, the way an audience
 * starts all together and stops one by one.
 */
export const applauseShape = (x: number) => {
  const p = clamp(x, 0, 1);
  return p < 0.18 ? Math.sin((p / 0.18) * (Math.PI / 2)) : Math.max(0, 1 - (p - 0.18) / 0.82) ** 1.3;
};

export function claps(rnd: Rnd, seconds: number): Grain[] {
  return grains(rnd, { length: clamp(seconds, 0.8, 5), rate: 34, hz: [1000, 3000], len: [0.007, 0.018], level: [0.45, 1], shape: applauseShape });
}

/** The snare roll: a stick's tap of bright noise for each stroke, through the snare wires and the drum's head. */
const roll = (v: Voice, seconds = 1.8) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.roll);
  const strokes = rollStrokes(rnd, seconds);
  const length = clamp(seconds, 0.4, 4);
  // The wires: bright noise, a tap at a time, its pitch moving a little from stroke to stroke.
  const wires = noiseSource(v, "white", t, length + 0.05);
  const band = filter(c, "bandpass", 3200, 0.9);
  const wg = c.createGain();
  sprinkle(wg.gain, band.frequency, t, strokes, 0.0015);
  wires.connect(band).connect(wg);
  send(v, wg, { dry: 1, wet: 0.25, level: 0.9 * k });
  // The head: the same strokes lower down, the body of the drum where a phone still plays it.
  const head = noiseSource(v, "pink", t, length + 0.05);
  const hb = filter(c, "bandpass", 1150, 1.4);
  const hg = c.createGain();
  sprinkle(hg.gain, null, t, strokes.map((s) => ({ ...s, len: s.len * 0.6 })), 0.001);
  head.connect(hb).connect(hg);
  send(v, hg, { dry: 1, wet: 0.2, level: 0.55 * k });
};

/** The partials of a crash cymbal: bands of noise at inharmonic places between 3 and 9 kHz, the lower ones ringing longer. */
export const CYMBAL: readonly { hz: number; q: number; gain: number; ring: number }[] = [
  { hz: 3150, q: 3, gain: 1, ring: 1 },
  { hz: 4270, q: 4, gain: 0.85, ring: 0.9 },
  { hz: 5390, q: 4, gain: 0.7, ring: 0.8 },
  { hz: 6710, q: 5, gain: 0.55, ring: 0.7 },
  { hz: 8230, q: 5, gain: 0.45, ring: 0.6 },
];
/** How long the plate takes to fade to nothing (the envelope's decay); it is audible for about the first 1.4 to 1.8 s. */
export const CRASH_SECONDS = 2.6;

/** The cymbal: the stick's crack, then the shimmer of the plate ringing out. */
const crash = (v: Voice) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.crash);
  const src = noiseSource(v, "white", t, CRASH_SECONDS + 0.1);
  const mix = c.createGain();
  for (const p of CYMBAL) {
    const g = c.createGain();
    hit(g.gain, t, p.gain, 0.002, CRASH_SECONDS * p.ring);
    src.connect(filter(c, "bandpass", p.hz * between(rnd, 0.98, 1.02), p.q)).connect(g).connect(mix);
  }
  // A wash over the partials, so it is a cymbal and not five whistles.
  const wash = c.createGain();
  hit(wash.gain, t, 0.35, 0.003, CRASH_SECONDS * 0.7);
  src.connect(filter(c, "highpass", 3000)).connect(filter(c, "lowpass", 9500)).connect(wash).connect(mix);
  send(v, mix, { dry: 1, wet: 0.35, pan: between(rnd, -0.15, 0.15), level: 0.5 * k });
  // The stick on the bell of the cymbal: a short bright crack.
  const stick = noiseSource(v, "white", t, 0.06);
  const sg = c.createGain();
  hit(sg.gain, t, 0.5 * k, 0.0005, 0.035);
  stick.connect(filter(c, "bandpass", 2600, 1.2)).connect(sg);
  send(v, sg, { dry: 1, wet: 0.2 });
};

/** Applause: three sections of the room clapping, left, middle and right, with the hall's murmur under them. */
const applause = (v: Voice, seconds = 2.5) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.applause);
  const length = clamp(seconds, 0.8, 5);
  for (const pan of [-0.55, 0, 0.55]) {
    const hands = noiseSource(v, "white", t, length + 0.05);
    const band = filter(c, "bandpass", 1800, 1.1);
    const g = c.createGain();
    sprinkle(g.gain, band.frequency, t, claps(rnd, length), 0.0008);
    hands.connect(band).connect(g);
    send(v, g, { dry: 1, wet: 0.35, pan, level: 0.8 * k });
  }
  // The murmur: claps too many and too far to hear one by one.
  const air = noiseSource(v, "pink", t, length + 0.05);
  const ag = c.createGain();
  swell(ag.gain, t, 0.12, length * 0.15, length * 0.15, length * 0.65);
  air.connect(filter(c, "bandpass", 1600, 0.8)).connect(ag);
  send(v, ag, { dry: 1, wet: 0.4, level: k });
};

/** Every effect as a function of a voice, for anything that wants to render them without a speaker. */
export const EFFECTS = { roll, crash, applause };

const play =
  <A extends unknown[]>(effect: (v: Voice, ...args: A) => void) =>
  (muted: boolean, seed: number, ...args: A) =>
    guard(muted, (c, t) => effect({ c, t: t + 0.005, bus: busFor(c), rnd: mulberry32(seed) }, ...args));

/** The drum roll, over `seconds`. The same `seed` plays the same roll. */
export const playRoll = play(roll);
/** The cymbal at the end of the roll. */
export const playCrash = play(crash);
/** The room applauding, over `seconds` (about 2.5). */
export const playApplause = play(applause);

/** A fingertip rubbing brass: the night kit's scrape, short and quiet. Call it as often as you like: it plays at most every 280 ms. */
let lastRub = 0;
export function playRub(muted: boolean, now: number) {
  if (now - lastRub < 280) return;
  lastRub = now;
  playScrape(muted, 260);
}
