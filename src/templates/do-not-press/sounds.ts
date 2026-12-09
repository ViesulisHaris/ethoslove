"use client";

/**
 * What the control desk sounds like, made on the spot with the night kit's tools (../_shared/night/foley): the clear
 * cover clicking up, the big button going in, the plate struck with its new words, the alarm and the power going.
 * Every one is silent when the gift is muted or there is no audio device. Their weight sits between 300 Hz and 4 kHz,
 * where a phone's speaker can play it; a low note under the button is for headphones only.
 */
import { guard } from "../_shared/synth";
import { busFor, filter, glide, hit, noiseSource, ring, send, sine, swell, tap, type Voice } from "../_shared/night/foley";
import { between, dB, type Mode, type Overtone } from "../_shared/night/sound-math";

/**
 * Where each sits in the mix, in dB against how it is built. Measured offline (worst of six seeds, OfflineAudioContext through the
 * shared bus): the cover, the button, the plate and the power going each peak at about -14 dBFS, under LOUDEST_EFFECT_DB (-11);
 * one alarm tone at -23, more than 12 dB under them. Every one but the button keeps over 0 dB through a 420 Hz high-pass (a
 * phone), the button -7.6 dB: its low thud is for headphones.
 */
export const MIX = { cover: 0.5, button: 7, plate: 5, beep: 1, powerDown: 3.4 };

/** The hard plastic of the cover: small, stiff, bright. */
const PLASTIC: readonly Mode[] = [
  { hz: 1850, q: 9, gain: 1 },
  { hz: 2950, q: 11, gain: 0.7 },
  { hz: 4300, q: 12, gain: 0.45 },
  { hz: 1150, q: 7, gain: 0.5 },
];
/** The button's switch body: a heavy plunger in a steel housing, ringing round 600 to 900 Hz. */
const SWITCH: readonly Mode[] = [
  { hz: 640, q: 14, gain: 1 },
  { hz: 870, q: 16, gain: 0.85 },
  { hz: 1240, q: 12, gain: 0.5 },
  { hz: 2100, q: 10, gain: 0.25 },
];
/** A small engraved steel plate: inharmonic, bright, short. */
const STEEL: readonly Overtone[] = [
  { ratio: 1, gain: 1, ring: 1 },
  { ratio: 1.47, gain: 0.7, ring: 0.8 },
  { ratio: 2.09, gain: 0.5, ring: 0.55 },
  { ratio: 2.56, gain: 0.35, ring: 0.4 },
];

/** The dry edge of a strike: 2 ms of filtered noise. */
function click(v: Voice, at: number, level: number, hz: number, q = 1, decay = 0.002) {
  const src = noiseSource(v, "white", at, decay + 0.02);
  const g = v.c.createGain();
  hit(g.gain, at, level, 0.0003, decay);
  src.connect(filter(v.c, "bandpass", hz, q)).connect(g);
  send(v, g, { dry: 1, wet: 0.12 });
}

/** The cover flipped up: a hard plastic click, a short squeak of its hinge, and the click of it landing behind the button. */
const cover = (v: Voice) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.cover);
  tap(v, t, PLASTIC, { level: 2.2 * k, burst: 0.002, tone: 7000, wet: 0.18 });
  click(v, t, 0.18 * k, 3600, 1.2);
  // The hinge: a thin sine that sticks and slides down a little.
  const squeak = c.createGain();
  const at = t + 0.03;
  swell(squeak.gain, at, 0.035 * k, 0.015, 0.05, 0.05);
  const hz = between(rnd, 1350, 1450);
  sine(v, at, 0.13, [hz, hz * 0.8]).connect(filter(c, "bandpass", 1300, 2)).connect(squeak);
  send(v, squeak, { dry: 1, wet: 0.2 });
  // Landing against its stop.
  tap(v, t + 0.2, PLASTIC, { level: 1.3 * k, burst: 0.002, tone: 6000, wet: 0.2 });
};

