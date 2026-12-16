/* Plate 01: the gear screen's four real candidates, drawn live on a canvas as meshing, turning gear pairs.
   Candidates and checks are the gear screen's own record on its test input (20 N·m, 600 rpm, ratio 3, HB 300,
   design factor 3; bending limit 123 MPa; Hertz needs 3; contact ratio needs 1.2), same data as assets/hero.js:
     17/51 m 1.25  bending 290 MPa > 123            fails Lewis bending
     28/84 m 1.5   bending 95 ok;  Hertz 2.09 < 3   fails Hertz contact
     20/60 m 2     bending 60 ok;  Hertz 2.58 < 3   fails Hertz contact
     22/66 m 2     bending 54 ok;  Hertz 3.07 >= 3; contact ratio 1.69  first to pass, kept; a = 88 mm
   Geometry (20 degree involute teeth, centre distance, contact ratio) is computed here by the standard formulas.
   Every word is DOM. Reduced motion: the finished kept pair, still. */
(() => {
'use strict';
const D = document, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero = D.querySelector('.pb-hero'); if (!hero) return;
const cv = hero.querySelector('.pb-cv'), ctx = cv.getContext('2d'); if (!ctx) return;
const LB = hero.querySelector('.pb-labels'), tagEl = D.getElementById('pb-tag'), noteEl = D.getElementById('pb-note');
const BIG = hero.querySelector('.pz-big'), bA = hero.querySelector('.pz-a'), bB = hero.querySelector('.pz-b'), bI = hero.querySelector('.pz-i'), bV = hero.querySelector('.pz-v'), bS = hero.querySelector('.pz-s');
const bPrev = hero.querySelector('[data-dir="-1"]'), bNext = hero.querySelector('[data-dir="1"]');
const chips = [...hero.querySelectorAll('.pb-chip')];
const CK = {}; hero.querySelectorAll('.pb-ck').forEach(e => CK[e.dataset.k] = { root: e, v: e.querySelector('.pb-ck-v'), s: e.querySelector('.pb-ck-s') });
const PI = Math.PI, TAU = 2 * PI, PA = 20 * PI / 180;
const inv = a => Math.tan(a) - a;
const geo = (z, m) => { const rp = m * z / 2; return { z, m, rp, rb: rp * Math.cos(PA), ra: rp + m, rf: rp - 1.25 * m, half: PI / (2 * z) + inv(PA), pa: TAU / z }; };
const beta = (g, r) => g.half - inv(Math.acos(g.rb / Math.max(r, g.rb)));
function outline(g, N = 8) {
  const pts = []; const r0 = Math.max(g.rb, g.rf);
  const put = (r, a) => pts.push([r * Math.cos(a), r * Math.sin(a)]);
  for (let i = 0; i < g.z; i++) {
    const c = i * g.pa, bR = beta(g, r0), bT = beta(g, g.ra);
    for (let k = 0; k <= 2; k++) put(g.rf, c - g.pa / 2 + (g.pa / 2 - bR) * k / 2);
    if (g.rf < g.rb) put(g.rf, c - bR);
    for (let k = 0; k <= N; k++) { const r = r0 + (g.ra - r0) * k / N; put(r, c - beta(g, r)); }
    for (let k = 1; k < 3; k++) put(g.ra, c - bT + 2 * bT * k / 3);
    for (let k = N; k >= 0; k--) { const r = r0 + (g.ra - r0) * k / N; put(r, c + beta(g, r)); }
    if (g.rf < g.rb) put(g.rf, c + bR);
    for (let k = 1; k <= 2; k++) put(g.rf, c + bR + (g.pa / 2 - bR) * k / 2);
  }
  const per = pts.length / g.z; pts.push(pts[0]);
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, len: cum[cum.length - 1], per };
}
// the four candidates, in the order the screen tries them
const C = [
  { z: 17, m: 1.25, bend: 290, hz: null, bad: 'lewis', word: 'Rejected', note: 'Pinion bending stress 290 MPa against a 123 MPa limit: it fails Lewis bending. Struck.' },
  { z: 28, m: 1.5, bend: 95, hz: 2.09, bad: 'hertz', word: 'Rejected', note: 'Bending passes at 95 MPa, but Hertz contact scores 2.09 where 3 is needed. Struck.' },
  { z: 20, m: 2, bend: 60, hz: 2.58, bad: 'hertz', word: 'Rejected', note: 'Bending passes at 60 MPa, but Hertz contact scores 2.58 where 3 is needed. Struck.' },
  { z: 22, m: 2, bend: 54, hz: 3.07, bad: null, word: 'Kept', note: 'The first pair to pass Lewis bending, Hertz contact and contact ratio, so it is kept. Calculated only; nothing is built.' }];
const BEND_LIM = 123, HZ_NEED = 3, CR_NEED = 1.2;
C.forEach(c => {
  c.g1 = geo(c.z, c.m); c.g2 = geo(c.z * 3, c.m); c.o1 = outline(c.g1); c.o2 = outline(c.g2);
  c.a = c.g1.rp + c.g2.rp; c.ext = c.g1.ra + c.a + c.g2.ra;
  const sp = Math.sin(PA), cp = Math.cos(PA);   // contact ratio of the standard spur pair
  c.cr = (Math.sqrt(c.g1.ra ** 2 - c.g1.rb ** 2) + Math.sqrt(c.g2.ra ** 2 - c.g2.rb ** 2) - c.a * sp) / (PI * c.m * cp);
  c.base2 = PI + c.g2.pa / 2;
});
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const eo = x => 1 - Math.pow(1 - clamp(x), 3), io = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const wrap = a => ((a + PI) % TAU + TAU) % TAU - PI;

let W = 0, H = 0, dpr = 1, phone = false;
function layout() {
  const r = cv.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); phone = W < 520;
}
const INK = '238,242,240', ACC = '197,219,172';
let scr = 0, scrT = 0, cur = RM ? 3 : 0, e = RM ? 9 : 2.4, speed = 1, theta = 0, user = RM; const visited = [false, false, false, false];
visited[cur] = true;

