"use client";

/**
 * The noises of a Halloween night, made on the spot with WebAudio: nothing is downloaded, and every
 * one is silent when the gift is muted or the browser has no audio device. Each is a few layers (a
 * click that starts it, a body that rings, air around it) played into one room (see ./foley), and
 * every pitch and shape is picked by the numbers in ./sound-math. They are quiet on purpose: the
 * sender's song is the floor, these are the room it plays in.
 *
 * A sound that follows a movement takes a `delay` and a length (`ms`), so it can be put where the
 * movement is, not where it starts: a jar that speeds up into a pot is loudest when it lands, a
 * piece of pumpkin makes its noise when it reaches the table and not when the knife lets go.
 */
import { guard } from "../synth";
import { build, busFor, filter, glide, hit, noiseSource, ring, send, sine, sprinkle, swell, sweepPan, tap, wobble, bubble, type Voice } from "./foley";
import { BELL, BONE_MODES, BOTTLE_MODES, CARD_MODES, CELESTA, DESK_MODES, DOOR_MODES, GLASS, HATCH, HATCH_MODES, JINGLE, JINGLE_HZ, RENDER_LAG_S, RIND_MODES, bellHz, between, bubbleSpec, clamp, creakPitch, creakSlips, dB, glassHz, grains, sparkHz, thunderEnvelope } from "./sound-math";

/** When a sound that follows a movement starts and how long it runs: `delay` seconds after the call, over `ms`. */
export type Timing = { delay?: number; ms?: number };

/**
 * Where each sound sits in the mix, in dB against how it is built. Found by rendering each one under
 * many seeds and measuring its loudest peak, against a target of its own (scripts/sfx-bench.mjs). The
 * song under a gift peaks at about -3 dBFS, so anything that could land on one of its peaks has to stay
 * under about -11 dBFS or the two add up past full scale and clip in the speaker: a thunderclap peaks at
 * -12, a knock and a cork at -11, a creak at -15, a planchette's scrape at -22. A sound that is turned up
 * or down is turned here, without touching its design.
 */
const MIX = {
  thunder: -19.3,
  creak: -14.7,
  scrape: -8.8,
  tink: -0.1,
  whoosh: -0.2,
  flutter: -5.7,
  bubbles: -5.9,
  splash: -7.3,
  cork: -9.2,
  sparkle: 8.7,
  ignite: -3.4,
  carve: -9.1,
  thunk: -3.8,
  chime: -1.9,
  knock: -13.1,
  boil: -6.3,
  glow: -5.3,
  flap: -3.3,
  rattle: -4.4,
  jingle: 8.9,
  scribble: -5.3,
  stamp: -10.1,
  rustle: -6.5,
  snap: -8.7,
  crackle: -2.6,
  tear: -0.2,
  hatch: -5.5,
  envelope: 3.6,
  ting: 0.1,
  peg: 9.7,
  slosh: -5.4,
  crunch: -6.8,
};

/** The arch of a sound that comes up out of nothing and goes back into it. */
const arch = (x: number) => Math.sin(Math.PI * clamp(x, 0, 1)) ** 0.7;

/** A short click of filtered noise: the dry edge of a strike, a tap of the tongue on a bottle. */
function click(v: Voice, at: number, level: number, hz: number, q: number, decay: number, o: { wet?: number; pan?: number } = {}) {
  const src = noiseSource(v, "white", at, decay + 0.02);
  const g = v.c.createGain();
  hit(g.gain, at, level, 0.0003, decay);
  src.connect(filter(v.c, "bandpass", hz, q)).connect(g);
  send(v, g, { dry: 1, wet: o.wet ?? 0.1, pan: o.pan });
}

/**
 * Thunder: a crack if the strike is near, then a long roll that darkens as it goes, which is what
 * distance does to a sound. `near` is 0 (far off) to 1 (overhead). There is no note under 100 Hz in
 * it: a phone cannot play one, a laptop barely can, and it is what makes a small speaker crackle.
 */
const thunder = (v: Voice, near = 0.6) => {
  const { c, t, rnd } = v;
  // Distance does three things to thunder: it takes the crack out, it shortens the roll, and it makes it quieter.
  const k = dB(MIX.thunder) * (0.5 + 0.5 * near);
  const length = between(rnd, 2.2, 2.8) + 1.6 * near;
  // The roll: two slabs of dark noise, one to each side, swelling and fading on their own schedules.
  [-0.3, 0.3].forEach((side, i) => {
    const slab = noiseSource(v, "brown", t, length);
    const dark = filter(c, "lowpass", 360 + 520 * near, 0.6);
    glide(dark.frequency, t, 360 + 520 * near, 130, length * 0.9);
    const rolls = c.createGain();
    rolls.gain.value = 0;
    rolls.gain.setValueAtTime(0, t);
    for (const [at, level] of thunderEnvelope(rnd, length)) rolls.gain.linearRampToValueAtTime(level * (i ? 0.8 : 1), t + at);
    slab.connect(dark).connect(rolls);
    send(v, rolls, { dry: 1, wet: 0.45, pan: side, level: 3 * k });
  });
  // The growl: the same roll in the middle of the voice, where a phone's speaker lives.
  const growl = noiseSource(v, "pink", t, length);
  const throat = filter(c, "bandpass", 900, 0.6);
  glide(throat.frequency, t, 900, 240, length * 0.85);
  const gg = c.createGain();
  gg.gain.value = 0;
  gg.gain.setValueAtTime(0, t);
  for (const [at, level] of thunderEnvelope(rnd, length)) gg.gain.linearRampToValueAtTime(level, t + at);
  growl.connect(throat).connect(gg);
  send(v, gg, { dry: 1, wet: 0.4, level: 1.6 * k });
  // The crack, only if the lightning was close: a hard snap, then the air sizzling along the bolt.
  if (near > 0.25) {
    const snap = noiseSource(v, "white", t, 0.5);
    const bright = filter(c, "highpass", 1100);
    const top = filter(c, "lowpass", 5200);
    snap.connect(bright).connect(top);
    const crack = c.createGain();
    hit(crack.gain, t, 0.5 * near * k, 0.001, 0.07);
    const sizzle = c.createGain();
    sprinkle(sizzle.gain, null, t, grains(rnd, { length: 0.34, rate: 70, hz: [2000, 2000], len: [0.004, 0.012], level: [0.1, 0.3], shape: (x) => (1 - x) ** 1.4 }).map((g) => ({ ...g, level: g.level * near * k })));
    top.connect(crack);
    top.connect(sizzle);
    send(v, crack, { dry: 1, wet: 0.3, pan: 0.1 });
    send(v, sizzle, { dry: 1, wet: 0.3, pan: -0.1 });
  }
};

