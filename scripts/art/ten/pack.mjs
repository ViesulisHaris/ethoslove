/**
 * Packs the ten scenes' renders for the site.
 *
 *   node scripts/art/ten/pack.mjs <rawDir> <slug> [plates=a,b] [light=c,d] [skip=x*,y] [mid=1200] [big=<rawDir2>] [lift=x*:560] [bare=x*,y]
 *
 * plates: whole pictures. Each becomes <name>.webp (2400 wide) and <name>-m.webp, only its middle, for phones.
 * light: whole pictures on black, laid over the scene as light (screen): packed the same way.
 * big: the same scene's cut-outs drawn at twice the size, for things that are held up to the reader: they take
 * the place of the ones of that name, and their box is still given in the scene's own pixels.
 * fine: "sign:1.5" writes such a cut-out at so many times the scene's size, and no more, though it was drawn bigger.
 * lift: above that line, the shadow such a cut-out throws is taken off it, so what stands behind it there is not in it.
 * bare: such a cut-out is written a second time, as <name>-up, with none of the shadow it throws: for when it is off the ground.
 * Everything else is a cut-out: trimmed to what is drawn, its box kept, the faintest of its shadow taken
 * down to nothing so that no box shows round it. Writes public/art/<slug>/ and src/templates/<slug>/art-map.ts.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const [raw, slug, ...rest] = process.argv.slice(2);
if (!raw || !slug) throw new Error("usage: pack.mjs <rawDir> <slug> [plates=…] [light=…] [skip=…] [mid=…]");
const opt = Object.fromEntries(rest.map((a) => a.split("=")));
const list = (k) => (opt[k] ? opt[k].split(",") : []);
const plates = list("plates");
const light = list("light");
const skip = ["test-*", "comp*", ...list("skip")];
const matches = (name, pats) => pats.some((p) => (p.endsWith("*") ? name.startsWith(p.slice(0, -1)) : p === name));
const MID = Number(opt.mid ?? 1200);
const fine = (name, k) => Number(list("fine").map((f) => f.split(":")).find(([n]) => n === name)?.[1] ?? k);
/** How wide the phone's middle is: a phone sees 739 of the 2400, a tablet held upright some 1200. */
const MIDW = 1120;
const PAD = 4;
const out = join("public/art", slug);
mkdirSync(out, { recursive: true });

const cuts = {};
const at = {};
let W = 0, H = 0, bytes = 0, phone = 0;
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const files = readdirSync(raw).filter((f) => f.endsWith(".png")).map((f) => f.slice(0, -4)).filter((n) => !matches(n, skip)).sort();
const bigger = new Set(opt.big ? readdirSync(opt.big).filter((f) => f.endsWith(".png")).map((f) => f.slice(0, -4)) : []);
await Promise.all(files.map(async (name) => {
  const k = bigger.has(name) ? 2 : 1;
  const path = join(k > 1 ? opt.big : raw, `${name}.png`);
  Object.assign(at, JSON.parse(readFileSync(join(raw, `${name}.json`), "utf8")));
  if (plates.includes(name) || light.includes(name)) {
    const m = await sharp(path).metadata();
    W = m.width; H = m.height;
    const q = { quality: light.includes(name) ? 72 : 80, effort: 5 };
    const full = await sharp(path).removeAlpha().webp(q).toBuffer();
    const mid = await sharp(path).removeAlpha().extract({ left: MID - MIDW / 2, top: 0, width: MIDW, height: m.height }).webp(q).toBuffer();
    writeFileSync(join(out, `${name}.webp`), full);
    writeFileSync(join(out, `${name}-m.webp`), mid);
    bytes += full.length; phone += mid.length;
    return;
  }
  const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const [who, above] = (opt.lift ?? "").split(":");
  if (who && matches(name, [who]))
    for (let p = 0; p < Number(above) * info.width * 4; p += 4) if (data[p + 3] < 236 && Math.max(data[p], data[p + 1], data[p + 2]) < 58) data[p + 3] = 0;
  const up = matches(name, list("bare")) ? Buffer.from(data) : null;
  await write(name, data, info, k);
  if (up) {
    for (let p = 0; p < up.length; p += 4) if (up[p + 3] < 252 && Math.max(up[p], up[p + 1], up[p + 2]) < 40) up[p + 3] = 0;
    await write(`${name}-up`, up, info, k);
  }
}));

/** Trims one cut-out to what is drawn and writes it; `k` is how much bigger than the scene it was rendered. */
async function write(name, data, info, k) {
  let x0 = info.width, y0 = info.height, x1 = -1, y1 = -1;
  for (let i = 0, p = 3; p < data.length; i++, p += 4) {
    const a = data[p];
    // the toe: what is under 2.5% is nothing, and up to 14% it comes in gently
    const b = a <= 6 ? 0 : a >= 36 ? a : Math.round(a * smooth(6, 36, a));
    data[p] = b;
    if (b > 2) {
      const x = i % info.width, y = (i / info.width) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  if (x1 < 0) throw new Error(`${name} is empty`);
  x0 = Math.max(0, x0 - PAD); y0 = Math.max(0, y0 - PAD); x1 = Math.min(info.width - 1, x1 + PAD); y1 = Math.min(info.height - 1, y1 + PAD);
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  // where the picture's own edge would cut a shadow off, the last of it fades
  const F = 14;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const d = Math.min(x - x0, x1 - x, y - y0, y1 - y);
    const p = (y * info.width + x) * 4 + 3;
    if (d < F && data[p] < 150 && data[p] > 0) data[p] = Math.round((data[p] * d) / F);
  }
  const buf = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).extract({ left: x0, top: y0, width: w, height: h }).png({ compressionLevel: 1 }).toBuffer()
    .then((b) => sharp(b).resize({ width: Math.round((w / k) * fine(name, k)) }).webp({ quality: 84, alphaQuality: 90, effort: 5 }).toBuffer());
  writeFileSync(join(out, `${name}.webp`), buf);
  cuts[name] = [x0 / k, y0 / k, w / k, h / k];
  bytes += buf.length; phone += buf.length;
}
const px = (p) => (Array.isArray(p[0]) ? p.map(px) : [Math.round(p[0] * W * 10) / 10, Math.round(p[1] * H * 10) / 10]);
const places = Object.fromEntries(Object.entries(at).filter(([, v]) => Array.isArray(v)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, px(v)]));
const cutList = Object.fromEntries(Object.entries(cuts).sort(([a], [b]) => (a < b ? -1 : 1)));
mkdirSync(join("src/templates", slug), { recursive: true });
writeFileSync(join("src/templates", slug, "art-map.ts"), [
  'import type { SceneArt } from "../_shared/scene/stage";',
  "",
  "// Generated by scripts/art/ten/pack.mjs. Do not edit: render and pack again.",
  "export const ART = {",
  `  slug: ${JSON.stringify(slug)},`,
  `  w: ${W},`,
  `  h: ${H},`,
  `  plates: ${JSON.stringify([...plates, ...light])},`,
  `  middle: { x: ${MID - MIDW / 2}, w: ${MIDW} },`,
  `  cuts: ${JSON.stringify(cutList)},`,
  `  at: ${JSON.stringify(places)},`,
  "} as const satisfies SceneArt;",
  "",
].join("\n"));
console.log(`${slug}: ${plates.length + light.length} plates, ${Object.keys(cuts).length} cut-outs, ${(bytes / 1048576).toFixed(2)} MB (a phone loads ${(phone / 1048576).toFixed(2)} MB)`);
