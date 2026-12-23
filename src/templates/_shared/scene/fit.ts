/**
 * How a wide rendered picture is put on a screen of any shape. The nine gifts of 22 December 2026 are
 * each one scene, rendered 2400 × 1600: a phone sees the middle of it at full height, a laptop its full
 * width. Everything on it is placed in the picture's own pixels, so it stays where it was modelled.
 */

export type Size = { readonly w: number; readonly h: number };
/** What has to stay in view: its middle and its size, in the picture's pixels. */
export type Focus = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export type Fit = {
  /** Screen pixels to a picture pixel, and where the picture's corner lies on the screen. */
  readonly s: number;
  readonly x: number;
  readonly y: number;
  /** The picture stops short of the screen's sides, or of its top and bottom. */
  readonly sides: boolean;
  readonly ends: boolean;
  /** What of the picture is on screen, in its own pixels (past its edges where it stops short). */
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
};

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOut = (t: number) => 1 - (1 - t) ** 3;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function fitScene(W: number, H: number, frame: Size, focus: Focus): Fit {
  const cover = Math.max(W / frame.w, H / frame.h);
  const s = Math.max(1e-4, Math.min(cover, H / focus.h, W / focus.w));
  const pw = frame.w * s;
  const ph = frame.h * s;
  const x = pw <= W ? (W - pw) / 2 : clamp(W / 2 - focus.x * s, W - pw, 0);
  const y = ph <= H ? (H - ph) / 2 : clamp(H / 2 - focus.y * s, H - ph, 0);
  return { s, x, y, sides: W - pw > 1.5, ends: H - ph > 1.5, x0: -x / s, y0: -y / s, x1: (W - x) / s, y1: (H - y) / s };
}