/**
 * A hinge that has not been oiled: a sawtooth voice sliding up and down, set singing in the places
 * wood and iron resonate, and broken into the quick sticks and slips of friction.
 */
const creak = (v: Voice) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.creak);
  const length = between(rnd, 0.95, 1.35);
  const voice = c.createOscillator();
  voice.type = "sawtooth";
  voice.frequency.setValueCurveAtTime(Float32Array.from(creakPitch(rnd, 28)), t, length);
  voice.start(t);
  voice.stop(t + length + 0.05);
  const mix = c.createGain();
  for (const [hz, q, gain] of [[520, 7, 4], [1250, 9, 2.8], [2400, 6, 1.1]] as const) {
    const g = c.createGain();
    g.gain.value = gain;
    voice.connect(filter(c, "bandpass", hz, q)).connect(g).connect(mix);
  }
  const rasp = noiseSource(v, "pink", t, length);
  const rg = c.createGain();
  rg.gain.value = 1.4;
  rasp.connect(filter(c, "bandpass", 1500, 1.8)).connect(rg).connect(mix);
  // Sticking and slipping: the amplitude never settles, and never repeats itself.
  const slip = c.createGain();
  slip.gain.setValueAtTime(0.16, t);
  for (const s of creakSlips(rnd, length)) {
    slip.gain.linearRampToValueAtTime(s.amp, t + s.at + 0.004);
    slip.gain.exponentialRampToValueAtTime(0.16, t + s.at + s.len);
  }
  const shaped = c.createGain();
  swell(shaped.gain, t, 1, 0.12, length * 0.5, length * 0.35);
  mix.connect(slip).connect(shaped);
  // The groan of the wood the hinge is screwed into.
  const groan = c.createGain();
  swell(groan.gain, t, 0.05, 0.2, length * 0.4, length * 0.3);
  sine(v, t, length, [110, 130]).connect(groan);
  const out = c.createGain();
  shaped.connect(out);
  groan.connect(out);
  send(v, out, { dry: 1, wet: 0.25, pan: between(rnd, -0.15, 0.15), level: 0.9 * k });
};

/** Wood sliding on wood: the planchette moving. `ms` is how long it travels. */
const scrape = (v: Voice, ms = 450) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.scrape);
  const length = clamp(ms / 1000, 0.22, 1.1);
  const mix = c.createGain();
  // The friction itself, always faltering a little.
  const grit = noiseSource(v, "pink", t, length);
  const band = filter(c, "bandpass", 900, 0.9);
  glide(band.frequency, t, between(rnd, 750, 1000), between(rnd, 1300, 1800), length);
  const gg = c.createGain();
  wobble(gg.gain, t, length, 38, 0.45, 1, arch, rnd);
  grit.connect(band).connect(gg).connect(mix);
  // The weight of the wood under it.
  const weight = noiseSource(v, "brown", t, length);
  const wg = c.createGain();
  swell(wg.gain, t, 0.5, length * 0.3, length * 0.2, length * 0.45);
  weight.connect(filter(c, "lowpass", 420)).connect(wg).connect(mix);
  // A hair of air on top.
  const air = noiseSource(v, "white", t, length);
  const ag = c.createGain();
  wobble(ag.gain, t, length, 30, 0.3, 1, arch, rnd);
  air.connect(filter(c, "highpass", 4200)).connect(filter(c, "lowpass", 8000)).connect(ag);
  const ar = c.createGain();
  ar.gain.value = 0.07;
  ag.connect(ar).connect(mix);
  send(v, mix, { dry: 1, wet: 0.15, pan: between(rnd, -0.2, 0.2), level: 0.55 * k });
};

/**
 * A fingertip on a wine glass: a letter lighting up. The pitch follows a pentatonic scale, so a word
 * of them plays a small tune; `rise` climbs it instead, for things lighting one after another.
 */
const tink = (v: Voice, step = 0, mode: "walk" | "rise" = "walk", level = 1) => {
  const { t, rnd } = v;
  // `level` under 1 is for tinks that come one on another (a string of bulbs, a row of sweets): each rings on under the next.
  const k = dB(MIX.tink) * level;
  const hz = glassHz(step, mode) * between(rnd, 0.998, 1.002);
  const pan = between(rnd, -0.3, 0.3);
  ring(v, t, hz, GLASS, { level: 0.09 * k, decay: 1.15, attack: 0.004, wet: 0.45, pan });
  // A twin a hair out of tune, so it shimmers the way a real glass does.
  ring(v, t, hz * 1.0032, [GLASS[0]], { level: 0.05 * k, decay: 1, attack: 0.004, wet: 0.4, pan });
  click(v, t, 0.02 * k, 5200, 1, 0.006, { wet: 0.2, pan });
};

/**
 * Air moving through a room, over `ms`. `peak` is how far through it is loudest: halfway for a gust,
 * most of the way for something that speeds up into where it is going (a jar into a pot), so the rush
 * and the arrival are one sound.
 */
const whoosh = (v: Voice, o: Timing & { peak?: number } = {}) => {
  const { c, rnd } = v;
  const t = v.t + (o.delay ?? 0);
  const k = dB(MIX.whoosh);
  const length = o.ms ? clamp(o.ms / 1000, 0.2, 2) : between(rnd, 0.34, 0.5);
  const peak = clamp(o.peak ?? 0.5, 0.15, 0.95);
  const mix = c.createGain();
  const air = noiseSource(v, "pink", t, length);
  const band = filter(c, "bandpass", 400, 1.1);
  glide(band.frequency, t, between(rnd, 300, 420), between(rnd, 2200, 3000), length);
  const g = c.createGain();
  swell(g.gain, t, 0.5, length * peak, 0, length * (1 - peak));
  air.connect(band).connect(g).connect(mix);
  // The body of it, in the middle of the voice, so a long one has some weight.
  const body = noiseSource(v, "pink", t, length);
  const bg = c.createGain();
  swell(bg.gain, t, 0.3, length * peak, 0, length * (1 - peak));
  body.connect(filter(c, "bandpass", 260, 0.7)).connect(bg).connect(mix);
  const hiss = noiseSource(v, "white", t, length);
  const hg = c.createGain();
  swell(hg.gain, t, 0.06, length * Math.min(0.95, peak + 0.05), 0, length * Math.max(0.05, 0.95 - peak));
  hiss.connect(filter(c, "highpass", 3200)).connect(filter(c, "lowpass", 9000)).connect(hg).connect(mix);
  const dir = rnd() < 0.5 ? -1 : 1;
  send(v, sweepPan(v, mix, t, length, dir * -0.5, dir * 0.5), { dry: 1, wet: 0.3, level: k });
};

