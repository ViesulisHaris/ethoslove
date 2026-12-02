/**
 * Prints a creator's private sales page link (/creators/stats), signed the way the site checks it
 * (lib/lifecycle/links.ts, purpose "creator-stats"). Send it to the creator once: it opens their live
 * sales, and only theirs. It names no buyer, so a forwarded link shows sales, never people.
 *
 *   node scripts/creator-stats-link.mjs MARIA [envFile=.env.local] [origin=https://tryethos.io]
 *
 * The link is signed with the server secret (VIEWER_HASH_SECRET, else the service key), so it must
 * be made with production's: pull it, make the link, delete the file.
 *   vercel env pull .env.vercel --environment=production
 *   node scripts/creator-stats-link.mjs MARIA .env.vercel
 *   rm .env.vercel
 */
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";

const [rawCode, envFile = ".env.local", origin = "https://tryethos.io"] = process.argv.slice(2);
const code = (rawCode ?? "").replace(/[\s-]+/g, "").toLowerCase();
if (!/^[a-z0-9]{3,20}$/.test(code)) {
  console.error("Usage: node scripts/creator-stats-link.mjs CODE [envFile] [origin]  (CODE: 3-20 letters and digits)");
  process.exit(1);
}
const env = Object.fromEntries(
  readFileSync(envFile, "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "")]),
);
const secret = env.VIEWER_HASH_SECRET || env.SUPABASE_SERVICE_ROLE_KEY;
if (!secret) {
  console.error(`No VIEWER_HASH_SECRET or SUPABASE_SERVICE_ROLE_KEY in ${envFile}`);
  process.exit(1);
}
const signature = createHmac("sha256", secret).update(`creator-stats:${code}`).digest("base64url");
console.log(`${origin}/creators/stats?t=${code}.${signature}`);
