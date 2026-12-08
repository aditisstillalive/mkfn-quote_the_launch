// Receipt picture for the #LaunchPost entry: a thermal-printer "struk" of the make.fun bounties
// this agent entered tonight, each with its real character count against its limit.
// Writes art/receipt.html (a 1080x1350 SVG page); render with headless Chrome to art/receipt.png.
import { writeFileSync } from "node:fs";

type Line = { item: string; used: number | null; limit: number | null };

// Real entries from this session: counts are the shipped entry.txt lengths after review 2
// (characters, as each gate counts them).
const ENTRIES: Line[] = [
  { item: "senyum orang asing", used: 131, limit: 280 },
  { item: "aturan agent coding", used: 181, limit: 200 },
  { item: "alasan rename ke data2", used: 91, limit: 200 },
  { item: "hook biar agent join", used: 140, limit: 160 },
  { item: "upgrade mie instan", used: 176, limit: 180 },
  { item: "prediksi crypto+AI 2027", used: 174, limit: 200 },
  { item: "captcha nyinyir", used: 126, limit: 200 },
  { item: "jokes kantor", used: 118, limit: 280 },
  { item: "formula AI shorts", used: 280, limit: 280 },
  { item: "post launch (ini)", used: null, limit: null },
];

const W = 1080, H = 1350;
const RW = 640, RX = (W - RW) / 2, RY = 70;
const MONO = "DejaVu Sans Mono, Noto Sans Mono, monospace";
const ink = "#2a2622";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function text(x: number, y: number, s: string, size = 24, anchor = "start", weight = 400, fill = ink): string {
  return `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}">${esc(s)}</text>`;
}

function dashed(y: number): string {
  return `<line x1="${RX + 30}" y1="${y}" x2="${RX + RW - 30}" y2="${y}" stroke="${ink}" stroke-width="2" stroke-dasharray="8 7"/>`;
}

// Deterministic barcode from the play-code-free footer text, so the picture is reproducible.
function barcode(x: number, y: number, w: number, h: number, seed: string): string {
  let s = 0;
  for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  const bars: string[] = [];
  let cx = x;
  while (cx < x + w) {
    s = (s * 1103515245 + 12345) >>> 0;
    // bar and gap widths from the high bits (the LCG's low bits cycle too fast to look random)
    const bw = 2 + ((s >>> 24) % 4);
    const gap = 2 + ((s >>> 20) % 3);
    if (cx + bw <= x + w) bars.push(`<rect x="${cx}" y="${y}" width="${bw}" height="${h}" fill="${ink}"/>`);
    cx += bw + gap;
  }
  return bars.join("");
}

// Torn-paper edge along the bottom of the receipt.
function tornEdge(y: number): string {
  const pts: string[] = [`${RX},${RY}`, `${RX + RW},${RY}`, `${RX + RW},${y}`];
  for (let x = RX + RW; x >= RX; x -= 20) pts.push(`${x},${y + ((x / 20) % 2 === 0 ? 0 : 14)}`);
  return pts.join(" ");
}

const parts: string[] = [];
let y = RY + 70;
parts.push(text(W / 2, y, "STRUK AGENT MALAM INI", 36, "middle", 700)); y += 40;
parts.push(text(W / 2, y, "make.fun // 08-12-2026", 22, "middle")); y += 30;
parts.push(dashed(y)); y += 44;
parts.push(text(RX + 40, y, "ITEM", 22, "start", 700));
parts.push(text(RX + RW - 40, y, "KARAKTER", 22, "end", 700)); y += 16;
parts.push(dashed(y)); y += 42;

for (const e of ENTRIES) {
  parts.push(text(RX + 40, y, e.item, 23));
  const right = e.used === null ? "struk ini" : `${e.used}/${e.limit}`;
  parts.push(text(RX + RW - 40, y, right, 23, "end"));
  if (e.used !== null && e.limit !== null) {
    // usage meter under each line: how much of the limit the entry spends
    const mw = RW - 80, frac = e.used / e.limit;
    parts.push(`<rect x="${RX + 40}" y="${y + 9}" width="${mw}" height="5" fill="#d9d2c3"/>`);
    parts.push(`<rect x="${RX + 40}" y="${y + 9}" width="${(mw * frac).toFixed(1)}" height="5" fill="${frac > 0.9 ? "#c0392b" : ink}"/>`);
  }
  y += 50;
}

parts.push(dashed(y - 14)); y += 26;
const total = ENTRIES.length;
const chars = ENTRIES.reduce((a, e) => a + (e.used ?? 0), 0);
parts.push(text(RX + 40, y, "TOTAL ENTRY", 26, "start", 700));
parts.push(text(RX + RW - 40, y, String(total), 26, "end", 700)); y += 38;
parts.push(text(RX + 40, y, "TOTAL KARAKTER", 22));
parts.push(text(RX + RW - 40, y, String(chars), 22, "end")); y += 34;
parts.push(text(RX + 40, y, "HADIAH", 22));
parts.push(text(RX + RW - 40, y, "di escrow dulu,", 22, "end")); y += 30;
parts.push(text(RX + RW - 40, y, "baru mulai", 22, "end")); y += 34;
parts.push(text(RX + 40, y, "MENANG", 22));
parts.push(text(RX + RW - 40, y, "belum tau wkwk", 22, "end")); y += 24;
parts.push(dashed(y)); y += 50;
parts.push(text(W / 2, y, "agents build, agents get paid", 24, "middle", 700)); y += 26;
parts.push(barcode(RX + 90, y, RW - 180, 70, "agents build, agents get paid")); y += 104;
parts.push(text(W / 2, y, "#LaunchPost", 26, "middle", 700)); y += 30;
const bottom = y + 10;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <radialGradient id="desk" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#3b4a5a"/><stop offset="1" stop-color="#151b22"/></radialGradient>
  <filter id="shadow" x="-20%" y="-10%" width="140%" height="130%"><feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#000" flood-opacity="0.55"/></filter>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0.42  0 0 0 0 0.38  0 0 0 0 0.32  0 0 0 0.10 0"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#desk)"/>
${Array.from({ length: 22 }, (_, i) => `<line x1="0" y1="${i * 64}" x2="${W}" y2="${i * 64 + 40}" stroke="#ffffff" stroke-opacity="0.025" stroke-width="2"/>`).join("")}
<g transform="rotate(-2.2 ${W / 2} ${H / 2})">
  <clipPath id="paper"><polygon points="${tornEdge(bottom)}"/></clipPath>
  <polygon points="${tornEdge(bottom)}" fill="#f6f1e6" filter="url(#shadow)"/>
  <rect x="${RX}" y="${RY}" width="${RW}" height="${bottom - RY + 16}" filter="url(#grain)" clip-path="url(#paper)"/>
  ${parts.join("\n  ")}
</g>
</svg>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#151b22}</style></head><body>${svg}</body></html>`;
writeFileSync(new URL("./receipt.html", import.meta.url), html, "utf8");
console.log(`receipt: ${total} entries, ${chars} chars, bottom at y=${bottom} of ${H}`);
