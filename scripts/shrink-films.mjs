/**
 * Makes the gifts' preview films smaller: Playwright records VP8 in real time, and VP9 at the same
 * look is about half the bytes. Run it after scripts/capture-thumbnails.mjs and scripts/film-starts.mjs.
 *
 *   node scripts/shrink-films.mjs            every film that is still VP8
 *   node scripts/shrink-films.mjs bouquet    one gift's films
 *
 * A film already in VP9 is skipped, so running it twice costs no quality. Length and size in pixels stay
 * as recorded. A key frame sits where the site starts the film (content/template-film-starts.ts), and
 * the index comes first, so a browser skips the recording's opening without decoding or fetching it all.
 * Needs ffmpeg with libvpx.
 */
import { execFile } from "node:child_process";
import { existsSync, readFileSync, readdirSync, renameSync, rmSync, statSync } from "node:fs";
import { promisify } from "node:util";

const run = promisify(execFile);
const only = process.argv[2];
const starts = Object.fromEntries(
  [...readFileSync("src/content/template-film-starts.ts", "utf8").matchAll(/"?([a-z0-9-]+)"?: (\d+(?:\.\d+)?)/g)].map((m) => [m[1], m[2]]),
);

const films = readdirSync("public/templates")
  .filter((slug) => !only || slug === only)
  .flatMap((slug) => ["preview.webm", "preview-tall.webm"].map((file) => ({ file: `public/templates/${slug}/${file}`, from: starts[slug] ?? "0" })))
  .filter(({ file }) => existsSync(file));

async function shrink({ file, from }) {
  const { stdout } = await run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_name", "-of", "csv=p=0", file]);
  if (stdout.trim() !== "vp8") return;
  const out = file.replace(/\.webm$/, ".small.webm");
  await run("ffmpeg", ["-v", "error", "-y", "-i", file, "-an", "-c:v", "libvpx-vp9", "-crf", "34", "-b:v", "0", "-cpu-used", "4", "-g", "125", "-threads", "1", "-force_key_frames", from, "-cues_to_front", "1", out]);
  const [before, after] = [statSync(file).size, statSync(out).size];
  if (after < before * 0.9) renameSync(out, file);
  else rmSync(out);
  console.log(`${file}: ${Math.round(before / 1024)} KB, now ${Math.round(Math.min(before, after) / 1024)} KB`);
}

const line = films.values();
await Promise.all(Array.from({ length: 3 }, async () => {
  for (const film of line) await shrink(film);
}));
