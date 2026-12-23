import { mulberry32 } from "../_shared/random";
import type { OrnamentFields } from "./schema";

/** What is printed on the ball: a flat picture, once round it across and from pole to pole down. */
export const PRINT = { w: 2048, h: 1024 } as const;

/** The lacquer, and the darker of it the pattern is drawn in. The render's light is laid over them. */
export const LACQUER: Record<OrnamentFields["look"], { base: string; deep: string; gold: readonly [string, string, string] }> = {
  red: { base: "#c4141f", deep: "#a30d18", gold: ["#fff6da", "#ffdf98", "#f3c367"] },
  gold: { base: "#d9a441", deep: "#c18a2b", gold: ["#fffdf2", "#fff1cf", "#f3dca6"] },
  green: { base: "#11643c", deep: "#0b4d2d", gold: ["#fff6da", "#ffdf98", "#f3c367"] },
  navy: { base: "#1c3b7a", deep: "#142c60", gold: ["#fffdf4", "#ffe6a8", "#f0cd7e"] },
};

/** The most photos that go round the ball. The rest are in the letter with these. */
export const MAX_ROUND = 4;

/** Where the photos sit on the print: how far round, and how big across, both as shares of the way round. The words have the front. */
export function roundels(count: number): { u: number; d: number }[] {
  const n = Math.min(MAX_ROUND, count);
  if (!n) return [];
  const from = 0.675;
  const room = 0.65;
  const d = Math.min(0.19, (room / n) * 0.93);
  return Array.from({ length: n }, (_, i) => ({ u: (from + (room * (i + 0.5)) / n) % 1, d }));
}

/** The words broken over at most three lines, as even as they will go. */
export function breakLine(text: string, most = 3): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2 || text.length <= 9) return words.length ? [words.join(" ")] : [];
  const lines = Math.min(most, words.length, text.length <= 22 ? 2 : 3);
  let best: string[] = [words.join(" ")];
  let score = Infinity;
  const cut = (start: number, left: number, sofar: string[]) => {
    if (left === 1) {
      const all = [...sofar, words.slice(start).join(" ")];
      const widest = Math.max(...all.map((l) => l.length));
      if (widest < score) {
        score = widest;
        best = all;
      }
      return;
    }
    for (let i = start + 1; i <= words.length - left + 1; i++) cut(i, left - 1, [...sofar, words.slice(start, i).join(" ")]);
  };
  cut(0, lines, []);
  return best;
}

type Print = { look: OrnamentFields["look"]; line: string; names: string; year: string; photos: (HTMLImageElement | null)[]; display: string; body: string; seed: number };

