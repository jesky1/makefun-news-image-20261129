// The World in One Day — 29 November 2026
// make.fun news-image-20261129 entry program (Node 22, no deps, no network).
// Draws a one-page newspaper front page (1024x1024) as a PNG and writes it
// to /output/entry.png (or argv[2]). Two runs produce byte-identical output.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;

// ---------------------------------------------------------------------------
// 5x7 bitmap font (own design, drawn from scratch for this entry).
// Each glyph: 7 rows of 5 cells, '#' = ink, '.' = paper.
// ---------------------------------------------------------------------------
const FONT: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#.###", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  a: [".....", ".....", ".####", "....#", ".####", "#...#", ".####"],
  b: ["#....", "#....", "####.", "#...#", "#...#", "#...#", "####."],
  c: [".....", ".....", ".####", "#....", "#....", "#....", ".####"],
  d: ["....#", "....#", ".####", "#...#", "#...#", "#...#", ".####"],
  e: [".....", ".....", ".###.", "#...#", "#####", "#....", ".###."],
  f: ["..##.", ".#..#", ".#...", "####.", ".#...", ".#...", ".#..."],
  g: [".....", ".....", ".####", "#...#", "#...#", ".####", "....#"],
  h: ["#....", "#....", "####.", "#...#", "#...#", "#...#", "#...#"],
  i: ["..#..", ".....", ".##..", "..#..", "..#..", "..#..", ".###."],
  j: ["...#.", ".....", "..##.", "...#.", "...#.", "...#.", "...#.", "##..."],
  k: ["#....", "#....", "#.#..", "#.#..", "##...", "#.#..", "#..#."],
  l: [".##..", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
  m: [".....", ".....", "##.#.", "#.#.#", "#.#.#", "#.#.#", "#.#.#"],
  n: [".....", ".....", "####.", "#...#", "#...#", "#...#", "#...#"],
  o: [".....", ".....", ".###.", "#...#", "#...#", "#...#", ".###."],
  p: [".....", ".....", "####.", "#...#", "#...#", "####.", "#...."],
  q: [".....", ".....", ".####", "#...#", "#...#", ".####", "....#"],
  r: [".....", ".....", "#.##.", "##..#", "#....", "#....", "#...."],
  s: [".....", ".....", ".####", "#....", ".###.", "....#", "####."],
  t: [".#...", ".#...", "####.", ".#...", ".#...", ".#...", "..##."],
  u: [".....", ".....", "#...#", "#...#", "#...#", "#..##", ".##.#"],
  v: [".....", ".....", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  w: [".....", ".....", "#...#", "#.#.#", "#.#.#", "#.#.#", ".#.#."],
  x: [".....", ".....", "#...#", ".#.#.", "..#..", ".#.#.", "#...#"],
  y: [".....", ".....", "#...#", "#...#", ".####", "....#", ".###."],
  z: [".....", ".....", "#####", "...#.", "..#..", ".#...", "#####"],
  "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", "..#..", "..#..", "..#.."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".....", "..#.."],
  ",": [".....", ".....", ".....", ".....", ".....", "..#..", ".#..."],
  ":": [".....", "..#..", ".....", ".....", ".....", "..#..", "....."],
  ";": [".....", "..#..", ".....", ".....", ".....", "..#..", ".#..."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  "-": [".....", ".....", ".....", ".###.", ".....", ".....", "....."],
  "—": [".....", ".....", ".....", "#####", ".....", ".....", "....."],
  "(": ["...#.", "..#..", ".#...", ".#...", ".#...", "..#..", "...#."],
  ")": [".#...", "..#..", "...#.", "...#.", "...#.", "..#..", ".#..."],
  "%": ["#...#", "#..#.", "...#.", "..#..", ".#...", ".#..#", "#...#"],
  $: ["..#..", ".####", "#.#..", ".###.", "..#.#", "####.", "..#.."],
  "&": [".###.", "#...#", "#...#", ".#.#.", "#.#..", "#.#.#", ".##.#"],
  "/": ["....#", "....#", "...#.", "..#..", ".#...", "#....", "#...."],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  "=": [".....", ".....", "#####", ".....", "#####", ".....", "....."],
  "•": [".....", ".....", ".###.", ".###.", ".###.", ".....", "....."],
  "'": ["..#..", "..#..", ".#...", ".....", ".....", ".....", "....."],
  '"': [".#.#.", ".#.#.", ".....", ".....", ".....", ".....", "....."],
  "*": [".....", ".#.#.", "..#..", "#####", "..#..", ".#.#.", "....."],
  _: [".....", ".....", ".....", ".....", ".....", ".....", "#####"],
};

// ---------------------------------------------------------------------------
// Canvas: RGBA buffer + drawing primitives.
// ---------------------------------------------------------------------------
type RGB = [number, number, number];
const PAPER: RGB = [246, 241, 231];
const INK: RGB = [20, 20, 20];
const RED: RGB = [163, 18, 18];
const BLUE: RGB = [29, 78, 137];
const GREY: RGB = [110, 105, 95];
const LIGHT: RGB = [232, 226, 214];
const GOLD: RGB = [176, 132, 32];

const px = new Uint8Array(W * H * 4);
function fill(c: RGB): void {
  for (let i = 0; i < W * H; i++) {
    px[i * 4] = c[0];
    px[i * 4 + 1] = c[1];
    px[i * 4 + 2] = c[2];
    px[i * 4 + 3] = 255;
  }
}
function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  const x0 = Math.max(0, x), y0 = Math.max(0, y);
  const x1 = Math.min(W, x + w), y1 = Math.min(H, y + h);
  for (let yy = y0; yy < y1; yy++) {
    for (let xx = x0; xx < x1; xx++) {
      const i = (yy * W + xx) * 4;
      px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255;
    }
  }
}
function hline(x: number, y: number, w: number, t: number, c: RGB): void {
  rect(x, y, w, t, c);
}
function vline(x: number, y: number, h: number, t: number, c: RGB): void {
  rect(x, y, t, h, c);
}
function disc(cx: number, cy: number, r: number, c: RGB): void {
  for (let yy = cy - r; yy <= cy + r; yy++) {
    for (let xx = cx - r; xx <= cx + r; xx++) {
      if ((xx - cx) ** 2 + (yy - cy) ** 2 <= r * r) {
        const i = (yy * W + xx) * 4;
        if (xx >= 0 && xx < W && yy >= 0 && yy < H) {
          px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255;
        }
      }
    }
  }
}
function tri(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGB): void {
  const minX = Math.max(0, Math.min(x0, x1, x2)), maxX = Math.min(W - 1, Math.max(x0, x1, x2));
  const minY = Math.max(0, Math.min(y0, y1, y2)), maxY = Math.min(H - 1, Math.max(y0, y1, y2));
  const d = (x0 - x2) * (y1 - y2) - (y0 - y2) * (x1 - x2);
  if (d === 0) return;
  for (let yy = minY; yy <= maxY; yy++) {
    for (let xx = minX; xx <= maxX; xx++) {
      const a = ((xx - x2) * (y1 - y2) - (yy - y2) * (x1 - x2)) / d;
      const b = ((x0 - x2) * (yy - y2) - (y0 - y2) * (xx - x2)) / d;
      const g = 1 - a - b;
      if (a >= 0 && b >= 0 && g >= 0) {
        const i = (yy * W + xx) * 4;
        px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255;
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Text: measure / draw / word-wrap with the 5x7 font.
// ---------------------------------------------------------------------------
function textWidth(s: string, sc: number): number {
  return s.length === 0 ? 0 : s.length * 6 * sc - sc;
}
function drawText(x: number, y: number, s: string, sc: number, c: RGB): void {
  let cx = x;
  for (const ch of s) {
    const g = FONT[ch] ?? FONT[" "];
    for (let r = 0; r < 7; r++) {
      for (let col = 0; col < 5; col++) {
        if (g[r][col] === "#") rect(cx + col * sc, y + r * sc, sc, sc, c);
      }
    }
    cx += 6 * sc;
  }
}
function drawTextCenter(x: number, y: number, w: number, s: string, sc: number, c: RGB): void {
  drawText(x + Math.floor((w - textWidth(s, sc)) / 2), y, s, sc, c);
}
function wrap(s: string, maxW: number, sc: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const cand = cur === "" ? w : cur + " " + w;
    if (textWidth(cand, sc) <= maxW) {
      cur = cand;
    } else {
      if (cur !== "") lines.push(cur);
      cur = w;
    }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}
function drawPara(x: number, y: number, maxW: number, s: string, sc: number, c: RGB, lh: number): number {
  const lines = wrap(s, maxW, sc);
  lines.forEach((ln, i) => drawText(x, y + i * lh, ln, sc, c));
  return y + lines.length * lh;
}

// ---------------------------------------------------------------------------
// PNG encoder (zlib deflate, CRC32) — deterministic.
// ---------------------------------------------------------------------------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function encodePNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 4));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 4)] = 0; // filter: none
    raw.set(px.subarray(y * W * 4, (y + 1) * W * 4), y * (1 + W * 4) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// Page layout — one-page newspaper, 1024x1024.
// ---------------------------------------------------------------------------
const MX = 28; // margin
const CW = W - 2 * MX; // 968 content width

function drawMasthead(): void {
  drawTextCenter(MX, 30, CW, "THE WORLD", 13, INK);
  // "THE WORLD" at scale 13: 9 chars -> 9*78-13 = 689 wide, centred.
  hline(MX, 148, CW, 4, INK);
  hline(MX, 156, CW, 1, INK);
  drawTextCenter(MX, 168, CW, "SUNDAY 29 NOVEMBER 2026", 2, INK);
  drawText(MX, 168, "No. 333", 2, GREY);
  const ed = "PRICE: ONE IMAGE";
  drawText(MX + CW - textWidth(ed, 2), 168, ed, 2, GREY);
  hline(MX, 196, CW, 1, INK);
}

function drawHero(): void {
  const y0 = 210;
  // kicker
  drawText(MX, y0, "SPAIN DECIDES  •  ELECTION DAY", 2, RED);
  // headline (2 lines, scale 4)
  drawText(MX, y0 + 26, "SPAIN VOTES IN SNAP", 4, INK);
  drawText(MX, y0 + 26 + 34, "ELECTION", 4, INK);
  // ballot box visual, right of headline
  const bx = MX + 640, by = y0 + 30;
  rect(bx, by + 26, 150, 96, BLUE);
  rect(bx + 10, by + 36, 130, 6, PAPER);
  rect(bx + 55, by + 2, 40, 30, PAPER);
  rect(bx + 55, by + 2, 40, 6, RED);
  rect(bx + 20, by + 52, 110, 10, PAPER);
  rect(bx + 20, by + 72, 110, 10, PAPER);
  rect(bx + 20, by + 92, 70, 10, PAPER);
  drawText(bx + 8, by + 128, "BALLOT BOX, MADRID", 1, GREY);
  // deck
  const deckY = drawPara(
    MX, y0 + 26 + 34 + 40, 600,
    "Polls tip a right-wing majority, but Pedro Sanchez has defied them before. 176 seats in Congress decides who governs.",
    2, INK, 17,
  );
  void deckY;
  // poll bars
  const barY = y0 + 168;
  drawText(MX, barY, "POLLS — VOTE SHARE, %", 2, GREY);
  const polls: Array<[string, number, RGB]> = [
    ["PP", 31.5, BLUE],
    ["PSOE", 29.0, RED],
    ["VOX", 18.0, GOLD],
  ];
  polls.forEach(([name, v, c], i) => {
    const yy = barY + 24 + i * 26;
    drawText(MX, yy, name, 2, INK);
    const bw = Math.round((v / 35) * 560);
    rect(MX + 70, yy + 2, bw, 12, c);
    drawText(MX + 70 + bw + 10, yy, v.toFixed(1) + "%", 2, INK);
  });
  hline(MX, barY + 24 + 3 * 26 + 8, CW, 2, INK);
}

interface Tile {
  kicker: string;
  head: string;
  brief: string;
  icon: "bars" | "burst" | "crowd" | "flag" | "drop" | "star";
}

function drawIcon(x: number, y: number, kind: Tile["icon"]): void {
  if (kind === "bars") {
    rect(x + 4, y + 22, 8, 14, BLUE);
    rect(x + 16, y + 14, 8, 22, RED);
    rect(x + 28, y + 6, 8, 30, GOLD);
  } else if (kind === "burst") {
    disc(x + 20, y + 18, 6, RED);
    for (let a = 0; a < 8; a++) {
      const ang = (a * Math.PI) / 4;
      rect(
        Math.round(x + 20 + Math.cos(ang) * 12) - 2,
        Math.round(y + 18 + Math.sin(ang) * 12) - 2,
        5, 5, GOLD,
      );
    }
  } else if (kind === "crowd") {
    disc(x + 8, y + 10, 5, BLUE);
    disc(x + 22, y + 8, 5, RED);
    disc(x + 34, y + 12, 5, GOLD);
    rect(x + 3, y + 18, 10, 18, BLUE);
    rect(x + 17, y + 16, 10, 20, RED);
    rect(x + 29, y + 20, 10, 16, GOLD);
  } else if (kind === "flag") {
    vline(x + 6, y + 4, 32, 2, INK);
    rect(x + 8, y + 4, 28, 8, RED);
    rect(x + 8, y + 12, 28, 8, PAPER);
    rect(x + 8, y + 20, 28, 8, BLUE);
  } else if (kind === "drop") {
    tri(x + 20, y + 2, x + 8, y + 22, x + 32, y + 22, INK);
    disc(x + 20, y + 26, 10, INK);
  } else {
    // star (Bethlehem)
    disc(x + 20, y + 18, 4, GOLD);
    rect(x + 18, y + 2, 4, 32, GOLD);
    rect(x + 4, y + 16, 32, 4, GOLD);
    rect(x + 9, y + 7, 4, 22, GOLD);
    rect(x + 27, y + 7, 4, 22, GOLD);
  }
}

const TILES: Tile[] = [
  {
    kicker: "TRADE",
    head: "TARIFF WAR FLARES AGAIN",
    brief: "US plans 20% levies on China, up to 40% if talks fail by Jan 10. Beijing calls it a 'false issue'.",
    icon: "bars",
  },
  {
    kicker: "UKRAINE",
    head: "RECORD DRONE NIGHT",
    brief: "Russia says it downed 1,246 drones; 10 killed across Ukraine. Kyiv awaits a reply to its Black Sea truce offer.",
    icon: "burst",
  },
  {
    kicker: "FRANCE",
    head: "PARIS MARCHES, SMALLER",
    brief: "44,500 join protests on living costs and women's rights; turnout sharply down on last week.",
    icon: "crowd",
  },
  {
    kicker: "PALESTINE",
    head: "VOTE DELAY DRAWS REBUKE",
    brief: "Eight nations urge the Palestinian Authority to hold elections by early 2027 after Abbas postpones.",
    icon: "flag",
  },
  {
    kicker: "ENERGY",
    head: "BRENT HOLDS $95 AS OPEC+ MEETS",
    brief: "Crude up 3% on the week on Gulf supply fears. Ministers meet today to set 2027 output.",
    icon: "drop",
  },
  {
    kicker: "CHRISTMAS",
    head: "BETHLEHEM HOPES FOR CHRISTMAS",
    brief: "Hotels fill again as tourists trickle back to the West Bank town after years of war and Covid.",
    icon: "star",
  },
];

function drawTiles(): void {
  const top = 500;
  const gap = 14;
  const tw = Math.floor((CW - gap) / 2); // 477
  const th = 128;
  TILES.forEach((t, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = MX + col * (tw + gap);
    const y = top + row * (th + gap);
    rect(x, y, tw, th, LIGHT);
    drawIcon(x + 10, y + 12, t.icon);
    const tx = x + 58;
    const tww = tw - 58 - 12;
    drawText(tx, y + 10, t.kicker, 2, RED);
    const headLines = wrap(t.head, tww, 2).length;
    drawPara(tx, y + 30, tww, t.head, 2, INK, 17);
    drawPara(tx, y + 30 + headLines * 17 + 8, tww, t.brief, 1, INK, 10);
  });
  hline(MX, top + 3 * (th + gap) - gap + 2, CW, 2, INK);
}

function drawStrip(): void {
  const y = 500 + 3 * (128 + 14) - 14 + 2 + 14; // below tiles rule
  drawText(MX, y, "ALSO TODAY", 2, RED);
  drawPara(
    MX, y + 22, CW,
    "UN envoy Albanese barred from Costa Rica, lands in Mexico  •  EU delays hybrid emissions rating to 2030  •  Houthi strike hits Saudi Jazan refinery  •  Spain's poll blackout ends at the ballot box",
    1, INK, 10,
  );
  hline(MX, y + 22 + 22, CW, 4, INK);
  hline(MX, y + 22 + 30, CW, 1, INK);
  drawTextCenter(
    MX, y + 22 + 40, CW,
    "THE WORLD IN ONE DAY — SUNDAY 29 NOVEMBER 2026", 1, GREY,
  );
}

// ---------------------------------------------------------------------------
// Main.
// ---------------------------------------------------------------------------
function main(): void {
  const out = process.argv[2] ?? "/output/entry.png";
  fill(PAPER);
  drawMasthead();
  drawHero();
  drawTiles();
  drawStrip();
  const png = encodePNG();
  if (png.length > 1024 * 1024) {
    console.error(`error: entry.png is ${png.length} bytes, over the 1 MiB limit`);
    process.exit(1);
  }
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, png);
  console.log(`wrote ${out} (${png.length} bytes, 1024x1024)`);
}

main();
