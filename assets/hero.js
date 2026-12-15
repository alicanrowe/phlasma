/* Home hero: requirements in, a judged design out, drawn live on one 2D canvas.
   01 Require: three requirement bundles (fine strands, drifting square particles) converge on one node.
   02 Generate: the node fans out to candidate pairs; three of the gear screen's real rejects fail, 22/66 passes.
   03 Constrain: the kept pair as a loose sketch takes its constraints, DOF 7 to 0 (illustrative).
   04 Mesh: involute teeth, meshed over one pitch in 40 steps.
   05 Judge: the checks, with an illustrative hatched field.  06 Verdict: the kept pair and its numbers.
   Every word is DOM. Autoplay runs once and holds the verdict; a manual step plays that stage and holds;
   the ruler scrubs; arrow keys step. Reduced motion: the finished verdict, still.
   Candidate data: the spur gear screen (phlasma/cad/spur_gear.py at 95e0521) on its test input
   (tests/test_verify.py): 20 N·m, 600 rpm, ratio 3, HB 300 (Sc = 866 MPa), 1018 CD, design factor 3
   (bending limit 123.3 MPa), widest face (5 circular pitches):
     m 1.25 17/51: pinion bending 290 MPa > 123            -> fails Lewis bending
     m 1.5  28/84: bending 95 ok; (866/599)^2 = 2.09 < 3    -> fails Hertz contact
     m 2    20/60: bending 60 ok; (866/539)^2 = 2.58 < 3    -> fails Hertz contact
     m 2    22/66: bending 54 ok; (866/494)^2 = 3.07 >= 3, contact ratio 1.69 -> first to pass, kept; a = 88 mm */
