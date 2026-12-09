import { FRAME, META, src } from "./art-map";
import type { Quad } from "./homography";

/**
 * Where things are in the photograph, in its own pixels (FRAME.w × FRAME.h), what the plate says
 * after each press and how its words are fitted. Kept out of the component so a test can hold them.
 */

export type FrameName = "closed" | "open" | "down" | "alarm" | "alarm-down" | "off";
/** Every picture the gift shows, fetched behind the loading screen and decoded before the desk appears. */
export const DESK_ART = (["closed", "open", "down", "alarm", "alarm-down", "off"] as const).map(src);

const meta = META.open ?? {};
const px = (p: unknown): [number, number] => {
  const [x, y] = (p ?? [0, 0]) as [number, number];
  return [x * FRAME.w, y * FRAME.h];
};
const quad = (name: string): Quad => {
  const q = (meta[name] ?? [[0, 0], [1, 0], [1, 1], [0, 1]]) as [number, number][];
  return [px(q[0]), px(q[1]), px(q[2]), px(q[3])];
};

/** The engraved plate's writing area and the tape's, corners clockwise from top left, in frame pixels. */
export const LABEL_QUAD = quad("label");
export const TAPE_QUAD = quad("tape");
/** The flat boxes the words are set in before they are laid onto those quads: about the quads' own size, so a pixel of type is a pixel. */
export const LABEL_BOX = { w: 580, h: 96 } as const;
export const TAPE_BOX = { w: 460, h: 52 } as const;

/** The button: the middle of its dome, and the hit area, the ellipse through its four edges grown 15%. */
export const BUTTON = px(meta.button);
export const BUTTON_HIT = (() => {
  const [l] = px(meta.buttonLeft);
  const [r] = px(meta.buttonRight);
  const [, t] = px(meta.buttonTop);
  const [, b] = px(meta.buttonBottom);
  const rx = ((r - l) / 2) * 1.15;
  const ry = ((b - t) / 2) * 1.15;
  const cx = (l + r) / 2;
  const cy = (t + b) / 2;
  return { cx, cy, rx, ry, box: [cx - rx, cy - ry, rx * 2, ry * 2] as const };
})();

/**
 * The clear cover over the button in the `closed` picture: the hazard plate's bounding box, up to the cover's top. The
 * glass box in the picture stands higher than the render's `coverTop` (its lid is at about y 455), so the box reaches up to it.
 */
export const COVER_HIT = (() => {
  const plate = quad("plate");
  const xs = plate.map((p) => p[0]);
  const ys = plate.map((p) => p[1]);
  const top = Math.min(px(meta.coverTop)[1], 455);
  const left = Math.min(...xs);
  return [left, top, Math.max(...xs) - left, Math.max(...ys) - top] as const;
})();

/* ------------------------------------------------------------------------------------ the plate */

/** How wide each capital is, in ems of a bold plain sans, with the plate's letter-spacing (0.08em) on top. */
const SPACING = 0.08;
function charWidth(ch: string): number {
  if (ch === " ") return 0.3;
  if (/[.,:;!'’|]/.test(ch)) return 0.3;
  if (/[IJ1()¡]/.test(ch)) return 0.36;
  if (/[MW]/.test(ch)) return 0.92;
  if (/[?¿\-]/.test(ch)) return 0.56;
  if (/[0-9]/.test(ch)) return 0.62;
  return 0.7;
}
/** How wide `text` runs at 1px, in pixels. */
export function textWidth(text: string): number {
  let w = 0;
  for (const ch of text) w += charWidth(ch) + SPACING;
  return w;
}
const LINE_HEIGHT = 1.1;
const fitWidth = (line: string) => (LABEL_BOX.w * 0.92) / Math.max(0.5, textWidth(line));
const oneLine = (text: string) => Math.min(fitWidth(text), (LABEL_BOX.h * 0.78) / LINE_HEIGHT);
/** The size DO NOT PRESS is cut at. */
export const LABEL_START = oneLine("DO NOT PRESS");

/** Two lines split at the space nearest the middle, so neither is much longer than the other. */
export function balance(text: string): [string, string] | null {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 2) return null;
  let best: [string, string] | null = null;
  let worst = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ");
    const b = words.slice(i).join(" ");
    const longer = Math.max(textWidth(a), textWidth(b));
    if (longer < worst) {
      worst = longer;
      best = [a, b];
    }
  }
  return best;
}