function fit(c) {
  const padX = phone ? 12 : 32, top = phone ? 34 : 44, bot = phone ? 36 : 62; // desktop: a label row under the gears, then the hint
  const s = Math.min((W - 2 * padX) / c.ext, (H - top - bot - 28) / (2 * c.g2.ra));
  const cy = top + 28 + (H - top - bot - 28) / 2;
  const x0 = (W - c.ext * s) / 2 + c.g1.ra * s;
  return { s, cy, x0 };
}
function poly(o, cx, cy, rot, sc, p) {
  const L = o.len * clamp(p); if (L <= 0) return;
  const cr = Math.cos(rot), sr = Math.sin(rot), X = q => cx + (q[0] * cr - q[1] * sr) * sc, Y = q => cy + (q[0] * sr + q[1] * cr) * sc;
  ctx.beginPath(); ctx.moveTo(X(o.pts[0]), Y(o.pts[0]));
  for (let i = 1; i < o.pts.length; i++) {
    if (o.cum[i] <= L) ctx.lineTo(X(o.pts[i]), Y(o.pts[i]));
    else { const f = (L - o.cum[i - 1]) / (o.cum[i] - o.cum[i - 1]); ctx.lineTo(X(o.pts[i - 1]) + (X(o.pts[i]) - X(o.pts[i - 1])) * f, Y(o.pts[i - 1]) + (Y(o.pts[i]) - Y(o.pts[i - 1])) * f); break; }
  }
  ctx.stroke();
}
function teeth(o, g, cx, cy, rot, sc, face) { // strokes the teeth now in mesh
  const cr = Math.cos(rot), sr = Math.sin(rot);
  ctx.beginPath();
  for (let i = 0; i < g.z; i++) {
    if (Math.abs(wrap(rot + i * g.pa - face)) > g.pa * .95) continue;
    for (let k = 0; k <= o.per; k++) { const q = o.pts[i * o.per + k]; const x = cx + (q[0] * cr - q[1] * sr) * sc, y = cy + (q[0] * sr + q[1] * cr) * sc; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  }
  ctx.stroke();
}
function ring(cx, cy, r, p, a0) { if (p <= 0 || r <= 0) return; ctx.beginPath(); ctx.arc(cx, cy, r, a0, a0 + TAU * clamp(p)); ctx.stroke(); }

const LBS = [];
function mk(cls) { const el = D.createElement('span'); el.className = 'pb-lb ' + (cls || ''); LB.appendChild(el); LBS.push(el); return el; }
const lPin = mk(), lGear = mk(), lA = mk('pb-lb-a');
const LW = { p: 180, g: 180, a: 100 };
const measure = () => { LW.p = lPin.offsetWidth; LW.g = lGear.offsetWidth; LW.a = lA.offsetWidth; };
const place = (el, x, y, op) => { el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; el.style.opacity = op; };

function draw() {
  const c = C[cur], F = fit(c), s = F.s, rej = !!c.bad;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const tr = eo(e / .9), close = eo((e - .35) / .8), spread = (1 - close) * c.ext * .22 * s;
  const c1 = [F.x0 - spread / 2, F.cy], c2 = [F.x0 + c.a * s + spread / 2, F.cy];
  const th = theta + scr, rot1 = th, rot2 = c.base2 - th / 3;
  const dim = rej && e > 2.2 ? .62 : 1;
  const rg = eo((e - .15) / 1);
  const eng = (cx, cy, g, step, rIn, a) => { const n = Math.floor((g.rf - 1.2 - rIn) / step); for (let i = 0; i <= n; i++) { ctx.strokeStyle = `rgba(${INK},${a * dim * (i % 5 === 0 ? 1.8 : 1)})`; ring(cx, cy, (rIn + i * step) * s, clamp(rg * 1.5 - i / n * .5), -PI / 2 + i * .21); } };
  ctx.lineWidth = .8;
  eng(c1[0], c1[1], c.g1, c.m * .45, c.m * 2.5, .17); eng(c2[0], c2[1], c.g2, c.m * .75, c.m * 6, .14);
  ctx.lineWidth = 1.5; ctx.strokeStyle = `rgba(${INK},${.92 * dim})`;
  poly(c.o1, c1[0], c1[1], rot1, s, tr * 1.25); poly(c.o2, c2[0], c2[1], rot2, s, tr * 1.25 - .25);
  const cp = clamp((e - .6) / .8);
  if (cp > 0) {
    ctx.lineWidth = 1.1; ctx.setLineDash([3, 5]); ctx.strokeStyle = `rgba(${ACC},${.85 * dim})`;
    ring(c1[0], c1[1], c.g1.rp * s, eo(cp), -PI / 2); ring(c2[0], c2[1], c.g2.rp * s, eo(cp), -PI / 2); ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(${INK},${.5 * dim})`; ctx.lineWidth = 1;
    const ticks = (cx, cy, g, rot) => { ctx.beginPath(); for (let i = 0; i < g.z; i++) { const a = rot + i * g.pa + g.pa / 2; ctx.moveTo(cx + Math.cos(a) * (g.rp * s - 5), cy + Math.sin(a) * (g.rp * s - 5)); ctx.lineTo(cx + Math.cos(a) * (g.rp * s + 5), cy + Math.sin(a) * (g.rp * s + 5)); } ctx.stroke(); };
    ticks(c1[0], c1[1], c.g1, rot1); ticks(c2[0], c2[1], c.g2, rot2);
    ctx.strokeStyle = `rgba(${INK},${.8 * dim})`; ctx.lineWidth = 1.5;
    for (const [cx, cy, g, rot] of [[c1[0], c1[1], c.g1, rot1], [c2[0], c2[1], c.g2, rot2]]) { ctx.beginPath(); ctx.moveTo(cx + Math.cos(rot) * g.rf * s * .3, cy + Math.sin(rot) * g.rf * s * .3); ctx.lineTo(cx + Math.cos(rot) * g.rf * s * .78, cy + Math.sin(rot) * g.rf * s * .78); ctx.stroke(); }
    ctx.strokeStyle = `rgba(${ACC},.9)`; ctx.lineWidth = 1; for (const q of [c1, c2]) { ctx.beginPath(); ctx.moveTo(q[0] - 9, q[1]); ctx.lineTo(q[0] + 9, q[1]); ctx.moveTo(q[0], q[1] - 9); ctx.lineTo(q[0], q[1] + 9); ctx.stroke(); }
  }
  if (close > .9) {
    ctx.lineWidth = 2.6; ctx.strokeStyle = rej ? `rgba(${INK},1)` : `rgba(${ACC},1)`;
    teeth(c.o1, c.g1, c1[0], c1[1], rot1, s, 0); teeth(c.o2, c.g2, c2[0], c2[1], rot2, s, PI);
  }
  const dp = clamp((e - .9) / .7), y = F.cy - c.g2.ra * s - (phone ? 14 : 22);
  if (dp > 0) {
    ctx.strokeStyle = `rgba(${ACC},.95)`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(c1[0], c1[1] - 12); ctx.lineTo(c1[0], y - 8); ctx.moveTo(c2[0], c2[1] - 12); ctx.lineTo(c2[0], y - 8); ctx.stroke();
    const xm = c1[0] + (c2[0] - c1[0]) * eo(dp); ctx.beginPath(); ctx.moveTo(c1[0], y); ctx.lineTo(xm, y); ctx.stroke();
    for (const x of [c1[0], xm]) { ctx.beginPath(); ctx.moveTo(x - 4, y + 4); ctx.lineTo(x + 4, y - 4); ctx.stroke(); }
  }
  // a rejected pair is not slashed on the canvas: the gears dim, and only its label (the big pair numeral) is engraved out
  // labels sit on one row under both gears, clear of the teeth, each centred under its own gear
  const yl = c2[1] + c.g2.ra * s + 10, xP = clamp(c1[0] - LW.p / 2, 0, W - LW.p);
  const xG = clamp(Math.max(c2[0] - LW.g / 2, xP + LW.p + 18), 0, W - LW.g);
  place(lPin, xP, yl, phone ? 0 : clamp((e - .8) * 3));
  place(lGear, xG, yl, phone ? 0 : clamp((e - .9) * 3));
  place(lA, clamp((c1[0] + c2[0]) / 2 - LW.a / 2, 0, W - LW.a), y - 30, clamp((e - 1.4) * 3));
}
function setText() {
  const c = C[cur];
  lPin.textContent = `Pinion, ${c.z} teeth, m ${c.m}`; lGear.textContent = `Gear, ${c.z * 3} teeth, m ${c.m}`;
  lA.textContent = `a = ${+c.a.toFixed(1)} mm`; measure();
  noteEl.textContent = c.note;
  chips.forEach((b, i) => { if (i === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
}
let lastKey = '';
function readout() {
  const c = C[cur], cnt = clamp((e - 1.2) / 1.1), k = eo(cnt), done = cnt >= 1;
  // the screen runs Lewis, then Hertz, then contact ratio, and stops a candidate at the first check it fails
  const stop = c.bad === 'lewis' ? 'Lewis' : 'Hertz', rej = !!c.bad;
  const rows = [
    ['lewis', Math.round(c.bend * k), `of ${BEND_LIM} MPa`, c.bend <= BEND_LIM],
    ['hertz', c.bad === 'lewis' ? null : (c.hz * k).toFixed(2), `needs ${HZ_NEED}`, c.hz >= HZ_NEED],
    ['cr', rej ? null : (c.cr * k).toFixed(2), `needs ${CR_NEED}`, c.cr >= CR_NEED]];
  const judged = e > 2.3;
  const key = cur + '|' + rows.map(r => r[1]).join() + done + judged;
  if (key === lastKey) return; lastKey = key;
  for (const [id, v, sub, ok] of rows) {
    const x = CK[id], run = v != null;
    x.v.textContent = run ? v : '—';
    x.s.textContent = !run ? (done ? `not run, stopped at ${stop}` : '') : done ? sub + (ok ? ' · passed' : ' · fails') : sub;
    x.root.classList.toggle('is-ok', done && run && ok && !rej); x.root.classList.toggle('is-pass', done && run && ok && rej);
    x.root.classList.toggle('is-no', done && run && !ok); x.root.classList.toggle('is-skip', done && !run);
  }
  if (BIG) {
    bA.textContent = c.z; bB.textContent = c.z * 3; bI.textContent = `Pair ${cur + 1} of 4 tried`;
    bV.textContent = judged ? (rej ? 'Rejected' : 'Kept') : 'Judging';
    bS.textContent = judged ? (rej ? `module ${c.m} · fails ${c.bad === 'lewis' ? 'Lewis bending' : 'Hertz contact'}` : `module ${c.m} · first to pass · a = ${+c.a.toFixed(1)} mm`) : `module ${c.m}`;
    BIG.classList.toggle('is-no', judged && rej); BIG.classList.toggle('is-ok', judged && !rej);
  }
  tagEl.innerHTML = `<span><b>${cur + 1}</b> / 4 · ${c.z} / ${c.z * 3} · module ${c.m}</span><span class="${judged ? (rej ? 'no' : 'ok') : ''}">${judged ? c.word : 'Judging'}</span>`;
  chips.forEach((b, i) => { b.classList.toggle('is-no', visited[i] && !!C[i].bad && (i < cur || (i === cur && judged))); b.classList.toggle('is-ok', visited[i] && !C[i].bad && i === cur && judged); });
}
function ui() { bPrev.disabled = cur === 0; bNext.disabled = cur === 3; }
let last = 0, raf = 0, vis = true;
function frame(t) {
  raf = 0; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
  e += dt * speed;
  if (e > 1) theta += dt * .8 * io(e - 1);
  scr += (scrT - scr) * Math.min(1, dt * 7);
  if (!user && cur < 3 && e > 4.6) go(cur + 1, true);
  draw(); readout();
  if (vis) raf = requestAnimationFrame(frame);
}
function render() { draw(); readout(); ui(); }
function go(i, auto) {
  i = clamp(i, 0, 3); if (i === cur && !auto) return;
  if (!auto) user = true;
  cur = i; visited[i] = true; lastKey = ''; setText(); ui();
  if (RM) { e = 9; render(); return; }
  e = 0; speed = 1.5; if (!raf && vis) { last = performance.now(); raf = requestAnimationFrame(frame); }
}
bNext.addEventListener('click', () => go(cur + 1));
bPrev.addEventListener('click', () => go(cur - 1));
chips.forEach(b => b.addEventListener('click', () => go(+b.dataset.i)));
hero.addEventListener('keydown', ev => { if (!ev.target.closest('.pb-ctl')) return; if (ev.key === 'ArrowRight') bNext.click(); if (ev.key === 'ArrowLeft') bPrev.click(); });
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(); render(); }, 120); });
layout(); setText();
if (RM) { render(); } else {
  speed = .85; render();
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }).observe(hero);
  D.fonts && D.fonts.ready.then(() => { layout(); measure(); });
  last = performance.now(); raf = requestAnimationFrame(frame);
}
if (!RM) { // pointer or touch scrubs the mesh angle; pinion and gear stay locked at 3:1
  const sb = hero.querySelector('.pb-stagebox'); let dragX = null, base = 0;
  sb.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' && ev.buttons === 0) { const r = sb.getBoundingClientRect(); scrT = ((ev.clientX - r.left) / r.width - .5) * PI * 4; } else if (dragX !== null) { scrT = base + (ev.clientX - dragX) / 80; } });
  sb.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse') { dragX = ev.clientX; base = scrT; } });
  const end = () => { dragX = null; }; sb.addEventListener('pointerup', end); sb.addEventListener('pointercancel', end);
}
const links = [...hero.querySelectorAll('.pb-idx a')];
if ('IntersectionObserver' in window && links.length) {
  const map = new Map(); links.forEach(a => { const t = D.querySelector(a.getAttribute('href')); if (t) map.set(t, a); });
  const io3 = new IntersectionObserver(es => es.forEach(en => { const a = map.get(en.target); if (a && en.isIntersecting) { links.forEach(l => l.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true'); } }), { rootMargin: '-45% 0px -50% 0px' });
  map.forEach((a, t) => io3.observe(t));
}
})();