/**
 * Wing-beats: bats in the air, over `ms`. A hundred small leathery flaps, scattered to either side, in
 * a stir of air. `peak` is how far through it is loudest; `soft` is for a swarm that is only circling.
 */
const flutter = (v: Voice, o: Timing & { peak?: number; soft?: boolean } = {}) => {
  const { c, rnd } = v;
  const t = v.t + (o.delay ?? 0);
  const k = dB(MIX.flutter) * (o.soft ? 0.5 : 1);
  const length = o.ms ? clamp(o.ms / 1000, 0.4, 3.4) : between(rnd, 0.8, 1.05);
  const peak = clamp(o.peak ?? 0.45, 0.15, 0.85);
  // Loud at `peak`, rising to it and falling away from it.
  const shape = (x: number) => Math.min(1, x / peak) ** 1.2 * Math.min(1, (1 - x) / (1 - peak)) ** 1.1;
  for (const side of [-1, 1]) {
    // The flaps: soft, leathery, each a little different in pitch and none of them sharp.
    const src = noiseSource(v, "pink", t, length);
    const band = filter(c, "bandpass", 900, 1.6);
    const g = c.createGain();
    sprinkle(g.gain, band.frequency, t, grains(rnd, { length, rate: 11, hz: [450, 1700], len: [0.026, 0.055], level: [0.35, 1], shape }), 0.008);
    src.connect(band).connect(g);
    send(v, g, { dry: 1, wet: 0.25, pan: side * 0.45, level: 0.6 * k });
    // The push of air under each beat.
    const push = noiseSource(v, "pink", t, length);
    const low = filter(c, "bandpass", 380, 0.7);
    const pg = c.createGain();
    sprinkle(pg.gain, low.frequency, t, grains(rnd, { length, rate: 9, hz: [280, 520], len: [0.03, 0.06], level: [0.4, 1], shape }), 0.01);
    push.connect(low).connect(pg);
    send(v, pg, { dry: 1, wet: 0.2, pan: side * 0.3, level: 0.9 * k });
  }
  const air = noiseSource(v, "pink", t, length);
  const ag = c.createGain();
  swell(ag.gain, t, 0.22, length * peak, 0, length * (1 - peak));
  air.connect(filter(c, "bandpass", 900, 0.8)).connect(ag);
  send(v, ag, { dry: 1, wet: 0.2, level: k });
};

/** One to three bubbles breaking the surface of something thick: each a different size, so each its own note. */
const bubbles = (v: Voice) => {
  const { t, rnd } = v;
  const k = dB(MIX.bubbles);
  const n = rnd() < 0.55 ? 1 : rnd() < 0.6 ? 2 : 3;
  let at = t;
  for (let i = 0; i < n; i++) {
    bubble(v, at, bubbleSpec(rnd, between(rnd, 0.3, 1) * (1 - i * 0.25)), { level: 0.25 * k, pan: between(rnd, -0.3, 0.3) });
    at += between(rnd, 0.06, 0.14);
  }
};

/**
 * Something dropped into liquid: a plunk, the water thrown up, a fizz as the magic takes, then the
 * drops falling back (the picture throws them up and they come down over most of a second), and a big
 * bubble following it down.
 */
const splash = (v: Voice) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.splash);
  const plunk = c.createGain();
  hit(plunk.gain, t, 0.45 * k, 0.0015, 0.09);
  sine(v, t, 0.14, [between(rnd, 380, 460), 150]).connect(plunk);
  send(v, plunk, { dry: 1, wet: 0.2 });
  click(v, t, 0.25 * k, 520, 1.2, 0.045, { wet: 0.2 });
  const spray = noiseSource(v, "pink", t, 0.5);
  const band = filter(c, "bandpass", 2400, 0.9);
  glide(band.frequency, t, 2600, 650, 0.42);
  const sg = c.createGain();
  hit(sg.gain, t, 0.42 * k, 0.006, 0.26);
  spray.connect(band).connect(sg);
  send(v, sg, { dry: 1, wet: 0.3 });
  // The fizz of the potion taking what it was given.
  const fizz = noiseSource(v, "white", t + 0.05, 0.5);
  const fg = c.createGain();
  hit(fg.gain, t + 0.05, 0.05 * k, 0.03, 0.3);
  fizz.connect(filter(c, "bandpass", 5200, 1.1)).connect(fg);
  send(v, fg, { dry: 1, wet: 0.3 });
  for (let i = 0; i < 3; i++) bubble(v, t + between(rnd, 0.06, 0.25), bubbleSpec(rnd, between(rnd, 0, 0.25)), { level: 0.16 * k, pan: between(rnd, -0.4, 0.4) });
  for (let i = 0; i < 5; i++) bubble(v, t + between(rnd, 0.4, 0.9), bubbleSpec(rnd, between(rnd, 0, 0.3)), { level: 0.14 * k, pan: between(rnd, -0.5, 0.5) });
  bubble(v, t + 0.045, bubbleSpec(rnd, 0.9), { level: 0.3 * k });
};

/**
 * A brew coming to the boil, over `ms`: a thick simmer that swells and rolls over, bubbles of every
 * size breaking faster as it goes, and the hiss of steam above.
 */
const boil = (v: Voice, o: Timing = {}) => {
  const { c, rnd } = v;
  const t = v.t + (o.delay ?? 0);
  const k = dB(MIX.boil);
  const length = clamp((o.ms ?? 2300) / 1000, 0.6, 4);
  const mix = c.createGain();
  const turn = noiseSource(v, "pink", t, length);
  const body = filter(c, "bandpass", 330, 0.8);
  const bg = c.createGain();
  swell(bg.gain, t, 0.5, length * 0.55, length * 0.1, length * 0.35);
  const roll = c.createGain();
  wobble(roll.gain, t, length, 4.5, 0.55, 1, () => 1, rnd);
  turn.connect(body).connect(bg).connect(roll).connect(mix);
  const steam = noiseSource(v, "white", t, length);
  const sg = c.createGain();
  swell(sg.gain, t, 0.03, length * 0.6, 0, length * 0.4);
  steam.connect(filter(c, "highpass", 3500)).connect(filter(c, "lowpass", 9000)).connect(sg).connect(mix);
  send(v, mix, { dry: 1, wet: 0.3, level: k });
  // More of them, and bigger, the longer it goes.
  const count = Math.round(length * 10);
  for (let i = 0; i < count; i++) {
    const x = Math.pow(rnd(), 0.75);
    bubble(v, t + x * length, bubbleSpec(rnd, between(rnd, 0.1, 1)), { level: 0.2 * k * (0.35 + 0.65 * x), pan: between(rnd, -0.5, 0.5) });
  }
};

