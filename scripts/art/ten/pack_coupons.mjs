/**
 * The Fine Print's pictures, from what scripts/art/funny/coupons.py renders (3240 × 1920; a phone takes the middle
 * third):
 *
 *   node scripts/art/ten/pack_coupons.mjs <rawDir>
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const raw = process.argv[2];
const slug = "the-fine-print";
const out = `public/art/${slug}`;
mkdirSync(out, { recursive: true });
const W = 3240, H = 1920, M = 1080;
for (const p of ["pad", "last"]) {
  const whole = sharp(await sharp(`${raw}/${p}.png`).flatten({ background: "#1a0e08" }).toBuffer());
  await whole.clone().resize(2400).webp({ quality: 80 }).toFile(`${out}/${p}.webp`);
  await whole.clone().extract({ left: M, top: 0, width: M, height: H }).webp({ quality: 84 }).toFile(`${out}/${p}-m.webp`);
}
const cut = sharp(`${raw}/coupon.png`).resize(W, H).ensureAlpha();
const { data, info } = await cut.clone().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
let [x0, y0, x1, y1] = [W, H, 0, 0];
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[(y * info.width + x) * info.channels] > 6) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
const box = [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
await sharp(await cut.png().toBuffer()).extract({ left: box[0], top: box[1], width: box[2], height: box[3] }).webp({ quality: 88, alphaQuality: 92 }).toFile(`${out}/slip.webp`);
const m = JSON.parse(readFileSync(`${raw}/pad.json`, "utf8"));
const px = (q) => q.map(([x, y]) => [+(x * W).toFixed(1), +(y * H).toFixed(1)]);
writeFileSync(
  `src/templates/${slug}/art-map.ts`,
  `import type { SceneArt } from "../_shared/scene/stage";

/** Written by scripts/art/ten/pack_coupons.mjs. All lengths are the picture's own pixels. */
export const ART = {
  slug: "${slug}",
  w: ${W},
  h: ${H},
  middle: { x: ${M}, w: ${M} },
  plates: ["pad", "last"],
  cuts: { slip: ${JSON.stringify(box)} },
  at: { slip: ${JSON.stringify(px(m.coupon))}, cover: ${JSON.stringify(px(m.cover))} },
} as const satisfies SceneArt;

/** How far down the coupon (0 its top edge, 1 its foot) the middle of each line is printed, and the most a line may take of its width. */
export const ROWS = ${JSON.stringify(m.couponRows)} as const;
export const COVER_ROWS = ${JSON.stringify(m.coverRows)} as const;
`,
);
console.log("coupon", box.join(","));