export function paintPrint(ctx: CanvasRenderingContext2D, p: Print) {
  const { w: W, h: H } = PRINT;
  const paint = LACQUER[p.look];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = paint.base;
  ctx.fillRect(0, 0, W, H);
  const gold = (y0: number, y1: number) => {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, paint.gold[0]);
    g.addColorStop(0.5, paint.gold[1]);
    g.addColorStop(1, paint.gold[2]);
    return g;
  };
  // two bands, above and below, each a pair of lines with beads between
  for (const y of [H * 0.225, H * 0.775]) {
    ctx.fillStyle = paint.deep;
    ctx.fillRect(0, y - 26, W, 52);
    ctx.fillStyle = paint.gold[1];
    ctx.fillRect(0, y - 30, W, 5);
    ctx.fillRect(0, y + 25, W, 5);
    const n = 44;
    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.translate(((i + 0.5) * W) / n, y);
      star(ctx, i % 2 ? 6 : 14, i % 2 ? 6 : 5, 4);
      ctx.fill();
      ctx.restore();
    }
  }
  // stars toward the poles, further apart round because the ball is narrower there
  const rnd = mulberry32(p.seed);
  ctx.fillStyle = paint.gold[1];
  for (let i = 0; i < 46; i++) {
    const top = i % 2 === 0;
    const v = top ? 0.05 + rnd() * 0.13 : 0.82 + rnd() * 0.13;
    const squeeze = 1 / Math.max(0.25, Math.cos((v - 0.5) * Math.PI));
    ctx.save();
    ctx.translate(rnd() * W, v * H);
    ctx.scale(Math.min(3, squeeze), 1);
    ctx.rotate(rnd());
    star(ctx, 5 + rnd() * 7, 2.4, 4);
    ctx.fill();
    ctx.restore();
  }

  // the front: the words, a rule, the names, the year
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const lines = breakLine(p.line);
  const widest = W * 0.292;
  let size = 150;
  const font = (px: number) => `600 ${px}px ${p.display}`;
  for (; size > 44; size -= 4) {
    ctx.font = font(size);
    if (lines.every((l) => ctx.measureText(l).width <= widest) && lines.length * size * 1.02 <= 330) break;
  }
  const step = size * 1.02;
  const foot = p.names || p.year ? 96 : 0;
  let y = H / 2 - (lines.length * step + foot) / 2 + size * 0.8;
  ctx.fillStyle = gold(H * 0.3, H * 0.7);
  ctx.font = font(size);
  for (const l of lines) {
    ctx.fillText(l, W / 2, y);
    y += step;
  }
  if (foot) {
    const small = [p.names, p.year].filter(Boolean).join("  ·  ");
    let s = 58;
    const face = (px: number) => `600 ${px}px ${p.body}`;
    for (; s > 24; s -= 2) {
      ctx.font = face(s);
      if (ctx.measureText(small).width <= widest * 0.98) break;
    }
    const ry = y - step + size * 0.36 + 8;
    ctx.fillRect(W / 2 - 74, ry, 54, 4);
    ctx.fillRect(W / 2 + 20, ry, 54, 4);
    ctx.save();
    ctx.translate(W / 2, ry + 2);
    star(ctx, 14, 5, 4);
    ctx.fill();
    ctx.restore();
    ctx.font = face(s);
    ctx.fillText(small, W / 2, ry + 26 + s);
  }

  // the photos, each in a gold ring
  const spots = roundels(p.photos.length);
  spots.forEach(({ u, d }, i) => {
    const r = (d * W) / 2;
    // one that lies over the seam is drawn at both ends
    for (const x of [u * W, u * W - W, u * W + W]) {
      if (x + r + 20 < 0 || x - r - 20 > W) continue;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, H / 2, r + 15, 0, Math.PI * 2);
      ctx.fillStyle = gold(H / 2 - r, H / 2 + r);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, H / 2, r + 5, 0, Math.PI * 2);
      ctx.fillStyle = paint.deep;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, H / 2, r, 0, Math.PI * 2);
      ctx.clip();
      const img = p.photos[i];
      if (img?.naturalWidth) {
        const k = Math.max((2 * r) / img.naturalWidth, (2 * r) / img.naturalHeight);
        const iw = img.naturalWidth * k;
        const ih = img.naturalHeight * k;
        ctx.drawImage(img, x - iw / 2, H / 2 - ih / 2, iw, ih);
      } else {
        ctx.fillStyle = paint.gold[1];
        ctx.fillRect(x - r, H / 2 - r, 2 * r, 2 * r);
      }
      ctx.restore();
    }
  });
  // nothing at the back: a wreath of stars there instead of bare lacquer
  if (!spots.length) {
    ctx.fillStyle = paint.gold[1];
    for (let i = 0; i < 90; i++) {
      const u = 0.7 + rnd() * 0.6;
      ctx.save();
      ctx.translate(((u % 1) + 1) % 1 * W, H * (0.29 + rnd() * 0.42));
      ctx.rotate(rnd());
      star(ctx, 5 + rnd() * 16, 3 + rnd() * 2, 4);
      ctx.fill();
      ctx.restore();
    }
  }
}

function star(ctx: CanvasRenderingContext2D, r: number, inner: number, points: number) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (Math.PI * i) / points - Math.PI / 2;
    const q = i % 2 ? inner : r;
    ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q);
  }
  ctx.closePath();
}