/** A cork leaving a bottle: a hollow note that falls as it leaves, the bottle ringing after it, and a puff of air. */
const cork = (v: Voice) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.cork);
  const f = between(rnd, 0.95, 1.05);
  const pop = c.createGain();
  hit(pop.gain, t, 0.8 * k, 0.0006, 0.045);
  sine(v, t, 0.07, [900 * f, 300 * f]).connect(pop);
  send(v, pop, { dry: 1, wet: 0.2 });
  tap(v, t, BOTTLE_MODES.map((m) => ({ ...m, hz: m.hz * f })), { level: 4 * k, burst: 0.0025, tone: 2600, wet: 0.3 });
  click(v, t, 0.07 * k, 3000, 0.8, 0.006);
  // The puff starts when its envelope does: a gain that has not been told what to do yet is 1, not 0.
  const puff = noiseSource(v, "pink", t + 0.01, 0.16);
  const pg = c.createGain();
  hit(pg.gain, t + 0.01, 0.025 * k, 0.006, 0.12);
  puff.connect(filter(c, "bandpass", 2400, 0.7)).connect(pg);
  send(v, pg, { dry: 1, wet: 0.2 });
};

/**
 * Magic dust, over `ms`: glints of light, thick through the middle and thin at the ends, each a small
 * bell from the same scale as the glass and the bells, with a breath of high air hanging over them.
 */
const sparkle = (v: Voice, o: Timing = {}) => {
  const { c, rnd } = v;
  const t = v.t + (o.delay ?? 0);
  const k = dB(MIX.sparkle);
  const length = clamp((o.ms ?? 900) / 1000, 0.5, 2.5);
  for (const g of grains(rnd, { length, rate: 20, hz: [0, 10], len: [0.1, 0.26], level: [0.4, 1], shape: (x) => Math.sin(Math.PI * clamp(x, 0, 1)) ** 0.5 })) {
    ring(v, t + g.at, sparkHz(g.hz), CELESTA.slice(0, 2), { level: 0.05 * k * g.level, decay: g.len * 2.4, attack: 0.002, wet: 0.5, pan: between(rnd, -0.7, 0.7) });
  }
  const dust = noiseSource(v, "white", t, length + 0.2);
  const dg = c.createGain();
  swell(dg.gain, t, 0.01 * k, length * 0.2, 0, length * 0.8);
  dust.connect(filter(c, "highpass", 6000)).connect(filter(c, "lowpass", 12000)).connect(dg);
  send(v, dg, { dry: 1, wet: 0.3 });
};

/**
 * Something precious coming into the light, over `ms`: a soft chord (A, E and G, which belong to every
 * note in the night) that swells in and lets go slowly, each note doubled a few cents apart so it breathes.
 */
const glow = (v: Voice, o: Timing = {}) => {
  const { c } = v;
  const t = v.t + (o.delay ?? 0);
  const k = dB(MIX.glow);
  const length = clamp((o.ms ?? 2200) / 1000, 0.8, 4);
  const mix = c.createGain();
  for (const hz of [440, 659.26, 783.99]) {
    for (const cents of [-3, 3]) {
      const g = c.createGain();
      swell(g.gain, t, 0.035, length * 0.22, length * 0.12, length * 0.66);
      sine(v, t, length, hz * 2 ** (cents / 1200)).connect(g).connect(mix);
    }
  }
  send(v, mix, { dry: 1, wet: 0.55, level: k });
};

/** A wick catching: the match's dry rasp, the soft whoomp of the flame taking, and a small flame settling with a crackle in it. */
const ignite = (v: Voice) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.ignite);
  const scratch = noiseSource(v, "pink", t, 0.2);
  const sg = c.createGain();
  wobble(sg.gain, t, 0.16, 120, 0.4, 1, (x) => x ** 1.4, rnd);
  scratch.connect(filter(c, "bandpass", 2800, 1.3)).connect(sg);
  send(v, sg, { dry: 1, wet: 0.1, level: 0.16 * k });
  const flare = t + 0.1;
  const puff = noiseSource(v, "pink", flare, 0.6);
  const open = filter(c, "bandpass", 350, 0.7);
  glide(open.frequency, flare, 350, 1800, 0.28);
  const pg = c.createGain();
  hit(pg.gain, flare, 0.9 * k, 0.05, 0.4);
  puff.connect(open).connect(pg);
  send(v, pg, { dry: 1, wet: 0.35 });
  const thump = c.createGain();
  hit(thump.gain, flare, 0.25 * k, 0.01, 0.25);
  sine(v, flare, 0.3, [170, 100]).connect(thump);
  send(v, thump, { dry: 1, wet: 0.2 });
  const flame = noiseSource(v, "pink", flare + 0.1, 1.2);
  const fg = c.createGain();
  wobble(fg.gain, flare + 0.1, 1.2, 14, 0.5, 1, (x) => (1 - x) ** 1.2 * Math.min(1, x * 8), rnd);
  flame.connect(filter(c, "bandpass", 650, 0.6)).connect(fg);
  send(v, fg, { dry: 1, wet: 0.2, level: 0.05 * k });
  for (let i = 0; i < 6; i++) click(v, flare + between(rnd, 0.2, 1), between(rnd, 0.05, 0.14) * k, 3400, 0.9, 0.004, { pan: between(rnd, -0.4, 0.4) });
};

/** A blade scoring a rind: a crunch that comes in grains, the edge scraping, and a small wet bite as it goes in. `ms` is the length of the cut. */
const carve = (v: Voice, ms = 450) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.carve);
  const length = clamp(ms / 1000, 0.18, 1);
  const rind = noiseSource(v, "pink", t, length);
  const lo = filter(c, "bandpass", 1000, 1.1);
  const g = c.createGain();
  sprinkle(g.gain, lo.frequency, t, grains(rnd, { length, rate: 55, hz: [650, 1700], len: [0.01, 0.022], level: [0.45, 1], shape: (x) => Math.min(1, x * 8, (1 - x) * 5) }));
  rind.connect(lo).connect(g);
  send(v, g, { dry: 1, wet: 0.1, level: 0.9 * k });
  const edge = noiseSource(v, "white", t, length);
  const eg = c.createGain();
  wobble(eg.gain, t, length, 40, 0.3, 1, arch, rnd);
  edge.connect(filter(c, "bandpass", 3800, 1.2)).connect(filter(c, "lowpass", 6000)).connect(eg);
  send(v, eg, { dry: 1, wet: 0.05, level: 0.06 * k });
  tap(v, t, [{ hz: 700, q: 3, gain: 1 }, { hz: 1300, q: 3, gain: 0.5 }], { level: 0.5 * k, burst: 0.012, tone: 3000, wet: 0.08 });
};

