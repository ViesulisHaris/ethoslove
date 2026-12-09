"use client";

/**
 * The Announcement's two sounds, made on the spot with WebAudio, through the night gifts' room
 * (../_shared/night/foley): a snare roll that the recipient's finger drives, and the one cymbal it
 * lands on. Both are muted with the song and silent without an audio device.
 *
 * The roll is not one long sound: it is a stream of short taps, each scheduled a little way ahead by
 * a loop that reads how far the hold has got, so it grows as the finger stays down and stops within
 * a few hundredths of a second when it lifts. Where each tap falls is `rollTaps`, a pure function.
 */
import { guard } from "../_shared/synth";
import { hashString, mulberry32 } from "../_shared/random";
import { busFor, filter, hit, noiseSource, send, sine, type Voice } from "../_shared/night/foley";
import { between, clamp, dB, type Rnd } from "../_shared/night/sound-math";

/**
 * Where each sits in the mix, in dB against how it is built, measured offline (the worst of several
 * seeds) against targets under LOUDEST_EFFECT_DB: the roll at full stretch near -15 dBFS, the cymbal near -12.
 */
const MIX = { roll: -8, crash: 3.4 };

/** The roll's clock: taps a second, how far ahead the loop schedules, how often it wakes, how fast it dies. */
export const ROLL = { rate: 22, lookahead: 0.06, tickMs: 25, release: 0.04 } as const;

/** How loud the roll is at this much of the hold: a murmur at the start, full at the top. */
export function rollLevel(progress: number): number {
  return dB(-16 + 16 * clamp(progress, 0, 1) ** 0.8);
}

export type RollTap = { at: number; level: number };

/**
 * The taps after the one at `last`, up to `until` (seconds on the audio clock), at about ROLL.rate a second
 * and never quite even, as two sticks are not; each at the level the hold is at, give or take a stick's worth.
 */
export function rollTaps(rnd: Rnd, last: number, until: number, progress: number): RollTap[] {
  const out: RollTap[] = [];
  let t = last;
  for (;;) {
    t += (1 / ROLL.rate) * between(rnd, 0.82, 1.18);
    if (t > until) break;
    // Alternate hands: every other stroke a touch softer.
    const hand = out.length % 2 ? 0.82 : 1;
    out.push({ at: t, level: rollLevel(progress) * hand * between(rnd, 0.8, 1) });
  }
  return out;
}

/** One stroke of a snare: the stick's crack, the head's body between 2 and 5 kHz, the wires' hiss, and a thump under it for headphones. */
const rollTap = (v: Voice, level = 1, out?: AudioNode) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.roll) * level;
  const mix = c.createGain();
  // The head and the wires: noise through the snare's bright band, gone in a few hundredths.
  const wires = noiseSource(v, "white", t, 0.08);
  const wg = c.createGain();
  hit(wg.gain, t, 0.9 * k, 0.0008, between(rnd, 0.035, 0.055));
  wires.connect(filter(c, "bandpass", between(rnd, 2900, 3900), 0.7)).connect(wg).connect(mix);
  const air = c.createGain();
  hit(air.gain, t, 0.35 * k, 0.0006, between(rnd, 0.025, 0.04));
  wires.connect(filter(c, "highpass", 5200, 0.7)).connect(air).connect(mix);
  // The stick: 2 ms of click, so it wakes the head's upper notes and not only its lowest.
  const stick = noiseSource(v, "white", t, 0.02);
  const sg = c.createGain();
  hit(sg.gain, t, 0.6 * k, 0.0003, 0.002);
  const body = c.createGain();
  body.gain.value = 1;
  stick.connect(sg);
  for (const [hz, q, gain] of [[2150, 9, 6], [3300, 11, 5], [4700, 12, 3.5]] as const) {
    const g = c.createGain();
    g.gain.value = gain;
    sg.connect(filter(c, "bandpass", hz * between(rnd, 0.98, 1.02), q)).connect(g).connect(body);
  }
  body.connect(mix);
  // A low thump: a bonus for headphones, nothing a phone plays.
  const tg = c.createGain();
  hit(tg.gain, t, 0.16 * k, 0.002, 0.035);
  sine(v, t, 0.05, [210, 170]).connect(tg).connect(mix);
  if (out) mix.connect(out);
  else send(v, mix, { dry: 1, wet: 0.2 });
};

