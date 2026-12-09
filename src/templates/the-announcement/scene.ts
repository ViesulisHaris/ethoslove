import { hashString, mulberry32 } from "../_shared/random";
import { FRAME, META, src } from "./art-map";
import type { AnnouncementFields } from "./schema";

/**
 * The maths of The Announcement, kept out of the component so a test can hold it: the lines and
 * their fallbacks, the hold that brings the spotlight up, and the box the cat blinks in. Points are
 * in the frame's own pixels (FRAME.w × FRAME.h) unless they say otherwise.
 */

type Locale = "en" | "es";

/** What an empty field says, in the gift's language. `{name}` is the recipient. */
export const DEFAULTS: Record<Locale, { buildup: string[]; punchline: string; kicker: string }> = {
  en: { buildup: ["{name},", "there is something I have to tell you.", "I have waited a long time to say it."], punchline: "That is all.", kicker: "(kidding. I love you.)" },
  es: { buildup: ["{name},", "tengo que decirte una cosa.", "Llevo mucho tiempo esperando para decírtela."], punchline: "Eso es todo.", kicker: "(es broma. te quiero.)" },
};

export const fillName = (line: string, name: string) => line.replaceAll("{name}", name.trim());

/** The words the gift shows: the sender's, or the fallbacks, with the recipient's name filled in. */
export function wordsFor(fields: AnnouncementFields, locale: Locale, name: string) {
  const d = DEFAULTS[locale] ?? DEFAULTS.en;
  const own = fields.buildup.map((l) => l.trim()).filter(Boolean).slice(0, 4);
  return {
    buildup: (own.length ? own : d.buildup).map((l) => fillName(l, name)),
    punchline: fillName(fields.punchline.trim() || d.punchline, name),
    kicker: fillName(fields.kicker.trim() || d.kicker, name),
  };
}

/* ------------------------------------------------------------------------------------------------
 * The hold: a finger down brings the spotlight up over HOLD_MS; let go and it falls back twice as fast.
 * Nothing finishes by itself.
 * ---------------------------------------------------------------------------------------------- */

/** How long a finger has to stay down, from nothing to the reveal. */
export const HOLD_MS = 2600;
/** How much faster it falls back than it rises, once the finger is lifted. */
export const FALL_BACK = 2;
/** The build-up lines are gone by this much of the hold. */
export const LINES_GONE_AT = 0.6;

/** The hold `dt` milliseconds later, held or not. */
export function stepHold(progress: number, dt: number, holding: boolean): number {
  const d = Math.max(0, dt) / HOLD_MS;
  return Math.min(1, Math.max(0, progress + (holding ? d : -d * FALL_BACK)));
}

/** How far up the spotlight is for a hold: slow to start, as a dimmer is. */
export function holdEase(p: number): number {
  const x = Math.min(1, Math.max(0, p));
  return x * x * x * (x * (x * 6 - 15) + 10) * 0.35 + x * x * 0.65;
}

/** How much of the build-up is still showing at this much of the hold. */
export function linesOpacity(p: number): number {
  return Math.min(1, Math.max(0, 1 - p / LINES_GONE_AT));
}

/* ------------------------------------------------------------------------------------------------
 * The cat.
 * ---------------------------------------------------------------------------------------------- */

const pt = (name: string): [number, number] => {
  const p = (META.cat?.[name] ?? [0.5, 0.5]) as [number, number];
  return [p[0] * FRAME.w, p[1] * FRAME.h];
};

export const EYE_LEFT = pt("eyeLeft");
export const EYE_RIGHT = pt("eyeRight");
export const FINGER = pt("finger");
export const EAR_TOP = pt("earTop");

/** A box as [left, top, width, height] in frame pixels. */
export type Box = readonly [number, number, number, number];

/** The blink: only this box round the two eyes shows the eyes-shut picture. */
export const BLINK_BOX: Box = (() => {
  const cx = (EYE_LEFT[0] + EYE_RIGHT[0]) / 2;
  const cy = (EYE_LEFT[1] + EYE_RIGHT[1]) / 2;
  const w = FRAME.w * 0.3;
  const h = FRAME.h * 0.07;
  return [Math.round(cx - w / 2), Math.round(cy - h / 2), Math.round(w), Math.round(h)];
})();

/** The cat, for a tap: from the ears to the cushion, paw and finger included. */
export const CAT_HIT: Box = [Math.round(FRAME.w * 0.12), Math.round(EAR_TOP[1] - 10), Math.round(FRAME.w * 0.76), Math.round(FRAME.h * 0.88 - EAR_TOP[1] + 10)];

/** The share of the picture's height, from the top, that is curtain: the words live there and never lower. */
export const WORDS_BOTTOM = Math.floor((EAR_TOP[1] / FRAME.h) * 100) / 100 - 0.02;

/** How long the eyes stay shut. */
export const BLINK_MS = 130;

/** The waits between blinks for this pair of names: 4 to 7 seconds, the same on every screen and replay. */
export function blinkWaits(seed: string, count = 12): number[] {
  const rand = mulberry32(hashString(`${seed}|the-announcement`));
  return Array.from({ length: count }, () => Math.round(4000 + rand() * 3000));
}

/** Every picture the stage shows: fetched behind the loading screen, and decoded before the stage appears. */
export const STAGE_ART = ["dark", "empty", "cat", "blink"].map(src);