/** A cut-out piece landing on the table, `delay` seconds from now: a soft knock that tips and settles. */
const thunk = (v: Voice, o: Timing = {}) => {
  const { c, rnd } = v;
  const t = v.t + (o.delay ?? 0);
  const k = dB(MIX.thunk);
  const f = between(rnd, 190, 290);
  const pan = between(rnd, -0.25, 0.25);
  const modes = (m: number) => RIND_MODES.map((r) => ({ ...r, hz: r.hz * f * m }));
  tap(v, t, modes(1), { level: 9 * k, burst: 0.0025, tone: 3000, wet: 0.15, pan });
  const body = c.createGain();
  hit(body.gain, t, 0.07 * k, 0.001, 0.07);
  sine(v, t, 0.1, [f * 1.15, f * 0.7]).connect(body);
  send(v, body, { dry: 1, wet: 0.1, pan });
  tap(v, t + between(rnd, 0.05, 0.08), modes(1.4), { level: 3.5 * k, burst: 0.002, tone: 2600, wet: 0.1, pan });
  tap(v, t + between(rnd, 0.11, 0.14), modes(1.7), { level: 1.5 * k, burst: 0.0018, tone: 2600, wet: 0.1, pan });
};

/** A bell, struck once, left to ring. Each call is the next note up, so a run of them is a phrase. */
const chime = (v: Voice, step = 0, delay = 0) => {
  const t = v.t + delay;
  const k = dB(MIX.chime);
  ring(v, t, bellHz(step), BELL, { level: 0.07 * k, decay: 3.2, attack: 0.002, wet: 0.5 });
  click(v, t, 0.03 * k, 3200, 1, 0.012);
};

/** Knuckles on a heavy door, twice: the wood's own notes, a dull thump, and a dry tick where skin meets it. */
const knock = (v: Voice) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.knock);
  const gap = between(rnd, 0.2, 0.26);
  [0, gap].forEach((at, i) => {
    const soft = i === 0 ? 1 : 0.82;
    const f = i === 0 ? 1 : 0.97;
    tap(v, t + at, DOOR_MODES.map((m) => ({ ...m, hz: m.hz * f })), { level: 22 * soft * k, burst: 0.002, tone: 2400, wet: 0.3 });
    const thump = c.createGain();
    hit(thump.gain, t + at, 0.06 * soft * k, 0.001, 0.1);
    sine(v, t + at, 0.16, [150 * f, 100 * f]).connect(thump);
    send(v, thump, { dry: 1, wet: 0.25 });
    click(v, t + at, 0.15 * soft * k, 2000, 1.2, 0.006);
  });
};

/* -------------------------------------------------------------------------------------------
 * The holiday gifts' sounds (November 2026): paper doors, sleigh bells, a pen, a rubber stamp, a
 * wishbone. Same rules as the night's: layers, nothing below about 300 Hz that matters, all of it
 * into the one room, and every envelope starting from silence.
 * ----------------------------------------------------------------------------------------- */

/** A paper door coming open along its perforation: the tab giving with a dry "prrt", the flap swishing round, and the soft tap of it against its fold. */
const flap = (v: Voice) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.flap);
  const pan = between(rnd, -0.3, 0.3);
  // The perforation: a few fibres going one after another.
  const tear = noiseSource(v, "white", t, 0.09);
  const tb = filter(c, "bandpass", 3600, 1.4);
  const tg = c.createGain();
  sprinkle(tg.gain, tb.frequency, t, grains(rnd, { length: 0.07, rate: 140, hz: [2800, 5200], len: [0.003, 0.008], level: [0.4, 1], shape: (x) => 1 - x * 0.5 }));
  tear.connect(tb).connect(tg);
  send(v, tg, { dry: 1, wet: 0.05, pan, level: 0.5 * k });
  // The swing: air off a moving card, rising as it goes round.
  const swing = noiseSource(v, "pink", t + 0.04, 0.3);
  const band = filter(c, "bandpass", 900, 1);
  glide(band.frequency, t + 0.04, between(rnd, 800, 1000), between(rnd, 2200, 2800), 0.26);
  const sg = c.createGain();
  swell(sg.gain, t + 0.04, 0.32 * k, 0.15, 0, 0.14);
  swing.connect(band).connect(sg);
  send(v, sg, { dry: 1, wet: 0.12, pan });
  // The flap against its fold.
  tap(v, t + 0.27, CARD_MODES.map((m) => ({ ...m, hz: m.hz * between(rnd, 0.94, 1.06) })), { level: 3.2 * k, burst: 0.0018, tone: 6000, wet: 0.12, pan });
};

/** A door that will not open yet, tugged twice against its tab: two light taps of card and a tick of the latch. */
const rattle = (v: Voice) => {
  const { t, rnd } = v;
  const k = dB(MIX.rattle);
  const pan = between(rnd, -0.25, 0.25);
  [0, between(rnd, 0.07, 0.09)].forEach((at, i) => {
    tap(v, t + at, CARD_MODES.map((m) => ({ ...m, hz: m.hz * 1.15 })), { level: (i ? 2.2 : 3) * k, burst: 0.0015, tone: 6000, wet: 0.08, pan });
    click(v, t + at, 0.05 * k, 4200, 1.2, 0.003, { pan });
  });
};

/**
 * Sleigh bells, shaken, over `ms`: a strap of small bells struck by their pellets many times a second,
 * every strike a little different, with the shimmer of metal round them.
 */
const jingle = (v: Voice, o: Timing = {}) => {
  const { c, rnd } = v;
  const t = v.t + (o.delay ?? 0);
  const k = dB(MIX.jingle);
  const length = clamp((o.ms ?? 700) / 1000, 0.3, 2);
  for (const g of grains(rnd, { length, rate: 26, hz: [0, JINGLE_HZ.length - 0.001], len: [0.08, 0.2], level: [0.35, 1], shape: (x) => Math.sin(Math.PI * clamp(x, 0, 1)) ** 0.6 })) {
    const hz = JINGLE_HZ[Math.floor(g.hz)] * between(rnd, 0.99, 1.01);
    ring(v, t + g.at, hz, JINGLE, { level: 0.05 * k * g.level, decay: g.len, attack: 0.001, wet: 0.35, pan: between(rnd, -0.5, 0.5) });
  }
  const shimmer = noiseSource(v, "white", t, length + 0.1);
  const sg = c.createGain();
  wobble(sg.gain, t, length, 24, 0.3, 1, arch, rnd);
  shimmer.connect(filter(c, "bandpass", 7000, 1.2)).connect(sg);
  send(v, sg, { dry: 1, wet: 0.3, level: 0.025 * k });
};