/**
 * One line, or two balanced lines when one line would fall under 55% of the starting size, and the size (in the plate
 * box's pixels) that keeps it inside 92% of the plate's width and 78% of its height.
 */
export function fitLabel(text: string): { lines: string[]; size: number } {
  const t = text.trim().replace(/\s+/g, " ");
  const one = oneLine(t);
  const split = one < LABEL_START * 0.55 ? balance(t) : null;
  if (!split) return { lines: [t], size: one };
  const size = Math.min(fitWidth(split[0]), fitWidth(split[1]), (LABEL_BOX.h * 0.78) / (2 * LINE_HEIGHT));
  return { lines: split, size };
}
export const LABEL_LINE_HEIGHT = LINE_HEIGHT;

/** The tape's note in the hand font: a hand's letters run about half an em wide. One line, as big as fits. */
export function tapeSize(text: string): number {
  const ems = Math.max(4, [...text].length * 0.5);
  return Math.min((TAPE_BOX.w * 0.94) / ems, TAPE_BOX.h * 0.8);
}

/* ---------------------------------------------------------------------------------- the presses */

/** What the gift is showing after `count` presses of a button with `n` warnings: which words, which picture. */
export type AfterPress = {
  phase: "armed" | "pressing" | "dark";
  /** Which warning the plate says: -1 for DO NOT PRESS (or nothing, in the dark). */
  label: number;
  /** Every lamp red and the alarm beeping. */
  alarm: boolean;
  /** The picture while this press is held down, and once it is let go. */
  down: FrameName;
  up: FrameName;
};

/**
 * After `count` presses with `n` warnings. Press k (1…n) makes the plate say warning k; from the press that shows the
 * last-but-one warning onward the lamps are red; the press after the last warning puts the lights out.
 */
export function after(count: number, n: number): AfterPress {
  const warnings = Math.max(1, Math.floor(n));
  const k = Math.max(0, Math.floor(count));
  if (k === 0) return { phase: "armed", label: -1, alarm: false, down: "open", up: "open" };
  if (k > warnings) return { phase: "dark", label: -1, alarm: false, down: "off", up: "off" };
  const alarm = k >= Math.max(1, warnings - 1);
  return { phase: "pressing", label: k - 1, alarm, down: alarm ? "alarm-down" : "down", up: alarm ? "alarm" : "open" };
}

/* --------------------------------------------------------------------------------- the defaults */

export type Locale = "en" | "es";
export const DEFAULTS: Record<Locale, { start: string; warnings: string[]; tape: string; final: string }> = {
  en: { start: "DO NOT PRESS", warnings: ["I SAID DO NOT PRESS", "{NAME}.", "WHAT DID I JUST SAY", "LAST WARNING"], tape: "(I mean it, {name})", final: "Fine. I love you. That was the whole thing." },
  es: { start: "NO PULSAR", warnings: ["HE DICHO QUE NO PULSES", "{NAME}.", "¿QUÉ ACABO DE DECIR?", "ÚLTIMO AVISO"], tape: "(va en serio, {name})", final: "Vale. Te quiero. Era solo eso." },
};

const fill = (text: string, name: string, locale: Locale) => text.replace(/\{NAME\}/g, name.toLocaleUpperCase(locale)).replace(/\{name\}/gi, name);

/** The words the gift shows, from the sender's fields or, where they left one empty, the defaults in the gift's language. */
export function wordsFor(fields: { warnings: string[]; tape: string; final: string }, locale: Locale, recipientName: string) {
  const d = DEFAULTS[locale] ?? DEFAULTS.en;
  const name = recipientName.trim();
  const own = fields.warnings.map((w) => w.trim()).filter(Boolean);
  // A gift with no name yet: the warning that is only the name goes, and so does ", {name}" on the tape.
  const fallback = name ? d.warnings : d.warnings.filter((w) => w !== "{NAME}.");
  const warnings = (own.length ? own : fallback).slice(0, 5).map((w) => fill(w, name, locale).toLocaleUpperCase(locale));
  return {
    start: d.start,
    warnings,
    tape: fill(fields.tape.trim() || (name ? d.tape : d.tape.replace(", {name}", "")), name, locale),
    final: fill(fields.final.trim() || d.final, name, locale),
  };
}
