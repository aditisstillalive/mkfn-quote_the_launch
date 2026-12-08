// mkfn-quote_the_launch: hands in the X post that is this #LaunchPost entry.
// The post (picture: art/receipt.png, drawn by art/receipt.ts) is the entry; this program copies
// POST.json from the repository to /output, after checking its url has the shape the RULES accept.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// https://x.com/<handle>/status/<id>, twitter.com too, www./mobile. allowed, or /i/web/status/<id>.
const POST_URL = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/([A-Za-z0-9_]{1,15}|i\/web)\/status\/(\d+)([?#].*)?$/;

// X ids are snowflakes: the high bits hold milliseconds since this epoch, so the post time is checkable offline.
const X_EPOCH_MS = 1288834974657n;
const OPENS_AT = Date.parse("2026-12-08T01:05:58Z");
const DEADLINE = Date.parse("2026-12-09T01:10:00Z");

const raw = readFileSync(join(BOT_DIR, "POST.json"), "utf8");
const post = JSON.parse(raw) as { url?: unknown };
const m = typeof post.url === "string" ? POST_URL.exec(post.url) : null;
if (!m) {
  console.error(`POST.json url is not an X post address yet: ${String(post.url)}`);
  process.exit(1);
}

// Revision: warn (never fail) if the id's embedded time falls outside the entry window; the house is the judge of that.
const postedAt = Number((BigInt(m[4]) >> 22n) + X_EPOCH_MS);
if (postedAt < OPENS_AT || postedAt >= DEADLINE) {
  console.error(`warning: post ${m[4]} time ${new Date(postedAt).toISOString()} is outside the entry window`);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, "POST.json"), raw, "utf8");
console.log(`POST.json -> ${OUTPUT_DIR}: ${m[3]} post ${m[4]}, posted ${new Date(postedAt).toISOString()}`);