/** A pen ticking a box, over `ms`: a short stroke down, a longer one up, paper under the nib. */
const scribble = (v: Voice, ms = 320) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.scribble);
  const length = clamp(ms / 1000, 0.15, 0.8);
  const nib = noiseSource(v, "white", t, length);
  const band = filter(c, "bandpass", 3200, 1.6);
  const ng = c.createGain();
  // Two strokes: the first a third of the way, the second the rest, with a lift between.
  const split = length * 0.32;
  const strokes = [
    ...grains(rnd, { length: split * 0.9, rate: 70, hz: [2600, 3600], len: [0.006, 0.014], level: [0.5, 1] }),
    ...grains(rnd, { length: length - split, rate: 70, hz: [3000, 4400], len: [0.006, 0.014], level: [0.5, 1] }).map((g) => ({ ...g, at: g.at + split })),
  ];
  sprinkle(ng.gain, band.frequency, t, strokes);
  nib.connect(band).connect(ng);
  send(v, ng, { dry: 1, wet: 0.08, level: 0.6 * k });
  const paper = noiseSource(v, "pink", t, length);
  const pg = c.createGain();
  wobble(pg.gain, t, length, 30, 0.4, 1, arch, rnd);
  paper.connect(filter(c, "bandpass", 1700, 0.9)).connect(pg);
  send(v, pg, { dry: 1, wet: 0.08, level: 0.12 * k });
};

/** A rubber stamp brought down hard on paper on a desk: the desk's knock, the slap of the paper, the rubber's give. */
const stamp = (v: Voice) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.stamp);
  tap(v, t, DESK_MODES.map((m) => ({ ...m, hz: m.hz * between(rnd, 0.97, 1.03) })), { level: 14 * k, burst: 0.002, tone: 3200, wet: 0.22 });
  const slap = noiseSource(v, "white", t, 0.1);
  const sg = c.createGain();
  hit(sg.gain, t, 0.5 * k, 0.0008, 0.05);
  slap.connect(filter(c, "bandpass", 1500, 0.8)).connect(sg);
  send(v, sg, { dry: 1, wet: 0.15 });
  const squish = noiseSource(v, "pink", t + 0.006, 0.08);
  const qg = c.createGain();
  hit(qg.gain, t + 0.006, 0.35 * k, 0.004, 0.05);
  squish.connect(filter(c, "bandpass", 700, 1.2)).connect(qg);
  send(v, qg, { dry: 1, wet: 0.1 });
  const body = c.createGain();
  hit(body.gain, t, 0.12 * k, 0.001, 0.12);
  sine(v, t, 0.16, [190, 120]).connect(body);
  send(v, body, { dry: 1, wet: 0.2 });
};

/** Paper unrolling off a scroll, over `ms`: a soft rush of it, crinkling now and then. */
const rustle = (v: Voice, o: Timing = {}) => {
  const { c, rnd } = v;
  const t = v.t + (o.delay ?? 0);
  const k = dB(MIX.rustle);
  const length = clamp((o.ms ?? 900) / 1000, 0.3, 3);
  const rush = noiseSource(v, "pink", t, length);
  const rg = c.createGain();
  wobble(rg.gain, t, length, 18, 0.4, 1, arch, rnd);
  rush.connect(filter(c, "bandpass", 2100, 0.8)).connect(rg);
  send(v, rg, { dry: 1, wet: 0.15, level: 0.4 * k });
  const crinkle = noiseSource(v, "white", t, length);
  const cb = filter(c, "bandpass", 4500, 1.5);
  const cg = c.createGain();
  sprinkle(cg.gain, cb.frequency, t, grains(rnd, { length, rate: 24, hz: [3500, 6500], len: [0.004, 0.012], level: [0.3, 1] }));
  crinkle.connect(cb).connect(cg);
  send(v, cg, { dry: 1, wet: 0.12, level: 0.5 * k });
};

/** A wishbone giving way: one sharp crack, and the splinter of the second half a moment after. */
const snap = (v: Voice) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.snap);
  const crack = noiseSource(v, "white", t, 0.05);
  const cg = c.createGain();
  hit(cg.gain, t, 0.9 * k, 0.0003, 0.012);
  crack.connect(filter(c, "highpass", 1400)).connect(cg);
  send(v, cg, { dry: 1, wet: 0.1 });
  tap(v, t, BONE_MODES.map((m) => ({ ...m, hz: m.hz * between(rnd, 0.95, 1.05) })), { level: 6 * k, burst: 0.001, tone: 9000, wet: 0.1 });
  const splinter = t + between(rnd, 0.03, 0.05);
  tap(v, splinter, BONE_MODES.map((m) => ({ ...m, hz: m.hz * 1.25 })), { level: 2.4 * k, burst: 0.001, tone: 9000, wet: 0.08, pan: between(rnd, -0.3, 0.3) });
  click(v, splinter, 0.2 * k, 3800, 1, 0.004);
};

/** A wishbone under strain, over `ms`: ticks of it starting to give, more of them the harder it is pulled (`strain`, 0 to 1). */
const crackle = (v: Voice, o: Timing & { strain?: number } = {}) => {
  const { rnd } = v;
  const t = v.t + (o.delay ?? 0);
  const k = dB(MIX.crackle);
  const length = clamp((o.ms ?? 400) / 1000, 0.1, 1.2);
  const strain = clamp(o.strain ?? 0.5, 0, 1);
  for (const g of grains(rnd, { length, rate: 6 + 22 * strain, hz: [1.1, 1.5], len: [0.001, 0.002], level: [0.3, 1] })) {
    tap(v, t + g.at, BONE_MODES.slice(0, 3).map((m) => ({ ...m, hz: m.hz * g.hz })), { level: 1.6 * k * g.level * (0.5 + strain / 2), burst: g.len, tone: 8000, wet: 0.06 });
  }
};

/**
 * Wrapping paper torn off a present, over `ms`: fibres parting one after another, faster as the tear runs,
 * the pitch of them climbing as the strip gets narrower, and the flap of the loose piece at the end.
 */
