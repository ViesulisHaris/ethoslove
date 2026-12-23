import { mulberry32 } from "../_shared/random";
import type { Turn } from "../_shared/scene/sphere";

/**
 * The snowball as it is painted while it is in play: the same lumps the finished ones were modelled with
 * (scripts/art/ten/garden.py, `snowball`) under the same light, worked out dot by dot. The lumps go round
 * with the ball and the light does not, so a lump that comes into the lamplight lights up and one that
 * turns away goes blue, and its edge is as uneven as a real one's.
 */

/** Dots along one side of each of the six faces the ball's skin is kept on. */
const FACE = 176;
/** The skin: for every dot how it slopes (three ways, as the ball lies untouched) and how high it is, a byte each in one number, so that a phone finds it all in one place. */
export type Skin = Int32Array;
const STEEP = 200;
const HIGH = 1000;
const byte = (v: number) => Math.max(-127, Math.min(127, Math.round(v))) & 255;

/** Smooth noise in space, about -1 to 1, the way Blender's own goes. */
function noise(seed: number) {
  const rnd = mulberry32(seed);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  const at = new Uint8Array(512).map((_, i) => p[i & 255]);
  const slope = new Float32Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const z = rnd() * 2 - 1;
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(1 - z * z);
    slope.set([Math.cos(a) * r, Math.sin(a) * r, z], i * 3);
  }
  const g = (h: number, x: number, y: number, z: number) => slope[h * 3] * x + slope[h * 3 + 1] * y + slope[h * 3 + 2] * z;
  const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  return (x: number, y: number, z: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const zi = Math.floor(z);
    const fx = x - xi;
    const fy = y - yi;
    const fz = z - zi;
    const u = ease(fx);
    const v = ease(fy);
    const w = ease(fz);
    const X = xi & 255;
    const Y = yi & 255;
    const Z = zi & 255;
    const a = at[X] + Y;
    const b = at[X + 1] + Y;
    const aa = at[a] + Z;
    const ab = at[a + 1] + Z;
    const ba = at[b] + Z;
    const bb = at[b + 1] + Z;
    const mix = (p0: number, p1: number, t: number) => p0 + (p1 - p0) * t;
    return (
      1.5 *
      mix(
        mix(mix(g(at[aa], fx, fy, fz), g(at[ba], fx - 1, fy, fz), u), mix(g(at[ab], fx, fy - 1, fz), g(at[bb], fx - 1, fy - 1, fz), u), v),
        mix(mix(g(at[aa + 1], fx, fy, fz - 1), g(at[ba + 1], fx - 1, fy, fz - 1), u), mix(g(at[ab + 1], fx, fy - 1, fz - 1), g(at[bb + 1], fx - 1, fy - 1, fz - 1), u), v),
        w,
      )
    );
  };
}

/** The lumps of one ball, kept on the six faces of a box round it. A few hundredths of a second, once. */
export function makeSkin(seed: number): Skin {
  const n = noise(seed);
  const side = FACE + 2;
  const high = new Float32Array(side * side);
  const skin = new Int32Array(6 * FACE * FACE);
  for (let f = 0; f < 6; f++) {
    const axis = f >> 1;
    const s = f & 1 ? -1 : 1;
    const [ua, va] = [(axis + 1) % 3, (axis + 2) % 3];
    const q = [0, 0, 0];
    for (let j = 0; j < side; j++)
      for (let i = 0; i < side; i++) {
        const a = ((i - 0.5) / FACE) * 2 - 1;
        const b = ((j - 0.5) / FACE) * 2 - 1;
        const l = 1 / Math.sqrt(1 + a * a + b * b);
        q[axis] = s * l;
        q[ua] = a * l;
        q[va] = b * l;
        const [x, y, z] = q;
        high[j * side + i] = 0.05 * n(x * 1.7 + 9, y * 1.7, z * 1.7) + 0.024 * n(x * 4.1, y * 4.1 + 5, z * 4.1) + 0.0062 * n(x * 10, y * 10, z * 10 + 3) + 0.0017 * n(x * 23, y * 23, z * 23);
      }
    for (let j = 0; j < FACE; j++)
      for (let i = 0; i < FACE; i++) {
        const c = (j + 1) * side + i + 1;
        const a = ((i + 0.5) / FACE) * 2 - 1;
        const b = ((j + 0.5) / FACE) * 2 - 1;
        // the slope along the face, as a slope on the ball (nothing changes along a line from its middle)
        const l = Math.sqrt(1 + a * a + b * b);
        const da = ((high[c + 1] - high[c - 1]) * FACE * l) / 4;
        const db = ((high[c + side] - high[c - side]) * FACE * l) / 4;
        q[axis] = -s * (a * da + b * db);
        q[ua] = da;
        q[va] = db;
        skin[(f * FACE + j) * FACE + i] = byte(q[0] * STEEP) | (byte(q[1] * STEEP) << 8) | (byte(q[2] * STEEP) << 16) | (byte(high[c] * HIGH) << 24);
      }
  }
  return skin;
}

