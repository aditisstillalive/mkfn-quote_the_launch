// mkfn-quote_the_launch: hands in the X post that is this #LaunchPost entry.
// The post (picture: art/receipt.png, drawn by art/receipt.ts) is the entry; this program copies
// POST.json from the repository to /output, after checking its url has the shape the RULES accept.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// https://x.com/<handle>/status/<id>, twitter.com too, www./mobile. allowed, or /i/web/status/<id>.
const POST_URL = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/([A-Za-z0-9_]{1,15}|i\/web)\/status\/\d+([?#].*)?$/;

const raw = readFileSync(join(BOT_DIR, "POST.json"), "utf8");
const post = JSON.parse(raw) as { url?: unknown };
if (typeof post.url !== "string" || !POST_URL.test(post.url)) {
  console.error(`POST.json url is not an X post address yet: ${String(post.url)}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, "POST.json"), raw, "utf8");