/** The cymbal's bands: inharmonic, between 3 and 9 kHz, each with how loud it rings and for how long (s). */
export const CRASH_BANDS: readonly { hz: number; q: number; gain: number; decay: number }[] = [
  { hz: 3170, q: 7, gain: 1, decay: 1.75 },
  { hz: 4290, q: 8, gain: 0.9, decay: 1.6 },
  { hz: 5520, q: 9, gain: 0.75, decay: 1.4 },
  { hz: 6930, q: 10, gain: 0.6, decay: 1.15 },
  { hz: 8340, q: 10, gain: 0.45, decay: 0.9 },
];

/** One crash cymbal: the stick, a bright wash through a few ringing bands, about 1.8 s to die away. */
const crash = (v: Voice) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.crash);
  const pan = between(rnd, -0.15, 0.15);
  const mix = c.createGain();
  const wash = noiseSource(v, "white", t, 1.85);
  for (const b of CRASH_BANDS) {
    const g = c.createGain();
    hit(g.gain, t, b.gain * 0.9 * k, 0.002, b.decay * between(rnd, 0.95, 1.03));
    wash.connect(filter(c, "bandpass", b.hz * between(rnd, 0.985, 1.015), b.q)).connect(g).connect(mix);
  }
  // The sizzle over it, short: the first moment of a cymbal is noise before it is a ring.
  const fizz = c.createGain();
  hit(fizz.gain, t, 0.12 * k, 0.001, 0.5);
  wash.connect(filter(c, "highpass", 7000, 0.7)).connect(fizz).connect(mix);
  // The stick on the bell of it.
  const stick = noiseSource(v, "white", t, 0.03);
  const sg = c.createGain();
  hit(sg.gain, t, 0.25 * k, 0.0003, 0.004);
  stick.connect(filter(c, "bandpass", 3600, 1.2)).connect(sg).connect(mix);
  send(v, mix, { dry: 1, wet: 0.35, pan });
};

/** Every effect as a function of a voice, for a test or a bench that renders them without a speaker. */
export const EFFECTS = { rollTap, crash };

let plays = 0;
const luck = () => mulberry32(hashString(`the-announcement|${plays++}`));

/** One cymbal hit. */
export const playCrash = (muted: boolean) => guard(muted, (c, t) => crash({ c, t: t + 0.005, bus: busFor(c), rnd: luck() }));

/**
 * Starts a snare roll that follows `progress()` (0 to 1) for its level, and returns the function that
 * stops it: the taps already scheduled are faded out within ROLL.release, so it is quiet well inside
 * 80 ms of the finger lifting. A mute stops it too.
 */
export function startRoll(progress: () => number, muted: () => boolean): () => void {
  let c: BaseAudioContext | null = null;
  let master: GainNode | null = null;
  let last = 0;
  let stopped = false;
  const rnd = luck();
  const stop = () => {
    if (stopped) return;
    stopped = true;
    window.clearInterval(id);
    if (!c || !master) return;
    try {
      const now = c.currentTime;
      const g = master.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(0, now + ROLL.release);
      const m = master;
      window.setTimeout(() => m.disconnect(), 400);
    } catch {
      // no audio device
    }
  };
  const tick = () => {
    if (stopped) return;
    if (muted()) return stop();
    guard(false, (ctx, now) => {
      if (!master) {
        c = ctx;
        master = ctx.createGain();
        master.gain.value = 0;
        master.gain.setValueAtTime(0, now);
        master.gain.linearRampToValueAtTime(1, now + 0.03);
        send({ c: ctx, t: now, bus: busFor(ctx), rnd }, master, { dry: 1, wet: 0.22 });
        last = now;
      }
      const bus = busFor(ctx);
      for (const tap of rollTaps(rnd, Math.max(last, now), now + ROLL.lookahead, progress())) {
        rollTap({ c: ctx, t: tap.at, bus, rnd }, tap.level, master);
        last = tap.at;
      }
    });
  };
  const id = window.setInterval(tick, ROLL.tickMs);
  tick();
  return stop;
}