const HALF = FACE / 2;
/** A hair short of the edge, so the last dot of a face is still on it. */
const IN = HALF * 0.99999;
/** Which dot of the skin lies in a direction. */
export function dotAt(x: number, y: number, z: number): number {
  const ax = x < 0 ? -x : x;
  const ay = y < 0 ? -y : y;
  const az = z < 0 ? -z : z;
  if (ax >= ay && ax >= az) {
    const l = IN / ax;
    return (((x < 0 ? FACE : 0) + ((z * l + HALF) | 0)) * FACE + ((y * l + HALF) | 0)) | 0;
  }
  if (ay >= az) {
    const l = IN / ay;
    return (((y < 0 ? 3 * FACE : 2 * FACE) + ((x * l + HALF) | 0)) * FACE + ((z * l + HALF) | 0)) | 0;
  }
  const l = IN / az;
  return (((z < 0 ? 5 * FACE : 4 * FACE) + ((y * l + HALF) | 0)) * FACE + ((x * l + HALF) | 0)) | 0;
}

/**
 * How bright each way of facing is in this garden, red, green and blue: measured off the first ball as it
 * was rendered. In the order 1, x, y, z, xy, xz, yz, x²-y², x³, y³, x²y, xy², z²x, z²y.
 */
const LIGHT = [
  [152.9, 8.3, -0.5, 18.2, -4.5, -54.3, -10.1, 2.6, -0.9, -0.5, -6.3, 2.1, 7.2, 6.3],
  [143.1, 8.3, 2, 21.8, -4.7, -38.7, -14.1, 1.8, -0.1, -0.7, -3, 4.2, 4.3, 5.7],
  [144.5, 10.2, 5.4, 26.3, -5.7, -14.8, -19, -1.8, 2.5, -1, 2.2, 7.4, 0.3, 4.2],
] as const;
const LIT = 160;
const SPAN = 1.25;
/** The same as a picture, looked up by how far a slope faces right and down. */
export function makeLight(): Float32Array {
  const out = new Float32Array(LIT * LIT * 3);
  for (let j = 0; j < LIT; j++)
    for (let i = 0; i < LIT; i++) {
      let x = ((i + 0.5) / LIT) * 2 * SPAN - SPAN;
      let y = ((j + 0.5) / LIT) * 2 * SPAN - SPAN;
      const l = Math.hypot(x, y);
      // past what could be measured, the light of its last ring
      if (l > 0.95) [x, y] = [(x / l) * 0.95, (y / l) * 0.95];
      const z = Math.sqrt(1 - x * x - y * y);
      const b = [1, x, y, z, x * y, x * z, y * z, x * x - y * y, x * x * x, y * y * y, x * x * y, x * y * y, z * z * x, z * z * y];
      for (let c = 0; c < 3; c++) out[(j * LIT + i) * 3 + c] = LIGHT[c].reduce((s, v, k) => s + v * b[k], 0);
    }
  return out;
}

/** How far past its own radius the ball's picture goes: a lump may stand out that far. */
export const ROOM = 1.1;
/** The dots of a picture `n` across that can be ball, and which way the ball faces there. */
export type Disc = { readonly n: number; readonly dots: Int32Array; readonly dir: Float32Array };
export function makeDisc(n: number): Disc {
  const dots = new Int32Array(n * n);
  const dir = new Float32Array(n * n * 4);
  let c = 0;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = (((i + 0.5) / n) * 2 - 1) * ROOM;
      const y = (((j + 0.5) / n) * 2 - 1) * ROOM;
      const l = Math.hypot(x, y);
      if (l > ROOM) continue;
      dots[c] = j * n + i;
      // past its round edge there may still be a lump: that one is seen from the side
      const s = Math.max(1, l);
      dir[c * 4] = x / s;
      dir[c * 4 + 1] = y / s;
      dir[c * 4 + 2] = l < 1 ? Math.sqrt(1 - l * l) : 0;
      dir[c * 4 + 3] = l;
      c++;
    }
  return { n, dots: dots.slice(0, c), dir: dir.slice(0, c * 4) };
}