/** The big button going in: a 2 ms click, the switch's body ringing, and a low thud under it for headphones. */
const button = (v: Voice) => {
  const { c, t } = v;
  const k = dB(MIX.button);
  click(v, t, 0.22 * k, 3000, 1.1);
  tap(v, t, SWITCH, { level: 3.2 * k, burst: 0.002, tone: 5000, wet: 0.15 });
  const thud = c.createGain();
  hit(thud.gain, t, 0.04 * k, 0.004, 0.09);
  sine(v, t, 0.14, [150, 85]).connect(thud);
  send(v, thud, { dry: 1, wet: 0.05 });
};

/** The plate struck again with its new words: a short metallic strike between 1.5 and 4 kHz. */
const plate = (v: Voice) => {
  const { t, rnd } = v;
  const k = dB(MIX.plate);
  const hz = between(rnd, 1600, 1700);
  click(v, t, 0.16 * k, 3800, 1.4);
  ring(v, t, hz, STEEL, { level: 0.05 * k, decay: 0.22, attack: 0.001, wet: 0.25 });
};

/** One tone of the alarm: square-ish, low-passed so it is not harsh. `high` picks 780 or 620 Hz. */
const beep = (v: Voice, high = true) => {
  const { c, t } = v;
  const k = dB(MIX.beep);
  const osc = c.createOscillator();
  osc.type = "square";
  osc.frequency.value = high ? 780 : 620;
  const soft = filter(c, "lowpass", 1700, 0.6);
  const g = c.createGain();
  swell(g.gain, t, 0.05 * k, 0.012, 0.3, 0.06);
  osc.connect(soft).connect(g);
  osc.start(t);
  osc.stop(t + 0.012 + 0.3 + 0.06 + 0.02);
  send(v, g, { dry: 1, wet: 0.2 });
};

/** The power going: a click, then a tone falling from about 900 Hz to 300 Hz over half a second. */
const powerDown = (v: Voice) => {
  const { c, t } = v;
  const k = dB(MIX.powerDown);
  click(v, t, 0.2 * k, 2400, 1);
  tap(v, t, SWITCH, { level: 1.6 * k, burst: 0.002, tone: 4000, wet: 0.2 });
  const fall = c.createGain();
  swell(fall.gain, t + 0.01, 0.09 * k, 0.02, 0.28, 0.22);
  const osc = c.createOscillator();
  osc.type = "triangle";
  glide(osc.frequency, t + 0.01, 900, 300, 0.5);
  osc.start(t + 0.01);
  osc.stop(t + 0.56);
  osc.connect(filter(c, "lowpass", 2400, 0.7)).connect(fall);
  send(v, fall, { dry: 1, wet: 0.3 });
};

/** Every effect as a function of a voice, for the test and the bench, which render them without a speaker. */
export const EFFECTS = { cover, button, plate, beep, powerDown };

const play =
  <A extends unknown[]>(effect: (v: Voice, ...args: A) => void) =>
  (muted: boolean, ...args: A) =>
    guard(muted, (c, t) => effect({ c, t: t + 0.005, bus: busFor(c), rnd: Math.random }, ...args));

export const playCover = play(cover);
export const playButton = play(button);
export const playStampPlate = play(plate);
export const playPowerDown = play(powerDown);
const playBeep = play(beep);

/** The two tones take turns this often, in milliseconds. */
export const ALARM_STEP_MS = 450;
let alarm: number | null = null;

/** The alarm, two soft tones taking turns under everything until `stopAlarm`. Each tone is scheduled as it comes, so stopping cuts it within one. */
export function startAlarm(muted: boolean) {
  stopAlarm();
  if (muted || typeof window === "undefined") return;
  let high = true;
  playBeep(false, high);
  alarm = window.setInterval(() => {
    high = !high;
    playBeep(false, high);
  }, ALARM_STEP_MS);
}

export function stopAlarm() {
  if (alarm !== null && typeof window !== "undefined") window.clearInterval(alarm);
  alarm = null;
}