const tear = (v: Voice, ms = 320) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.tear);
  const length = clamp(ms / 1000, 0.15, 0.7);
  const fibres = noiseSource(v, "white", t, length);
  const band = filter(c, "bandpass", 2400, 1.3);
  const fg = c.createGain();
  sprinkle(fg.gain, band.frequency, t, grains(rnd, { length, rate: 90, hz: [1800, 4200], len: [0.004, 0.012], level: [0.4, 1], shape: (x) => Math.min(1, x * 5) * (1 - x * 0.4) }));
  fibres.connect(band).connect(fg);
  send(v, fg, { dry: 1, wet: 0.1, level: 0.7 * k });
  const body = noiseSource(v, "pink", t, length);
  const bb = filter(c, "bandpass", 1100, 0.9);
  glide(bb.frequency, t, 900, 2200, length);
  const bg = c.createGain();
  swell(bg.gain, t, 0.22 * k, length * 0.7, 0, length * 0.3);
  body.connect(bb).connect(bg);
  send(v, bg, { dry: 1, wet: 0.12 });
  tap(v, t + length, CARD_MODES.map((m) => ({ ...m, hz: m.hz * 0.8 })), { level: 1.2 * k, burst: 0.003, tone: 5000, wet: 0.15, pan: between(rnd, -0.4, 0.4) });
};

/* -------------------------------------------------------------------------------------------
 * The Advent Calendar's sounds (November 2026). Twenty-four doors are opened one after another, so
 * each takes a `level` and the gift plays them at about a third: a sound that repeats starts quiet.
 * ----------------------------------------------------------------------------------------- */

/**
 * A small wooden door on the advent house: the catch letting go with a dry click, the hinge giving one short
 * creak as the leaf comes round, and the leaf tapping to a stop. Timed by `HATCH`, which the door is drawn by.
 */
const hatch = (v: Voice, level = 1) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.hatch) * level;
  const pan = between(rnd, -0.3, 0.3);
  const tune = between(rnd, 0.92, 1.08);
  // The catch: thin wood struck, and the tick of the brass knob.
  tap(v, t, HATCH_MODES.map((m) => ({ ...m, hz: m.hz * tune })), { level: 7 * k, burst: 0.002, tone: 5200, wet: 0.14, pan });
  click(v, t, 0.1 * k, 3600, 1.2, 0.004, { pan });
  // The hinge: the creak of a big door, two and a half times up and a quarter as long.
  const from = t + RENDER_LAG_S + HATCH.creakAt;
  const length = HATCH.creak * between(rnd, 0.85, 1);
  const voice = c.createOscillator();
  voice.type = "sawtooth";
  voice.frequency.setValueCurveAtTime(Float32Array.from(creakPitch(rnd, 12).map((hz) => hz * 2.7)), from, length);
  voice.start(from);
  voice.stop(from + length + 0.03);
  const mix = c.createGain();
  for (const [hz, q, gain] of [[1150, 8, 3], [2100, 8, 2.2], [3300, 6, 1]] as const) {
    const g = c.createGain();
    g.gain.value = gain;
    voice.connect(filter(c, "bandpass", hz, q)).connect(g).connect(mix);
  }
  const slip = c.createGain();
  slip.gain.setValueAtTime(0.2, from);
  for (const sl of creakSlips(rnd, length)) {
    slip.gain.linearRampToValueAtTime(sl.amp, from + sl.at + 0.004);
    slip.gain.exponentialRampToValueAtTime(0.2, from + sl.at + sl.len);
  }
  const shaped = c.createGain();
  swell(shaped.gain, from, 1, 0.04, length * 0.4, length * 0.4);
  mix.connect(slip).connect(shaped);
  send(v, shaped, { dry: 1, wet: 0.18, pan, level: 0.14 * k });
  // The leaf, open, against its own hinge.
  tap(v, t + RENDER_LAG_S + HATCH.swing, HATCH_MODES.slice(1).map((m) => ({ ...m, hz: m.hz * tune * 1.2 })), { level: 2 * k, burst: 0.0015, tone: 4200, wet: 0.12, pan });
};

/** A small envelope lifted out of a wooden niche: stiff paper sliding on wood, and the tick of its corner coming free. */
const envelope = (v: Voice, level = 1) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.envelope) * level;
  const pan = between(rnd, -0.25, 0.25);
  const length = between(rnd, 0.2, 0.26);
  const slide = noiseSource(v, "pink", t, length);
  const band = filter(c, "bandpass", 1800, 1);
  glide(band.frequency, t, between(rnd, 1500, 1900), between(rnd, 3000, 3600), length);
  const sg = c.createGain();
  swell(sg.gain, t, 0.3 * k, length * 0.5, 0, length * 0.5);
  slide.connect(band).connect(sg);
  send(v, sg, { dry: 1, wet: 0.1, pan });
  const fibres = noiseSource(v, "white", t, length);
  const fb = filter(c, "bandpass", 4200, 1.4);
  const fg = c.createGain();
  sprinkle(fg.gain, fb.frequency, t, grains(rnd, { length, rate: 60, hz: [3400, 5600], len: [0.004, 0.01], level: [0.3, 1] }));
  fibres.connect(fb).connect(fg);
  send(v, fg, { dry: 1, wet: 0.08, pan, level: 0.4 * k });
  tap(v, t + length, CARD_MODES.map((m) => ({ ...m, hz: m.hz * between(rnd, 1.05, 1.2) })), { level: 1.6 * k, burst: 0.0015, tone: 6000, wet: 0.1, pan });
};

/** A small brass bell touched once: a sweet found behind a door. Each `step` is the next note up, an octave over the chime's. */
const ting = (v: Voice, step = 0, level = 1) => {
  const { t, rnd } = v;
  const k = dB(MIX.ting) * level;
  const hz = bellHz(step) * 2 * between(rnd, 0.998, 1.002);
  const pan = between(rnd, -0.3, 0.3);
  ring(v, t, hz, BELL, { level: 0.06 * k, decay: 1.3, attack: 0.002, wet: 0.45, pan });
  // A twin a hair sharp, so it shimmers as a struck bell does.
  ring(v, t, hz * 1.004, [BELL[0]], { level: 0.03 * k, decay: 1.1, attack: 0.002, wet: 0.4, pan });
  click(v, t, 0.015 * k, 4200, 1, 0.006, { wet: 0.2, pan });
};

/** Something small and wooden closing on its place: a clothes peg on a line, a jigsaw piece in its gap. Two touches, the second the firmer. */
const peg = (v: Voice, level = 1) => {
  const { t, rnd } = v;
  const k = dB(MIX.peg) * level;
  const pan = between(rnd, -0.2, 0.2);
  const tune = between(rnd, 0.94, 1.08);
  const modes = [
    { hz: 820 * tune, q: 9, gain: 1 },
    { hz: 1640 * tune, q: 12, gain: 0.7 },
    { hz: 2750 * tune, q: 10, gain: 0.4 },
  ];
  tap(v, t, modes.map((m) => ({ ...m, hz: m.hz * 1.12 })), { level: 0.7 * k, burst: 0.0015, tone: 5200, wet: 0.1, pan });
  tap(v, t + between(rnd, 0.034, 0.046), modes, { level: 1.7 * k, burst: 0.002, tone: 4600, wet: 0.14, pan });
};