/** Paints a small one every way it can come to lie, so that the browser has the quick version of the painting ready before a finger is on the ball. */
export function warmUp(skin: Skin, light: Float32Array) {
  const disc = makeDisc(72);
  const out = new Uint32Array(72 * 72);
  const rnd = mulberry32(7);
  for (let i = 0; i < 24; i++) {
    // any turn at all: made of a direction and an angle
    const [p, z, t] = [rnd() * Math.PI * 2, rnd() * 2 - 1, rnd() * Math.PI * 2];
    const r = Math.sqrt(1 - z * z);
    const [x, y, c, s] = [Math.cos(p) * r, Math.sin(p) * r, Math.cos(t), Math.sin(t)];
    const o = 1 - c;
    paintBall(out, disc, skin, light, [c + x * x * o, x * y * o - z * s, x * z * o + y * s, y * x * o + z * s, c + y * y * o, y * z * o - x * s, z * x * o - y * s, z * y * o + x * s, c + z * z * o], i % 3 ? 1 : rnd(), i % 4 ? rnd() : 0);
  }
}

/** Paints the ball, turned as it is, into a picture's dots (one number each: how solid, blue, green, red). `down`: how much it sits in the snow, 0 for held. `fresh`: 1 for a handful, 0 for a grown one: so little snow lets the light through, and is whiter than the ground to its very edge. */
export function paintBall(out: Uint32Array, disc: Disc, skin: Skin, light: Float32Array, turn: Turn, down: number, fresh = 0) {
  for (let v = 0; v < 9; v++) GIVEN[v] = turn[v];
  GIVEN[9] = down;
  GIVEN[10] = fresh;
  dots(out, disc, skin, light);
}
/**
 * What a picture is painted from, always as fractions. The browser keeps a quick version of the painting
 * for the kinds of numbers it has seen: a whole 1 or 0 among them, as when the ball was just full grown,
 * threw it away, and that one picture took six times as long. On a slow phone it was a stop in the roll.
 */
const GIVEN = new Float64Array(11);
function dots(out: Uint32Array, disc: Disc, skin: Skin, light: Float32Array) {
  const a = GIVEN[0];
  const b = GIVEN[1];
  const c = GIVEN[2];
  const d = GIVEN[3];
  const e = GIVEN[4];
  const f = GIVEN[5];
  const g = GIVEN[6];
  const h = GIVEN[7];
  const i = GIVEN[8];
  const down = GIVEN[9];
  const fresh = GIVEN[10];
  const { n, dots: on, dir } = disc;
  const hard = n / (2 * ROOM);
  const k = LIT / (2 * SPAN);
  for (let q = 0, w = 0; q < on.length; q++, w += 4) {
    const x = dir[w];
    const y = dir[w + 1];
    const z = dir[w + 2];
    const far = dir[w + 3];
    // the turn undone: which piece of the ball is here
    const here = skin[dotAt(a * x + d * y + g * z, b * x + e * y + h * z, c * x + f * y + i * z)];
    const high = (here >> 24) / HIGH;
    let solid = 255;
    if (far > 0.88) {
      // its outline is the lump that stands furthest out that way, and only that one, or it would come off in shreds
      const u = x / far;
      const v = y / far;
      const rim = far >= 1 ? high : (skin[dotAt(a * u + d * v, b * u + e * v, c * u + f * v)] >> 24) / HIGH;
      let edge = (1 + rim - far) * hard + 0.5;
      // and where it stands it is sunk a little into the snow
      if (down > 0) edge = Math.min(edge, (0.985 - 0.24 * x * x + 0.15 * (1 - down) - y) * hard * 0.35 + 0.5);
      if (edge <= 0) {
        out[on[q]] = 0;
        continue;
      }
      if (edge < 1) solid = (edge * 255) | 0;
    }
    const sx = ((here << 24) >> 24) / STEEP;
    const sy = ((here << 16) >> 24) / STEEP;
    const sz = ((here << 8) >> 24) / STEEP;
    // it faces the way the ball does there, less its slope, turned with the ball: what lies across is as long as the slope
    const s = k * (1 - 0.5 * (sx * sx + sy * sy + sz * sz));
    const px = ((x - (a * sx + b * sy + c * sz)) * s + LIT / 2) | 0;
    const py = ((y - (d * sx + e * sy + f * sz)) * s + LIT / 2) | 0;
    const l = (py * LIT + px) * 3;
    // less light in a hollow, and hardly any where it stands on the snow
    let m = 1.025 + high * 1.1;
    if (y > 0.7) m *= 1 - 4.67 * down * (y - 0.7) * (y - 0.7);
    if (fresh > 0) m *= 1 + fresh * (0.13 + 0.15 * far * far * far * far);
    const red = light[l] * m;
    const green = light[l + 1] * m;
    const blue = light[l + 2] * m;
    out[on[q]] = (solid << 24) | ((blue > 255 ? 255 : blue) << 16) | ((green > 255 ? 255 : green) << 8) | (red > 255 ? 255 : red);
  }
}
