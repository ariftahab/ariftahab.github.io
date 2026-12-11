// Generates the link-preview card (public/og/card.png): centered logo tile, thick wandering green lines from the corners.
// Usage: node scripts/og-card.mjs <out-dir> public/favicon.svg, then screenshot <out-dir>/1.html at 1200x630, e.g.
//   msedge --headless=new --hide-scrollbars --window-size=1200,630 --virtual-time-budget=5000 --screenshot=public/og/card.png file:///<out-dir>/1.html
// Variant 1 (seed 4242) is the one in use; the seed fixes the lines, so the output is reproducible.
import { readFileSync, writeFileSync } from "node:fs";
const out = process.argv[2];
const D = readFileSync(process.argv[3], "utf8").match(/d="([^"]*)"/)[1];
const G = ["#7ee787", "#56d364", "#3fb950", "#2ea043"];
let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const rr = (a, b) => a + rnd() * (b - a);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const f = (n) => n.toFixed(1);
const keepOut = (x, y) => x > 360 && x < 840 && y > 100 && y < 530;

function grow(cfg) {
  seed = cfg.seed;
  const CELL = 12, grid = new Map(), lines = [];
  const key = (x, y) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)}`;
  const add = (x, y, w, id, idx) => { const k = key(x, y); if (!grid.has(k)) grid.set(k, []); grid.get(k).push([x, y, w, id, idx]); };
  // Free if no point of another line (or an old part of this line) is closer than the two half-widths plus a gap.
  const free = (x, y, w, id, idx, parent) => {
    const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL);
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
      for (const [px, py, pw, pid, pidx] of grid.get(`${cx + i},${cy + j}`) ?? []) {
        if (pid === id && idx - pidx < 12) continue;
        if (pid === parent && idx < 8) continue;
        if (Math.hypot(px - x, py - y) < (w + pw) / 2 + cfg.gap) return false;
      }
    }
    return true;
  };

  function line(x, y, ang, w, steps, parent) {
    const id = lines.length, pts = [[x, y]];
    let dAng = 0, curl = rnd() < cfg.curl ? (rnd() < 0.5 ? 1 : -1) : 0;
    for (let i = 0; i < steps; i++) {
      dAng = dAng * 0.85 + rr(-cfg.turn, cfg.turn);
      const isCurl = curl && i > steps - 22;
      let ok = false;
      // Try the intended direction first, then steer gradually left/right to slip past other lines.
      for (const d of [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8]) {
        const a = ang + (isCurl ? curl * 0.3 : dAng) + d;
        const s = isCurl ? cfg.step * Math.pow(0.95, i - (steps - 22)) : cfg.step;
        const nx = x + Math.cos(a) * s, ny = y + Math.sin(a) * s;
        if (keepOut(nx, ny) || !free(nx, ny, w, id, i, parent)) continue;
        ang = a; x = nx; y = ny; ok = true; break;
      }
      if (!ok) break;
      pts.push([x, y]);
      add(x, y, w, id, i);
    }
    // grid entries carry index for self-avoidance
    lines.push({ pts, w, c: pick(G) });
    return pts;
  }

  for (const [cx, cy, n] of cfg.corners) {
    const inward = Math.atan2(315 - cy, 600 - cx);
    for (let k = 0; k < n; k++) {
      const along = rnd() < 0.5;
      const x = along ? cx + Math.sign(600 - cx) * rr(0, cfg.spread) : cx;
      const y = along ? cy : cy + Math.sign(315 - cy) * rr(0, cfg.spread * 0.6);
      const w = rr(cfg.w[0], cfg.w[1]);
      const trunk = lines.length;
      const pts = line(x, y, inward + rr(-1, 1), w, Math.floor(rr(40, 90)));
      // Branches sprout from the trunk, thinner, at an angle.
      for (let b = 0; b < cfg.branches; b++) {
        if (pts.length < 12) break;
        const i = Math.floor(rr(6, pts.length - 4));
        const [px, py] = pts[i], [qx, qy] = pts[i + 1];
        const a = Math.atan2(qy - py, qx - px) + (rnd() < 0.5 ? 1 : -1) * rr(0.5, 1.0);
        line(px, py, a, w * rr(0.5, 0.75), Math.floor(rr(12, 40)), trunk);
      }
    }
  }
  return lines.map(({ pts, w, c }) => pts.length < 3 ? "" :
    `<path d="M${pts.map((p) => p.map(f).join(" ")).join(" L")}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
}

const tile = (w) => `<svg viewBox="0 0 64 64" width="${w}"><rect width="64" height="64" rx="14" fill="#7ee787"/><path d="${D}" fill="#111"/></svg>`;
const page = (deco) => `<!doctype html><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@600&family=JetBrains+Mono:wght@400&display=block" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:1200px;height:630px;overflow:hidden;background:#111;color:#ededed;font-family:Inter,sans-serif;-webkit-font-smoothing:antialiased}.m{font-family:"JetBrains Mono",monospace}</style>
<body style="position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px">
<svg width="1200" height="630" style="position:absolute;inset:0">${deco}</svg>
<div style="position:relative">${tile(220)}</div>
<div style="position:relative;text-align:center"><div style="font-size:44px;font-weight:600;letter-spacing:-0.02em">Arif Taha Bülbül</div>
<div class="m" style="font-size:20px;color:#555;margin-top:12px">ariftahab.github.io</div></div></body>`;

const base = { step: 6, turn: 0.1, gap: 7, curl: 0.55, spread: 260, w: [4, 7], branches: 2 };
const variants = [
  { ...base, seed: 4242, corners: [[-10, -10, 8], [1210, 640, 6], [1210, -10, 2], [-10, 640, 3]] },
  { ...base, seed: 777, corners: [[-10, -10, 7], [1210, 640, 7], [-10, 640, 2]] },
  { ...base, seed: 2024, w: [5, 9], gap: 9, corners: [[-10, -10, 9], [1210, 640, 8]] },
];
variants.forEach((v, i) => writeFileSync(`${out}/${i + 1}.html`, page(grow(v))));