(() => {
'use strict';
const D = document, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero = D.querySelector('.sk'); if (!hero) return;
const cv = hero.querySelector('.sk-cv'), ctx0 = cv.getContext('2d'); if (!ctx0) return;
let ctx = ctx0;
const LIVE = hero.querySelector('#tb-live');
const art = hero.querySelector('.sk-art'), LB = hero.querySelector('.sk-labels');
const tb = hero.querySelector('.tb'), $ = s => tb.querySelector(s);
const tbNum = $('.tb-num'), tbName = $('.tb-name'), tbLine = $('.tb-line'), CK = [...tb.querySelectorAll('.tb-checks li')];
const rng = $('.tb-range'), ruler = $('.ruler'), bPrev = $('.sq[data-dir="-1"]'), bNext = $('.sq[data-dir="1"]');
const RO = [...hero.querySelectorAll('[data-ro]')];

/* ---------- gear geometry, 20 degree involute ---------- */
const PI = Math.PI, TAU = 2 * PI, PA = 20 * PI / 180, A = 88;
const inv = a => Math.tan(a) - a;
const geo = (z, m) => { const rp = m * z / 2; return { z, m, rp, rb: rp * Math.cos(PA), ra: rp + m, rf: rp - 1.25 * m, half: PI / (2 * z) + inv(PA), pa: TAU / z }; };
const beta = (g, r) => g.half - inv(Math.acos(g.rb / Math.max(r, g.rb)));
function outline(g, N = 10) {
  const p = new Path2D(); let len = 0, lx = null, ly = 0; const r0 = Math.max(g.rb, g.rf);
  const put = (r, a) => { const x = r * Math.cos(a), y = r * Math.sin(a); if (lx === null) p.moveTo(x, y); else { p.lineTo(x, y); len += Math.hypot(x - lx, y - ly); } lx = x; ly = y; };
  for (let i = 0; i < g.z; i++) {
    const c = i * g.pa, bR = beta(g, r0), bT = beta(g, g.ra);
    for (let k = 0; k <= 3; k++) put(g.rf, c - g.pa / 2 + (g.pa / 2 - bR) * k / 3);
    if (g.rf < g.rb) put(g.rf, c - bR);
    for (let k = 0; k <= N; k++) { const r = r0 + (g.ra - r0) * k / N; put(r, c - beta(g, r)); }
    for (let k = 1; k < 3; k++) put(g.ra, c - bT + 2 * bT * k / 3);
    for (let k = N; k >= 0; k--) { const r = r0 + (g.ra - r0) * k / N; put(r, c + beta(g, r)); }
    if (g.rf < g.rb) put(g.rf, c + bR);
    for (let k = 1; k <= 3; k++) put(g.rf, c + bR + (g.pa / 2 - bR) * k / 3);
  }
  p.closePath(); return { p, len };
}
const G1 = geo(22, 2), G2 = geo(66, 2), O1 = outline(G1), O2 = outline(G2);
const OFF2 = G2.pa / 2, STEP = G1.pa / 40;
const g2rot = r1 => OFF2 - r1 * 22 / 66;
function inside(g, cx, cy, rot, x, y) {
  const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
  if (r > g.ra) return false; if (r <= g.rf) return true;
  let a = Math.atan2(dy, dx) - rot; a = ((a % g.pa) + g.pa) % g.pa; if (a > g.pa / 2) a = g.pa - a;
  return a <= beta(g, r);
}
// candidates, in the order the screen tries them (smallest module, then fewest teeth)
const C = [
  { m: 1.25, z: 17, ok: 0, n: 'm 1.25 · 17 / 51', s: '17 / 51', why: '✕ Lewis bending', sw: '✕ Lewis' },
  { m: 1.5, z: 28, ok: 0, n: 'm 1.5 · 28 / 84', s: '28 / 84', why: '✕ Hertz contact', sw: '✕ Hertz' },
  { m: 2, z: 20, ok: 0, n: 'm 2 · 20 / 60', s: '20 / 60', why: '✕ Hertz contact', sw: '✕ Hertz' },
  { m: 2, z: 22, ok: 1, n: 'm 2 · 22 / 66', s: '22 / 66', why: '✓ first to pass', sw: '✓ kept' }];
C.forEach(c => { c.g1 = geo(c.z, c.m); c.g2 = geo(c.z * 3, c.m); c.o1 = outline(c.g1, 4); c.o2 = outline(c.g2, 4); c.a = c.g1.rp + c.g2.rp; c.w = c.g1.ra + c.a + c.g2.ra; });
const KEEP = C[3];

/* ---------- timeline (seconds) ---------- */
const ST = [
  { t: 0, n: 'Require' }, { t: 2.8, n: 'Generate' }, { t: 7.2, n: 'Constrain' }, { t: 11.4, n: 'Mesh' }, { t: 15.0, n: 'Judge' }, { t: 17.0, n: 'Verdict' }];
const T_END = 18.4, SK = 6.0;                       // the sketch clock starts at t = 6.0
const JUD = [4.4, 4.9, 5.4, 5.9];                    // each candidate judged
const CN = [ // constraints, sketch clock: time, DOF after, line
  { t: 1.6, dof: 5, s: 'fix · pinion centre held at the origin.' },
  { t: 2.2, dof: 4, s: 'horizontal · the two centres share one line.' },
  { t: 2.8, dof: 3, s: 'length · pinion pitch diameter 44 mm (m 2 × 22).' },
  { t: 3.4, dof: 2, s: 'tangent · the pitch circles touch at the pitch point.' },
  { t: 4.0, dof: 1, s: 'length · centre distance a = 88 mm. The gear’s Ø132 follows.' },
  { t: 4.6, dof: 0, s: 'angle · line of action at 20°. Fully constrained.' }];
const TM = 5.4, TS = 6.3, TJ = 9.0, TV = 11.0;       // sketch clock: teeth, mesh steps, judge, verdict
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const eo = x => 1 - Math.pow(1 - clamp(x), 3);
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const spring = tau => tau <= 0 ? 1 : Math.exp(-5.2 * tau) * Math.cos(10 * tau);
function P(init, ev) { return t => { let v = init; for (let i = 0; i < ev.length; i++) { const [te, tg] = ev[i]; if (t < te) break; const ne = ev[i + 1] && ev[i + 1][0] <= t ? ev[i + 1][0] : t; v = tg + (v - tg) * spring(ne - te); } return v; }; }
const pX = P(-3, [[1.6, 0]]), pY = P(4, [[1.6, 0]]), gY = P(-7, [[2.2, 0]]), rP = P(19.5, [[2.8, 22]]);
const gX = P(93, [[4.0, 88]]), rG = P(59, [[3.4, 71], [4.0, 66]]), ang = P(31, [[4.6, 20]]);
const wobOf = (ts, t) => { let w = 1; const k = 1 / ts.length; for (const te of ts) w -= k * eo((t - te) / .55); return clamp(w); };
const W_PIN = [1.6, 2.8], W_GEAR = [2.2, 3.4, 4.0], W_CL = [1.6, 2.2], W_LOA = [3.4, 4.6];
const stageAt = t => { let si = 0; for (let i = 0; i < ST.length; i++) if (t >= ST[i].t - 1e-6) si = i; return si; };

/* ---------- layout ---------- */
let M = 40, hatchJob = null, teethC = null;
let phone = innerWidth < 861;
let W = 0, H = 0, dpr = 1, s = 4, ox = 0, oy = 0, grid = null, hatch = null, AL = 0, AT = 0, AW = 0, AH = 0, BL = 0;
const F = { k: 1, nx: 0, ny: 0, sx: 0, rq: [], slot: [] };
function layout() {
  const r = art.getBoundingClientRect();
  phone = innerWidth < 861;
  BL = 0; W = Math.round(r.width); H = Math.round(r.height);
  for (const el of [cv, LB]) { el.style.transform = ''; el.style.width = ''; }
  dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  AL = 0; AT = 0; AW = W; AH = H;
  // the whole kept pair, its tags and dimensions fit inside the crop marks with air around them
  M = phone ? 26 : 76; const TOP = phone ? 54 : 70, BOT = phone ? 48 : 78, LS = phone ? 0 : 52;
  const xl = phone ? -(G1.ra + 18) : -31, xr = A + G2.ra + 3, yh = G2.ra + 9;
  s = Math.min((AW - 2 * M - LS) / (xr - xl), (AH - TOP - BOT) / (2 * yh));
  const used = LS + (xr - xl) * s;
  ox = AL + M + LS + (-xl) * s + Math.max(0, (AW - 2 * M - used) / 2); oy = AT + TOP + (AH - TOP - BOT) / 2;
  DIA = (phone ? 258 : 232) * PI / 180;
  // fan-in: requirements from inside the left edge into one node, then out to four slots at one shared scale
  F.nx = AL + AW * (phone ? .24 : .22); F.ny = AT + AH * .5;
  F.rq = [.3, .5, .7].map(f => AT + AH * f);
  const maxW = Math.max(...C.map(c => c.w)), maxD = Math.max(...C.map(c => c.g2.ra * 2));
  F.k = Math.min(AH * (phone ? .19 : .19) / maxD, AW * (phone ? .27 : .28) / maxW);
  F.sx = AL + AW * (phone ? .42 : .44);
  F.slot = [.18, .395, .605, .82].map(f => AT + AH * f);
  grid = mkGrid(); hatch = null; hatchJob = null; teethC = null;
  if (RM) { while (!hatchStep()); } else idleHatch();
  state(Math.max(0, T - SK)); placeAll(true);
}
const X = x => ox + x * s, Y = y => oy + y * s;
function mkGrid() {
  const c = D.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d');
  g.scale(dpr, dpr); const sp = phone ? 18 : 24, x0 = AL + 8, y0 = AT + 8;
  for (let y = y0; y < AT + AH - 4; y += sp) for (let x = x0; x < AL + AW - 4; x += sp) {
    g.fillStyle = 'rgba(238,242,240,.12)'; g.fillRect(x - .5, y - .5, 1, 1);
  }
  return c;
}

/* ---------- illustrative field, hatched (final pose, computed once per layout) ---------- */
function field(x, y) {
  const pp = 22, d2 = (x - pp) ** 2 + y * y, hz = Math.exp(-d2 / (2 * 3.2 * 3.2));
  let lw = 0; const r0 = Math.max(G1.rb, G1.rf);
  for (const [i, w] of [[-2, .3], [-1, .6], [0, 1], [1, .6], [2, .3]]) for (const sg of [-1, 1]) {
    const a = i * G1.pa + sg * beta(G1, r0), rx = G1.rf * Math.cos(a), ry = G1.rf * Math.sin(a);
    lw += w * Math.exp(-((x - rx) ** 2 + (y - ry) ** 2) / 8);
  }
  const r2 = Math.max(G2.rb, G2.rf);
  for (const [j, w] of [[-1, .5], [0, .8], [1, .5]]) for (const c of [PI - G2.pa / 2 + j * G2.pa, PI + G2.pa / 2 - j * G2.pa]) for (const sg of [-1, 1]) {
    const a = c + sg * beta(G2, r2), rx = A + G2.rf * Math.cos(a), ry = G2.rf * Math.sin(a);
    lw += w * .5 * Math.exp(-((x - rx) ** 2 + (y - ry) ** 2) / (2 * 2.4 * 2.4));
  }
  const d = Math.sqrt(d2), base = .66 * Math.exp(-d / 12) + .3 * Math.exp(-d / 34);
  return Math.min(1, base + 1.1 * hz + .8 * lw);
}
function* mkHatch() {
  const c = D.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d');
  g.scale(dpr, dpr); g.lineWidth = phone ? .7 : .8; g.lineCap = 'butt';
  const sp = phone ? 2.6 : 3, stp = 1.25;
  const parts = [{ gg: G1, cx: 0, rot: 0, ang: PI / 4 }, { gg: G2, cx: A, rot: g2rot(0), ang: -PI / 4 }];
  const buckets = [0, 0, 0, 0].map(() => new Path2D()), alph = [.24, .4, .6, .86];
  for (const pt of parts) {
    const R = pt.gg.ra * s, cxp = X(pt.cx), cyp = Y(0);
    const ux = Math.cos(pt.ang), uy = Math.sin(pt.ang), nx = -uy, ny = ux;
    for (let fam = 0; fam < 2; fam++) {
      const vx = fam ? nx : ux, vy = fam ? ny : uy, wx = fam ? -ux : nx, wy = fam ? -uy : ny;
      for (let o = -R, li = 0; o <= R; o += sp, li++) {
        const thr = fam ? .6 : (li % 4 === 0 ? .1 : li % 2 === 0 ? .2 : .36);
        let run = null, lb = 0; const half = Math.sqrt(Math.max(0, R * R - o * o));
        for (let q = -half; q <= half + stp; q += stp) {
          const px = cxp + wx * o + vx * q, py = cyp + wy * o + vy * q;
          let on = false, b = 0;
          if (q <= half && px > -2 && px < W + 2 && py > -2 && py < H + 2) {
            const mx = (px - ox) / s, my = (py - oy) / s;
            if (inside(pt.gg, pt.cx, 0, pt.rot, mx, my)) { const f = field(mx, my); if (f > thr) { on = true; b = f > .8 ? 3 : f > .5 ? 2 : f > .25 ? 1 : 0; } }
          }
          if (run !== null && (!on || b !== lb)) { const p = buckets[lb]; p.moveTo(cxp + wx * o + vx * run, cyp + wy * o + vy * run); p.lineTo(cxp + wx * o + vx * q, cyp + wy * o + vy * q); run = null; }
          if (on && run === null) { run = q; lb = b; }
        }
        if (li % 6 === 5) yield 0;
      }
    }
  }
  buckets.forEach((p, i) => { g.strokeStyle = `rgba(197,219,172,${alph[i]})`; g.stroke(p); });
  return c;
}

function hatchStep() {
  if (hatch) return true; if (!hatchJob) hatchJob = mkHatch();
  const t0 = performance.now();
  for (;;) { const r = hatchJob.next(); if (r.done) { hatch = r.value; hatchJob = null; return true; } if (performance.now() - t0 > 8) return false; }
}
function idleHatch() { const ric = window.requestIdleCallback || (f => setTimeout(f, 60)); ric(() => { if (!hatchStep()) idleHatch(); }); }

/* ---------- drawing helpers ---------- */
const nz = (u, t, k) => Math.sin(u * 3 + k * 1.7 + t * 1.3) * .5 + Math.sin(u * 7.1 - k * 2.3 + t * .9) * .3 + Math.sin(u * 13.3 + k * .7 - t * 2.1) * .2;
const col = (c, a) => `rgba(${Math.round(238 + (197 - 238) * c)},${Math.round(242 + (219 - 242) * c)},${Math.round(240 + (172 - 240) * c)},${a.toFixed(3)})`;
const K = 6;
function strandCircle(cx, cy, r, wob, solved, a, pr, t, seed) {
  if (pr <= 0 || a <= 0) return;
  const N = Math.max(90, Math.round(r * s * .5)), amp = wob * (phone ? 5 : 8), end = Math.round(N * pr);
  ctx.lineWidth = 1; ctx.strokeStyle = col(.45 + .55 * solved, a / K * 1.7);
  for (let k = 0; k < K; k++) {
    ctx.beginPath(); const jit = (k - K / 2) * .22 * (1 - wob * .5), over = wob * .12;
    for (let i = 0; i <= end; i++) {
      const u = (i / N) * (TAU + over) - over / 2 + seed, d = amp * nz(u * 1.6, t, k + seed * 3) + jit + amp * .35 * Math.sin(u * 2 + k);
      const rr = r * s + d, x = X(cx) + rr * Math.cos(u), y = Y(cy) + rr * Math.sin(u);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
}
function strandLine(x1, y1, x2, y2, wob, solved, a, pr, t, seed) {
  if (pr <= 0 || a <= 0) return;
  const L = Math.hypot(x2 - x1, y2 - y1) * s, N = Math.max(20, Math.round(L / 8)), amp = wob * (phone ? 4 : 7);
  const nx = -(y2 - y1) / (L / s), ny = (x2 - x1) / (L / s);
  ctx.lineWidth = 1; ctx.strokeStyle = col(.45 + .55 * solved, a / K * 1.7);
  for (let k = 0; k < K; k++) {
    ctx.beginPath(); const jit = (k - K / 2) * .2 * (1 - wob * .5);
    for (let i = 0; i <= N * pr; i++) {
      const u = i / N, d = amp * nz(u * 4, t, k + seed) + jit, x = X(x1 + (x2 - x1) * u) + nx * d, y = Y(y1 + (y2 - y1) * u) + ny * d;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
}
function chain(x1, y1, x2, y2, a) {
  ctx.save(); ctx.setLineDash([18, 4, 2, 4]); ctx.lineWidth = 1; ctx.strokeStyle = `rgba(238,242,240,${a})`;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}
function arrow(x, y, dx, dy, c) { const l = Math.hypot(dx, dy); dx /= l; dy /= l; const L = 7, w = 2.2;
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dx * L - dy * w, y - dy * L + dx * w); ctx.lineTo(x - dx * L + dy * w, y - dy * L - dx * w); ctx.closePath(); ctx.fill(); }
function seg(x1, y1, x2, y2, c, w = 1) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
const bez = (p0, p1, p2, p3, u) => { const v = 1 - u; return v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3; };
// a ribbon bundle: n fine strands around a cubic from (x0,y0) to (x1,y1), with drifting square particles
function ribbon(x0, y0, x1, y1, n, wid, rgb, a, grow, time, seed) {
  if (a <= .004 || grow <= 0) return;
  const dx = x1 - x0, c1 = x0 + dx * .5, c2 = x1 - dx * .5, NS = phone ? 28 : 40, end = Math.ceil(NS * grow);
  const faint = new Path2D(), bright = new Path2D();
  for (let i = 0; i < n; i++) {
    const o = ((i + .5) / n) * 2 - 1, ph = seed * 3.1 + i * 2.39996, tw = .18 + .14 * Math.sin(i * 1.7 + seed);
    const p = i % 9 === 0 ? bright : faint;
    for (let j = 0; j <= end; j++) {
      const u = Math.min(j / NS, grow), env = Math.pow(Math.sin(PI * u), .9);
      const x = bez(x0, c1, c2, x1, u), y = bez(y0, y0, y1, y1, u) + wid * env * (o * .78 + tw * Math.sin(ph + u * 6.2 + time * .5));
      j ? p.lineTo(x, y) : p.moveTo(x, y);
    }
  }
  ctx.lineWidth = phone ? .5 : .55;
  ctx.strokeStyle = `rgba(${rgb},${(a * .11).toFixed(3)})`; ctx.stroke(faint);
  ctx.strokeStyle = `rgba(${rgb},${(a * .42).toFixed(3)})`; ctx.stroke(bright);
  const np = Math.round(n * .7);
  for (let q = 0; q < np; q++) {
    const u = ((q * .6180339 + seed * .37) + time * .05 * (1 + (q % 3) * .4)) % 1; if (u > grow) continue;
    const o = ((q * 7 % n) + .5) / n * 2 - 1, env = Math.pow(Math.sin(PI * u), .9);
    const x = bez(x0, c1, c2, x1, u), y = bez(y0, y0, y1, y1, u) + wid * env * o * .78;
    const big = q % 5 === 0, sz = big ? 2.4 : 1.4;
    ctx.fillStyle = big ? `rgba(238,242,240,${(a * .9).toFixed(3)})` : `rgba(${rgb},${(a * .7).toFixed(3)})`;
    ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
  }
}
function node(x, y, a) {
  if (a <= 0) return; ctx.lineWidth = 1; ctx.strokeStyle = `rgba(197,219,172,${a})`;
  ctx.strokeRect(x - 8, y - 8, 16, 16); ctx.fillStyle = `rgba(197,219,172,${a})`; ctx.fillRect(x - 2.5, y - 2.5, 5, 5);
}
function glyph(o, x, y, k, rot, rgb, a, pr) {
  if (a <= .004 || pr <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  if (pr < 1) ctx.setLineDash([o.len * pr, o.len]);
  ctx.lineWidth = .9 / k; ctx.strokeStyle = `rgba(${rgb},${a.toFixed(3)})`; ctx.stroke(o.p); ctx.restore();
}

/* ---------- labels (DOM over the canvas) ---------- */
const LBL = [];
function lb(cls, text, at, dx, dy, al, on, off = 1e9, show = () => true, scr = false) {
  const e = D.createElement('span'); e.className = 'lb ' + cls; LB.appendChild(e);
  if (Array.isArray(text)) { e.innerHTML = '<span class="lb-a"></span><span class="lb-b"></span>'; e.firstChild.textContent = text[0]; e.lastChild.textContent = text[1]; }
  else e.textContent = text;
  const o = { e, at, dx, dy, al, on, off, show, scr, vis: false, k: '' }; LBL.push(o); return o;
}
let cur = {}, DIA = 232 * PI / 180; const REF = 252 * PI / 180, SKT = t => t - SK;
// requirements and candidates (screen space, global clock)
['20 N·m pinion torque', '600 rpm', 'ratio 3:1 · HB 300'].forEach((t, i) =>
  lb('lb-q', t, () => [AL + M, F.rq[i] - (phone ? 20 : 24)], 0, 0, 'l', .25 + i * .25, 6.6, () => true, true));
const CT = C.map((c, i) => lb('lb-cand', [c.n, ''], () => [F.sx + (c.w * F.k) + 12, F.slot[i]], 0, 0, 'l', 3.25 + i * .3, 6.6, () => true, true));
// the sketch (model space, sketch clock)
lb('lb-f', 'Loose sketch of the kept pair · 7 free', () => [cur.px - 4, cur.py - 31], 0, 0, 'c', SK + .6, SK + 1.6, () => !phone);
lb('lb-c', 'fix', () => [cur.px, cur.py], -12, 14, 'r', SK + 1.6, SK + TJ);
lb('lb-c', 'horizontal', () => [-31, 0], 0, -13, 'c', SK + 2.2, SK + TJ, () => !phone);
lb('lb-d', 'Ø44', () => [cur.px + (cur.rp + 9) * Math.cos(DIA) - 5, cur.py + (cur.rp + 9) * Math.sin(DIA)], -4, 0, 'r', SK + 2.8);
lb('lb-c', 'tangent', () => [cur.pp[0], cur.pp[1]], 10, -10, 'l', SK + 3.4, SK + TM);
lb('lb-d', 'a = 88', () => [44, phone ? 36 : 40], 0, 0, 'c', SK + 4.0);
lb('lb-r', '(Ø132)', () => [cur.gx + (cur.rg + 7) * Math.cos(REF) - 4, cur.gy + (cur.rg + 7) * Math.sin(REF)], -4, 0, 'r', SK + 4.25);
lb('lb-d', '20°', () => [22 - 21 * Math.sin(PI / 18), 21 * Math.cos(PI / 18)], 0, 0, 'c', SK + 4.6);
const lew = lb('lb-c', 'Lewis bending · 54 of 123 MPa', () => phone ? [-20, 47] : [-24, 53], 0, 0, 'l', SK + 9.6);
const hz = lb('lb-c', 'Hertz contact · 3.07 ≥ 3', () => phone ? [-22, -41] : [16, -45], 0, 0, phone ? 'l' : 'r', SK + 10.1);
const fld = lb('lb-f', 'Field · illustrative', () => [0, 0], 0, 0, 'l', SK + 9.1, SK + TV + .2);
const cal = lb('lb-n', 'Build, test, calibrate: not yet', () => [AL + M, AT + AH - (phone ? 20 : 26)], 0, 0, 'l', SK + TV + .5, 1e9, () => true, true);
function placeAll(force) {
  for (const o of LBL) {
    const vis = T >= o.on && T < o.off && o.show();
    if (vis !== o.vis) { o.vis = vis; o.e.classList.toggle('on', vis); }
    if (!vis && !force) continue;
    let x, y;
    if (o === fld) { x = Math.min(scanX + 8, AL + AW - 150); y = AT + 40; }
    else { const [ax, ay] = o.at(); x = o.scr ? ax : X(ax) + o.dx; y = o.scr ? ay : Y(ay) + o.dy; }
    const k = (x | 0) + ',' + (y | 0);
    if (k !== o.k || force) { o.k = k; const tx = o.al === 'r' ? '-100%' : o.al === 'c' ? '-50%' : '0'; o.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${tx},-50%)`; }
  }
}

/* ---------- frame ---------- */
let T = 0, scanX = -99;
function state(t) {
  const px = pX(t), py = pY(t), gx = gX(t), gy = gY(t), rp = rP(t), rg = rG(t);
  const dx = gx - px, dy = gy - py, d = Math.hypot(dx, dy) || 1;
  cur = { px, py, gx, gy, rp, rg, pp: [px + dx / d * rp, py + dy / d * rp], an: ang(t) * PI / 180 };
}
function drawFan(T, now) {
  const fade = 1 - sm((T - 6.0) / 1.0); if (fade <= 0) return;
  ctx.globalCompositeOperation = 'lighter';
  const n = phone ? 34 : 60;
  for (let i = 0; i < 3; i++) {
    const g = eo((T - .15 - i * .22) / 1.05);
    ribbon(AL + M, F.rq[i], F.nx, F.ny, n, phone ? 12 : 22, '197,219,172', .95 * fade, g, now, i * 2.3 + .4);
  }
  ctx.globalCompositeOperation = 'source-over';
  node(F.nx, F.ny, eo((T - .9) / .5) * fade);
  ctx.globalCompositeOperation = 'lighter';
  C.forEach((c, i) => {
    const g = eo((T - 2.9 - i * .22) / 1.0), j = T >= JUD[i] + .35, rej = j && !c.ok;
    const a = (rej ? .4 : 1) * fade;
    ribbon(F.nx, F.ny, F.sx - 6, F.slot[i], phone ? 18 : 30, phone ? 6 : 9, rej ? '238,242,240' : '197,219,172', a, g, now, i * 1.7 + 5);
  });
  ctx.globalCompositeOperation = 'source-over';
  // ghost slots: the four places candidates will land, faint and dashed from the start
  const gh = eo((T - .3) / 1.2) * fade * (1 - eo((T - 3.2) / 1.2));
  if (gh > .01) { ctx.save(); ctx.setLineDash([2, 5]); ctx.lineWidth = 1; ctx.strokeStyle = `rgba(238,242,240,${(.22 * gh).toFixed(3)})`;
    C.forEach((c, i) => { const x = F.sx + c.g1.ra * F.k; ctx.beginPath(); ctx.arc(x, F.slot[i], c.g1.rp * F.k, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + c.a * F.k, F.slot[i], c.g2.rp * F.k, 0, TAU); ctx.stroke(); }); ctx.restore(); }
  C.forEach((c, i) => {
    const pr = eo((T - 3.2 - i * .3) / 1.1), jk = clamp((T - JUD[i]) / .45), done = T >= JUD[i] + .35, rej = done && !c.ok;
    const fly = c.ok ? sm((T - 6.0) / .9) : 0;
    const k = F.k + (s - F.k) * fly, x0 = F.sx + c.g1.ra * F.k, x = x0 + (X(0) - x0) * fly, y = F.slot[i] + (Y(0) - F.slot[i]) * fly;
    const a = (c.ok ? 1 - sm((T - 6.5) / .7) : fade) * (rej ? .38 : 1), rgb = rej ? '238,242,240' : '197,219,172';
    const rot = RM ? 0 : now * .12;
    glyph(c.o1, x, y, k, rot, rgb, a * .95, pr);
    glyph(c.o2, x + c.a * k, y, k, PI + PI / c.g2.z - rot / 3, rgb, a * .95, pr);
    // the judging pass: a soft band sweeps across the pair, no bright edge
    if (jk > 0 && jk < 1 && !RM) {
      const x1 = F.sx - 4, x2 = F.sx + c.w * F.k + 4, xx = x1 + (x2 - x1) * jk, r = c.g2.ra * F.k, px0 = F.sx + c.g1.ra * F.k;
      ctx.save(); ctx.beginPath(); ctx.arc(px0, F.slot[i], c.g1.ra * F.k, 0, TAU); ctx.moveTo(px0 + c.a * F.k + r, F.slot[i]); ctx.arc(px0 + c.a * F.k, F.slot[i], r, 0, TAU); ctx.clip();
      const gr = ctx.createLinearGradient(xx - 36, 0, xx, 0); gr.addColorStop(0, 'rgba(197,219,172,0)'); gr.addColorStop(1, 'rgba(197,219,172,.13)');
      ctx.fillStyle = gr; ctx.fillRect(xx - 36, F.slot[i] - r - 4, 36, 2 * r + 8); ctx.restore();
    }
    if (rej && fade > 0) { // strike through the rejected pair
      const r = c.g2.ra * F.k * .55, x1 = F.sx - 4, x2 = F.sx + c.w * F.k + 4, kk = eo((T - JUD[i] - .35) / .35);
      seg(x1, F.slot[i] + r, x1 + (x2 - x1) * kk, F.slot[i] - r, `rgba(238,242,240,${(.55 * fade).toFixed(3)})`);
    }
    const lab = CT[i], st = done ? (c.ok ? 'pass' : 'fail') : '';
    if (lab.e.dataset.st !== st) { lab.e.dataset.st = st; lab.e.lastChild.textContent = done ? (phone ? c.sw : c.why) : ''; }
    const nm = phone ? c.s : c.n; if (lab.e.firstChild.textContent !== nm) lab.e.firstChild.textContent = nm;
  });
}
function draw(T, now) {
  const t = SKT(T);
  state(Math.max(0, t)); const c = cur;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  ctx.drawImage(grid, 0, 0, W, H);
  drawFan(T, now);
  if (t <= 0) return;
  ctx.globalCompositeOperation = 'lighter';
  const st3 = t >= TM, teethP1 = eo((t - TM) / .9), teethP2 = eo((t - TM - .2) / 1.0);
  const wP = wobOf(W_PIN, t), wG = wobOf(W_GEAR, t), wC = wobOf(W_CL, t), wL = wobOf(W_LOA, t), sk = sm((t - .4) / .7);
  if (wC > .02) strandLine(c.px - 40, c.py, c.gx + 50, c.gy, wC, 1 - wC, .5 * sk, eo((t - .3) / .8), now, 1);
  else chain(AL + M, Y(0), AL + AW - M, Y(0), .2);
  if (st3 && teethP2 > .4) { ctx.globalCompositeOperation = 'source-over'; ctx.save(); ctx.setLineDash([16, 4, 2, 4]); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(238,242,240,.24)';
    ctx.beginPath(); ctx.arc(X(0), Y(0), G1.rp * s, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(X(A), Y(0), G2.rp * s, 0, TAU); ctx.stroke();
    ctx.setLineDash([1, 5]); ctx.strokeStyle = `rgba(238,242,240,${(.3 * eo((t - TM - .7) / .8)).toFixed(3)})`; for (const [cx, g] of [[0, G1], [A, G2]]) for (const r of [g.rb, g.rf]) { ctx.beginPath(); ctx.arc(X(cx), Y(0), r * s, 0, TAU); ctx.stroke(); }
    ctx.restore(); ctx.globalCompositeOperation = 'lighter'; }
  else {
    const pcA = st3 ? .9 - .55 * teethP1 : .9;
    strandCircle(c.px, c.py, c.rp, wP, 1 - wP, pcA * sk, eo((t - .3) / .9), now, .3);
    strandCircle(c.gx, c.gy, c.rg, wG, 1 - wG, pcA * sk, eo((t - .5) / 1.1), now, 2.1);
  }
  const an = c.an, ldx = -Math.sin(an), ldy = Math.cos(an), LL = phone ? 34 : 44;
  strandLine(c.pp[0] - ldx * LL, c.pp[1] - ldy * LL, c.pp[0] + ldx * LL, c.pp[1] + ldy * LL, wL, 1 - wL, .5 * sk, eo((t - .9) / .8), now, 5);
  ctx.globalCompositeOperation = 'source-over';
  const dimC = 'rgba(238,242,240,.5)';
  if (t >= 4.6) { const a = eo((t - 4.6) / .5) * .35; seg(X(22), Y(-30), X(22), Y(30), `rgba(238,242,240,${a})`);
    ctx.strokeStyle = `rgba(197,219,172,${a * 2})`; ctx.beginPath(); ctx.arc(X(22), Y(0), 15 * s, PI / 2, PI / 2 + an * eo((t - 4.6) / .5)); ctx.stroke(); }
  if (t >= 1.6) { const a = eo((t - 1.6) / .4), x = X(c.px), y = Y(c.py); ctx.strokeStyle = `rgba(197,219,172,${.9 * a})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x + 7, y); ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 7); ctx.stroke(); ctx.strokeRect(x - 3.5, y - 3.5, 7, 7); }
  if (t >= 2.2) { const x = X(c.gx), y = Y(c.gy); seg(x - 7, y, x + 7, y, dimC); seg(x, y - 7, x, y + 7, dimC); }
  if (t >= 2.8) { const a = eo((t - 2.8) / .45), r = c.rp * s, cx = X(c.px), cy = Y(c.py), ux = Math.cos(DIA), uy = Math.sin(DIA);
    const cc = `rgba(238,242,240,${.55 * a})`; seg(cx - ux * r, cy - uy * r, cx + ux * (r + 9 * s), cy + uy * (r + 9 * s), cc);
    seg(cx + ux * (r + 9 * s), cy + uy * (r + 9 * s), cx + ux * (r + 9 * s) - 5 * s, cy + uy * (r + 9 * s), cc);
    arrow(cx + ux * r, cy + uy * r, ux, uy, cc); arrow(cx - ux * r, cy - uy * r, -ux, -uy, cc); }
  if (t >= 4.0) { const a = eo((t - 4.0) / .45), cc = `rgba(238,242,240,${.55 * a})`, yy = Y(phone ? 36 : 40), x1 = X(c.px), x2 = X(c.gx);
    seg(x1, Y(c.py) + 4, x1, yy + 6, `rgba(238,242,240,${.25 * a})`); seg(x2, Y(c.gy) + 4, x2, yy + 6, `rgba(238,242,240,${.25 * a})`);
    seg(x1, yy, x2, yy, cc); arrow(x1, yy, -1, 0, cc); arrow(x2, yy, 1, 0, cc);
    if (t >= 4.25) { const ux = Math.cos(REF), uy = Math.sin(REF), r = c.rg * s, gx = X(c.gx), gy = Y(c.gy), b = `rgba(238,242,240,${.4 * eo((t - 4.25) / .4)})`;
      seg(gx + ux * r, gy + uy * r, gx + ux * (r + 7 * s), gy + uy * (r + 7 * s), b); seg(gx + ux * (r + 7 * s), gy + uy * (r + 7 * s), gx + ux * (r + 7 * s) - 4 * s, gy + uy * (r + 7 * s), b); arrow(gx + ux * r, gy + uy * r, -ux, -uy, b); } }
  for (let i = 0; i < CN.length; i++) { const k = (t - CN[i].t) / .7; if (k < 0 || k > 1 || RM) continue;
    const at = [[c.px, c.py], [-31, 0], [c.px + c.rp * Math.cos(DIA), c.py + c.rp * Math.sin(DIA)], c.pp, [44, phone ? 36 : 40], [22, 0]][i];
    const r = 4 + 20 * eo(k); ctx.strokeStyle = `rgba(197,219,172,${(1 - k) * .8})`; ctx.lineWidth = 1; ctx.strokeRect(X(at[0]) - r, Y(at[1]) - r, 2 * r, 2 * r); }
  let r1 = 0;
  if (st3) {
    const k = meshK(t); r1 = k >= 40 ? 0 : k * STEP;
    const fill = sm((t - TV) / 1.2) * .07;
    if (r1 === 0 && teethP1 >= 1 && teethP2 >= 1) {
      if (!teethC) { teethC = D.createElement('canvas'); teethC.width = cv.width; teethC.height = cv.height; const g = teethC.getContext('2d'); g.scale(dpr, dpr);
        ctx = g; tooth(O1, 0, 0, 1, 0); tooth(O2, A, g2rot(0), 1, 0); ctx = ctx0; }
      if (fill > 0) for (const [o, cx, rt] of [[O1, 0, 0], [O2, A, g2rot(0)]]) { ctx.save(); ctx.translate(X(cx), Y(0)); ctx.rotate(rt); ctx.scale(s, s); ctx.fillStyle = `rgba(197,219,172,${fill.toFixed(3)})`; ctx.fill(o.p); ctx.restore(); }
      ctx.drawImage(teethC, 0, 0, W, H);
    } else { tooth(O1, 0, r1, teethP1, fill); tooth(O2, A, g2rot(r1), teethP2, fill); }
  }
  if (t >= TJ) {
    if (!hatch) while (!hatchStep());
    const k = clamp((t - TJ - .1) / 1.5), x0 = X(-G1.ra - 2), x1 = Math.min(W, X(A + G2.ra + 3));
    scanX = x0 + (x1 - x0) * (1 - Math.pow(1 - k, 2));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, scanX, H); ctx.clip(); ctx.drawImage(hatch, 0, 0, W, H); ctx.restore();
    if (k < 1 && !RM) { const g = ctx.createLinearGradient(scanX - 70, 0, scanX, 0); g.addColorStop(0, 'rgba(197,219,172,0)'); g.addColorStop(1, `rgba(197,219,172,${(.07 * (1 - k)).toFixed(3)})`);
      ctx.save(); ctx.beginPath(); ctx.arc(X(0), Y(0), G1.ra * s, 0, TAU); ctx.moveTo(X(A) + G2.ra * s, Y(0)); ctx.arc(X(A), Y(0), G2.ra * s, 0, TAU); ctx.clip();
      ctx.fillStyle = g; ctx.fillRect(scanX - 70, AT, 70, AH); ctx.restore(); }
    if (t >= 9.6) { const a = eo((t - 9.6) / .4), rx = G1.rf * Math.cos(G1.pa * 3 + beta(G1, G1.rb)), ry = G1.rf * Math.sin(G1.pa * 3 + beta(G1, G1.rb));
      const [lx, ly] = phone ? [-20, 47] : [-24, 53];
      seg(X(rx), Y(ry), X(lx) - 2, Y(ly), `rgba(197,219,172,${.6 * a})`); ctx.fillStyle = `rgba(197,219,172,${a})`; ctx.fillRect(X(rx) - 2, Y(ry) - 2, 4, 4); }
    if (t >= 10.1) { const a = eo((t - 10.1) / .4), [lx, ly] = phone ? [-22, -41] : [16, -45];
      seg(X(22), Y(0), X(22), Y(ly), `rgba(197,219,172,${.6 * a})`); seg(X(22), Y(ly), X(lx) + 4, Y(ly), `rgba(197,219,172,${.6 * a})`); ctx.fillStyle = `rgba(197,219,172,${a})`; ctx.fillRect(X(22) - 2, Y(0) - 2, 4, 4); }
  }
  if (t >= TV) { const a = eo((t - TV) / .8);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 30; i++) { const u = ((i * .6180339 + now * .06) % 1), v = (u - .5) * 2 * LL, x = X(22 + ldx * v), y = Y(ldy * v);
      const f = 1 - Math.abs(u - .5) * 2, sz = i % 5 ? 2 : 3; ctx.fillStyle = `rgba(214,232,194,${(a * (.15 + .85 * f * f)).toFixed(3)})`; ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz); }
    ctx.globalCompositeOperation = 'source-over';
    // calibrate: the loop back to the requirements stays dashed and open (nothing built)
    const ca = eo((t - TV - .4) / .9);
    if (ca > 0) { // the open return path to the requirements: dashed, it never closes (nothing built)
      const ey = AT + AH - (phone ? 20 : 26), x0 = Math.min(X(A * .5), AL + AW - M), x1 = AL + M + (phone ? 232 : 250);
      ctx.save(); ctx.setLineDash([3, 6]); ctx.lineDashOffset = RM ? 0 : -now * 10; ctx.strokeStyle = `rgba(197,219,172,${(.5 * ca).toFixed(3)})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x0, ey); ctx.lineTo(x0 + (x1 - x0) * ca, ey); ctx.stroke(); ctx.restore();
      ctx.strokeStyle = `rgba(197,219,172,${(.6 * ca).toFixed(3)})`; ctx.strokeRect(x0 - 3, ey - 3, 6, 6); }
  }
}
const meshK = t => clamp(Math.floor((t - TS) / .06), 0, 40);
function tooth(o, cx, rot, pr, fill) {
  if (pr <= 0) return;
  ctx.save(); ctx.translate(X(cx), Y(0)); ctx.rotate(rot); ctx.lineJoin = 'round';
  if (fill > 0) { ctx.save(); ctx.scale(s, s); ctx.fillStyle = `rgba(197,219,172,${fill.toFixed(3)})`; ctx.fill(o.p); ctx.restore(); }
  if (pr < 1) ctx.setLineDash([o.len * pr, o.len]);
  for (let k = 0; k < 4; k++) {
    const sc = s * (1 - k * (cx ? .006 : .016)); ctx.save(); ctx.scale(sc, sc);
    ctx.lineWidth = (k ? .7 : 1.1) / sc; ctx.strokeStyle = `rgba(197,219,172,${k ? .34 / k : .95})`; ctx.stroke(o.p); ctx.restore();
  }
  ctx.restore();
}

/* ---------- title block, readouts, ruler ---------- */
let lastSt = -1, lastLine = '', lastRO = '';
const LINE = [
  'A spur gear pair: 20 N·m at the pinion, 600 rpm, ratio 3:1, Brinell 300 steel. A language model only parses the request into these numbers. It judges nothing.',
  'Candidates are generated backwards from the goal: 66 module, tooth and face combinations, smallest module first. Each one is judged as it comes.',
  '', '', 'Deterministic checks with tests decide: Lewis bending with the Barth factor at the tooth root, Hertz contact at the pitch point, contact ratio.',
  'The first pair to pass, smallest module then fewest teeth, is kept and written out as DXF and STEP files.'];
function ui(T) {
  const t = SKT(T), si = stageAt(T);
  if (si !== lastSt) { lastSt = si; tbNum.textContent = String(si + 1).padStart(2, '0'); tbName.textContent = ST[si].n; tb.classList.toggle('is-verdict', si === 5); }
  let line = LINE[si], dof = '—';
  if (si === 1) { const j = JUD.filter(x => T >= x + .35).length; if (j) line = j < 4 ? `${C.slice(0, j).map(c => c.s).join(', ')} rejected: ${C[j - 1].why.slice(2).toLowerCase()} fails at its widest face.` : '22 / 66 passes Lewis bending, Hertz contact and contact ratio: the first pair to pass. It is kept.'; }
  if (t >= 0 && si >= 2) { dof = 7; if (si === 2) line = 'The kept pair as a constrained sketch: seven degrees of freedom to remove.'; for (const c of CN) if (t >= c.t) { dof = c.dof; if (si === 2) line = c.s; } }
  if (si === 3) { const k = meshK(t); line = k >= 40 ? 'Meshed at a = 88 mm over one pitch in 40 steps: the outlines never overlap.' : `Involute teeth, m 2, 20°. Meshing over one pitch: step ${String(k).padStart(2, '0')} of 40.`; }
  const mk = si >= 3 ? meshK(t) : -1;
  const ro = `${si}|${dof}|${mk}`;
  if (ro !== lastRO) { lastRO = ro;
    for (const e of RO) { const f = e.dataset.ro;
      e.textContent = f === 'st' ? `${String(si + 1).padStart(2, '0')} / 06` : f === 'dof' ? String(dof) : (mk < 0 ? '— / 40' : `${String(mk).padStart(2, '0')} / 40`);
      if (f === 'dof') e.classList.toggle('is-zero', dof === 0); if (f === 'mesh') e.classList.toggle('is-zero', mk >= 40);
      if (f !== 'st') e.parentElement.classList.toggle('is-unset', f === 'dof' ? dof === '—' : mk < 0); } }
  for (const li of CK) { const on = t >= +li.dataset.on; if (on !== (li._on || false)) { li._on = on; li.classList.toggle('on', on); } }
  if (line !== lastLine) { lastLine = line; tbLine.textContent = line; }
  const p = clamp(T / T_END); ruler.style.setProperty('--p', p.toFixed(4));
  if (!dragging) rng.value = Math.round(p * 1000);
  rng.setAttribute('aria-valuetext', `Stage ${si + 1} of 6, ${ST[si].n}`);
  const atEnd = T >= T_END - .01 && hold >= T_END;
  if (bNext._end !== atEnd) { bNext._end = atEnd; bNext.classList.toggle('is-replay', atEnd); bNext.setAttribute('aria-label', atEnd ? 'Replay from the start' : 'Next step'); }
  bPrev.disabled = T < .05;
}

/* ---------- clock: autoplay once, hold; manual steps play their stage and hold ---------- */
const Q = new URLSearchParams(location.search);
let raf = 0, last = 0, lastDraw = 0, settleAt = 0, visible = true, hold = T_END, dragging = false;
const SETTLE = 2400;   // after a stage settles, strands drift this long (ms), then the frame holds still
function frame(now) {
  raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!RM && T < hold) { T = Math.min(hold, T + dt); settleAt = now; }
  const still = now - settleAt > SETTLE;
  if (now - lastDraw >= 31 || still) { render(now / 1000); lastDraw = now; }   // about 30 fps
  if (!RM && visible && !D.hidden && !still) raf = requestAnimationFrame(frame);
}
function render(nowS) { if (!grid) return; draw(T, RM ? 0 : nowS); ui(T); placeAll(false); }
function kick() { if (!raf && !RM && visible && !D.hidden) { last = settleAt = performance.now(); raf = requestAnimationFrame(frame); } else if (RM) render(0); }
function say(i) { if (LIVE) LIVE.textContent = `Stage ${i + 1} of 6, ${ST[i].n}` + (i === 5 ? ': 22 / 66 kept, every check passes.' : '.'); }
function go(dir) {
  let si = stageAt(T);
  if (dir > 0 && T >= T_END - .01) { T = 0; hold = T_END; say(0); kick(); return; }   // → on the held verdict replays
  let ni = clamp(si + dir, 0, 5);
  if (dir < 0 && T - ST[si].t > 1.2 && hold <= T + .01) ni = si;               // ← first rewinds the current stage
  const end = ni < 5 ? ST[ni + 1].t - .001 : T_END; say(ni);
  if (RM) { T = end; hold = end; render(0); return; }
  T = ST[ni].t + .001; hold = end; kick();
}
tb.querySelectorAll('.sq').forEach(b => b.addEventListener('click', () => go(+b.dataset.dir)));
// ruler scrub: pointer or touch drags, keys step stages
rng.addEventListener('input', () => { dragging = true; T = rng.value / 1000 * T_END; hold = T; render(performance.now() / 1000); kick(); });
rng.addEventListener('change', () => { dragging = false; say(stageAt(T)); });
rng.addEventListener('pointerup', () => { dragging = false; });
rng.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); go(1); }
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); go(-1); }
  else if (e.key === 'Home') { e.preventDefault(); T = 0; hold = 0; kick(); render(0); }
  else if (e.key === 'End') { e.preventDefault(); T = T_END; hold = T_END; kick(); render(0); }
});
// arrow keys anywhere on the hero (and on the page while the hero is in view, nothing else focused)
D.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.target === rng) return;
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const tgt = e.target, inHero = hero.contains(tgt), free = tgt === D.body || tgt === D.documentElement;
  if (!(inHero || (free && visible))) return;
  if (tgt.closest && tgt.closest('input,textarea,select,[contenteditable]')) return;
  e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1);
});
new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }, { threshold: 0 }).observe(art);
D.addEventListener('visibilitychange', () => { if (!D.hidden) kick(); });
let rz = 0, lw = 0, lh = 0;
const relayout = () => { clearTimeout(rz); rz = setTimeout(() => { const r = art.getBoundingClientRect(); if (Math.round(r.width) === W && Math.round(r.height) === H) return; lw = innerWidth; layout(); render(performance.now() / 1000); kick(); }, 120); };
if (window.ResizeObserver) new ResizeObserver(relayout).observe(art); else addEventListener('resize', relayout);
if (RM) T = T_END;
if (Q.has('t')) { T = +Q.get('t'); hold = Q.has('hold') ? T : T_END; }
const start = () => { lw = innerWidth; layout(); render(performance.now() / 1000); kick(); };
D.fonts && D.fonts.ready ? D.fonts.ready.then(start) : start();
})();