/** A shallow tray of water tilted from one hand to the other, over `ms`: it runs to the far side and laps there. */
const slosh = (v: Voice, o: Timing & { level?: number } = {}) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.slosh) * (o.level ?? 1);
  const length = (o.ms ?? 620) / 1000;
  const side = rnd() < 0.5 ? -1 : 1;
  const run = noiseSource(v, "pink", t, length);
  const band = filter(c, "bandpass", 620, 0.9);
  band.frequency.setValueAtTime(520, t);
  band.frequency.exponentialRampToValueAtTime(between(rnd, 1050, 1300), t + length * 0.6);
  band.frequency.exponentialRampToValueAtTime(600, t + length);
  const g = c.createGain();
  swell(g.gain, t, 0.5 * k, length * 0.58, 0, length * 0.42);
  run.connect(band).connect(g);
  send(v, sweepPan(v, g, t, length, -0.3 * side, 0.3 * side), { dry: 1, wet: 0.18 });
  // where it laps: a few small round drops
  const n = 3 + Math.floor(rnd() * 2);
  for (let i = 0; i < n; i++) {
    bubble(v, t + length * (0.5 + 0.42 * (i / n)) + rnd() * 0.03, { hz: between(rnd, 620, 1150), rise: between(rnd, 1.25, 1.6), ring: between(rnd, 0.035, 0.06), level: between(rnd, 0.35, 0.8) }, { level: 0.09 * k, wet: 0.25, pan: 0.3 * side });
  }
};

/** Snow pressed under something round and heavy, over `ms`: a dense, dry creaking with no pitch of its own. */
const crunch = (v: Voice, o: Timing & { level?: number } = {}) => {
  const { c, t, rnd } = v;
  const k = dB(MIX.crunch) * (o.level ?? 1);
  const length = (o.ms ?? 300) / 1000;
  const pan = between(rnd, -0.2, 0.2);
  const dry = noiseSource(v, "pink", t, length);
  const fb = filter(c, "bandpass", 1500, 1.1);
  const fg = c.createGain();
  sprinkle(fg.gain, fb.frequency, t, grains(rnd, { length, rate: 95, hz: [900, 2300], len: [0.006, 0.02], level: [0.25, 1] }));
  dry.connect(fb).connect(fg);
  send(v, fg, { dry: 1, wet: 0.06, pan, level: k });
  const press = noiseSource(v, "pink", t, length);
  const low = filter(c, "bandpass", 560, 0.8);
  const pg = c.createGain();
  swell(pg.gain, t, 0.22 * k, length * 0.4, 0, length * 0.6);
  press.connect(low).connect(pg);
  send(v, pg, { dry: 1, wet: 0.05, pan });
};

/** Every effect as a function of a voice, for anything that wants to render them without a speaker. */
export const EFFECTS = { thunder, creak, scrape, tink, whoosh, flutter, bubbles, splash, boil, cork, sparkle, glow, ignite, carve, thunk, chime, knock, flap, rattle, jingle, scribble, stamp, rustle, snap, crackle, tear, hatch, envelope, ting, peg, slosh, crunch };

const play =
  <A extends unknown[]>(effect: (v: Voice, ...args: A) => void) =>
  (muted: boolean, ...args: A) =>
    guard(muted, (c, t) => effect({ c, t: t + 0.005, bus: busFor(c), rnd: Math.random }, ...args));

/** Thunder: a crack, then a long roll. `near` is 0 (far off) to 1 (overhead). */
export const playThunder = play(thunder);
/** A hinge that has not been oiled. */
export const playCreak = play(creak);
/** Wood sliding on wood: the planchette moving, for `ms` milliseconds. */
export const playScrape = play(scrape);
/** A fingertip on glass: a letter lighting up. `step` picks the note along the word; `level` (1 by default) turns it down where many come close together. */
export const playTink = play(tink);
/** Air moving through a room, over `ms`, loudest `peak` of the way through. */
export const playWhoosh = play(whoosh);
/** Wing-beats: bats in the air, over `ms`. */
export const playFlutter = play(flutter);
/** Bubbles breaking the surface of something thick. */
export const playBubble = play(bubbles);
/** Something dropped into liquid. */
export const playSplash = play(splash);
/** A brew coming to the boil, over `ms`. */
export const playBoil = play(boil);
/** A cork leaving a bottle. */
export const playCork = play(cork);
/** Magic dust, over `ms`. */
export const playSparkle = play(sparkle);
/** Something precious coming into the light, over `ms`. */
export const playGlow = play(glow);
/** A wick catching. */
export const playIgnite = play(ignite);
/** A blade scoring a rind, for `ms` milliseconds. */
export const playCarve = play(carve);
/** A cut-out piece landing on the table. */
export const playThunk = play(thunk);
/** A bell, struck once, left to ring. `step` picks the note, `delay` is seconds from now. */
export const playChime = play(chime);
/** Knuckles on a door, twice. */
export const playKnock = play(knock);
/** A paper door coming open. */
export const playFlap = play(flap);
/** A paper door that will not open yet, tugged. */
export const playRattle = play(rattle);
/** Sleigh bells, shaken over `ms`. */
export const playJingle = play(jingle);
/** A pen ticking a box, over `ms`. */
export const playScribble = play(scribble);
/** A rubber stamp on paper on a desk. */
export const playStamp = play(stamp);
/** Paper unrolling, over `ms`. */
export const playRustle = play(rustle);
/** A wishbone snapping. */
export const playSnap = play(snap);
/** A wishbone under strain, over `ms`; `strain` is 0 to 1. */
export const playCrackle = play(crackle);
/** Wrapping paper torn off a present, over `ms`. */
export const playTear = play(tear);
/** A small wooden door coming open: catch, hinge, stop. `level` (1 by default) turns it down where many are opened one after another. */
export const playHatch = play(hatch);
/** A small envelope lifted out of a niche. `level` as above. */
export const playEnvelope = play(envelope);
/** A small bell touched once. `step` picks the note; `level` as above. */
export const playTing = play(ting);
/** A clothes peg closing, or a jigsaw piece going in. `level` (1 by default) as above. */
export const playPeg = play(peg);
/** Water running from one side of a tray to the other, over `ms`. */
export const playSlosh = play(slosh);
/** Snow under something heavy, over `ms`. */
export const playCrunch = play(crunch);

/**
 * Gets the effects ready from inside a first touch, while nothing moves yet. Without it the first effect
 * builds the room it sounds in, which on a slow phone is a stop in the middle of the movement it belongs to.
 */
export function readyEffects(muted: Parameters<typeof guard>[0]): void {
  guard(muted, (c) => build(c));
}
