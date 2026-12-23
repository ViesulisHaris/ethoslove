import { clamp } from "./fit";

/**
 * A ball with something printed on it, turned by a finger, on a plain 2D canvas. The print is a flat
 * picture (across it once round the ball, down it from pole to pole); the ball is drawn as a few hundred
 * small tiles of it, each laid where that piece of the ball now is. No WebGL: a sender's photo may be
 * drawn on any canvas, but may be read by WebGL only if its server says so.
 */

/** Which way the ball is turned: rows of a 3 × 3 matrix. Screen x right, y down, z towards the eye. */
export type Turn = readonly [number, number, number, number, number, number, number, number, number];
export const UPRIGHT: Turn = [1, 0, 0, 0, 1, 0, 0, 0, 1];

export function multiply(a: Turn, b: Turn): Turn {
  const out = new Array<number>(9);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) out[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c];
  return out as unknown as Turn;
}

/** Turned about an axis by an angle. */
export function about(x: number, y: number, z: number, angle: number): Turn {
  const l = Math.hypot(x, y, z) || 1;
  const [u, v, w] = [x / l, y / l, z / l];
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const k = 1 - c;
  return [c + u * u * k, u * v * k - w * s, u * w * k + v * s, v * u * k + w * s, c + v * v * k, v * w * k - u * s, w * u * k - v * s, w * v * k + u * s, c + w * w * k];
}

/** Rolled along the ground (or under a finger) by so much of its own radius: the side towards the eye goes with it. */
export function rolled(turn: Turn, dx: number, dy: number, radius: number): Turn {
  const d = Math.hypot(dx, dy);
  if (d < 1e-6) return turn;
  // the front (z towards the eye) moves by (dx, dy): the axis is across that
  return multiply(about(-dy, dx, 0, d / radius), turn);
}

/** The point of the ball at a place on its print: `u` once round from the middle of the front, `v` from the top. */
export function onBall(u: number, v: number): [number, number, number] {
  const lon = (u - 0.5) * 2 * Math.PI;
  const lat = (v - 0.5) * Math.PI;
  return [Math.sin(lon) * Math.cos(lat), Math.sin(lat), Math.cos(lon) * Math.cos(lat)];
}
export const turned = (t: Turn, p: readonly [number, number, number]): [number, number, number] => [t[0] * p[0] + t[1] * p[1] + t[2] * p[2], t[3] * p[0] + t[4] * p[1] + t[5] * p[2], t[6] * p[0] + t[7] * p[1] + t[8] * p[2]];

const NU = 44;
const NV = 22;
const POINTS: [number, number, number][] = [];
for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) POINTS.push(onBall(i / NU, j / NV));

/** Draws the ball's print, its middle at (cx, cy) and `r` across to its edge, in the canvas's own pixels. */
export function drawPrint(ctx: CanvasRenderingContext2D, print: CanvasImageSource & { width: number; height: number }, turn: Turn, cx: number, cy: number, r: number) {
  const tw = print.width / NU;
  const th = print.height / NV;
  const row = NU + 1;
  const pts = POINTS.map((p) => turned(turn, p));
  for (let j = 0; j < NV; j++) {
    for (let i = 0; i < NU; i++) {
      const a = pts[j * row + i];
      const b = pts[j * row + i + 1];
      const c = pts[(j + 1) * row + i];
      const d = pts[(j + 1) * row + i + 1];
      if (a[2] + b[2] + c[2] + d[2] < -0.12) continue; // the far side
      // the tile as a leaning box: its sides are the means of the two that face each other
      const ux = ((b[0] - a[0] + d[0] - c[0]) / 2) * r;
      const uy = ((b[1] - a[1] + d[1] - c[1]) / 2) * r;
      const vx = ((c[0] - a[0] + d[0] - b[0]) / 2) * r;
      const vy = ((c[1] - a[1] + d[1] - b[1]) / 2) * r;
      const mx = ((a[0] + b[0] + c[0] + d[0]) / 4) * r + cx;
      const my = ((a[1] + b[1] + c[1] + d[1]) / 4) * r + cy;
      // a little past its own edges, so no line of nothing shows between two tiles
      const eu = 1 + 1.4 / Math.max(2, Math.hypot(ux, uy));
      const ev = 1 + 1.4 / Math.max(2, Math.hypot(vx, vy));
      const px = (tw * (eu - 1)) / 2;
      const py = (th * (ev - 1)) / 2;
      const sx = clamp(i * tw - px, 0, print.width);
      const sy = clamp(j * th - py, 0, print.height);
      const sw = Math.min(print.width - sx, tw + 2 * px);
      const sh = Math.min(print.height - sy, th + 2 * py);
      ctx.setTransform(ux / tw, uy / tw, vx / th, vy / th, mx, my);
      ctx.drawImage(print, sx, sy, sw, sh, sx - (i + 0.5) * tw, sy - (j + 0.5) * th, sw, sh);
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
