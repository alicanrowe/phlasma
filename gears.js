/* Home hero, "the pair, solved".
   Real involute spur geometry (module 2, 20 degrees; 22 T pinion, 66 T gear, a = 88 mm) drawn in canvas 2D.
   Story time T runs 0..1: an intro plays on its own to T = .28, then scrolling drives the rest.
   The contact ratio (1.69) is computed from the geometry below, not typed in.
   The tooth-root hatching is illustrative; it is not solver output. All words live in the HTML. */
(function () {
  'use strict';
  var root = document.documentElement, sec = document.querySelector('.gh');
  if (!sec) return;
  var stage = sec.querySelector('.gh-stage'), cv = sec.querySelector('.gh-cv'), ctx = cv.getContext('2d');
  var RM = root.classList.contains('rm');
  var PI = Math.PI, TAU = 2 * PI, PA = 20 * PI / 180, M = 2;
  var ACC = '240,165,58', INK = '241,237,228';
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function win(T, a, b) { return clamp((T - a) / (b - a), 0, 1); }
  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function ec(x) { return x >= 1 ? 1 : 1 - Math.pow(2, -9 * x); }
  function inv(a) { return Math.tan(a) - a; }
  function mod(a, n) { return ((a % n) + n) % n; }

  /* ---- involute gear outline ---- */
  function build(z) {
    var rp = M * z / 2, rb = rp * Math.cos(PA), ra = rp + M, rf = rp - 1.25 * M, r0 = Math.max(rb, rf);
    function psi(r) { return PI / (2 * z) + inv(PA) - inv(Math.acos(Math.min(1, rb / r))); }
    var step = TAU / z, N = 9, p = [], starts = [], rs = [], j, i, k;
    for (j = 0; j <= N; j++) rs.push(r0 + (ra - r0) * j / N);
    var p0 = psi(r0), pa = psi(ra);
    function push(r, a) { p.push(r * Math.cos(a), r * Math.sin(a)); }
    for (i = 0; i < z; i++) {
      var f = i * step; starts.push(p.length / 2);
      if (rf < rb - 1e-6) push(rf, f - p0);
      for (j = 0; j <= N; j++) push(rs[j], f - psi(rs[j]));
      for (k = 1; k < 4; k++) push(ra, f - pa + 2 * pa * k / 4);
      for (j = N; j >= 0; j--) push(rs[j], f + psi(rs[j]));
      if (rf < rb - 1e-6) push(rf, f + p0);
      for (k = 1; k < 4; k++) push(rf, f + p0 + (step - 2 * p0) * k / 4);
    }
    starts.push(p.length / 2);
    return { z: z, rp: rp, rb: rb, ra: ra, rf: rf, p: p, n: p.length / 2, starts: starts, K: PI / (2 * z) + inv(PA), psi: psi };
  }
  var P1 = build(22), P2 = build(66), G1 = build(20), G2 = build(60);
  var A = P1.rp + P2.rp; // 88

  /* contact geometry: line of action and the true contact ratio */
  var U_E = Math.sqrt(P1.ra * P1.ra - P1.rb * P1.rb), TT = A * Math.sin(PA);
  var U_S = TT - Math.sqrt(P2.ra * P2.ra - P2.rb * P2.rb), PB = TAU * P1.rb / P1.z;
  var CR = (U_E - U_S) / PB; // 1.69

  /* ---- layout ---- */
  var S0 = 1, c10 = { x: 0, y: 0 }, FT = { x: 0, y: 0 }, ZM = 2.5, W = 0, H = 0, dpr = 1, S = 1, dang = 0, c1 = { x: 0, y: 0 }, dh = { x: 1, y: 0 }, nh = { x: 0, y: 1 }, mobile = false;
  var gl = {}; [].forEach.call(sec.querySelectorAll('.gl'), function (e) { gl[e.className.split(' ')[1].replace('gl-', '') + (e.dataset.k ? e.dataset.k : '')] = e; });
  var tag = gl.tag;
  function layout() {
    var r = stage.getBoundingClientRect(); W = r.width; H = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    mobile = W < 900;
    var copy = sec.querySelector('.gh-copy').getBoundingClientRect(), pan = sec.querySelector('.gh-panel').getBoundingClientRect();
    var x0, x1, y0, y1;
    if (mobile) { dang = PI / 2; x0 = 8; x1 = W - 8; y0 = copy.bottom - r.top + 6; y1 = pan.top - r.top - 22; }
    else { dang = -0.13; x0 = W * 0.31; x1 = W - 16; y0 = 18; y1 = pan.top - r.top - 20; }
    dh = { x: Math.cos(dang), y: Math.sin(dang) }; nh = { x: -dh.y, y: dh.x };
    var D = P2.ra + 6;
    var pts = [[-P1.ra, -P1.ra, P1.ra, P1.ra], [0, 0, 0, 0]];
    var xs = [], ys = [];
    function addC(cx, cy, rr) { xs.push(cx - rr, cx + rr); ys.push(cy - rr, cy + rr); }
    addC(0, 0, P1.ra); addC(A * dh.x, A * dh.y, P2.ra);
    xs.push(nh.x * D, A * dh.x + nh.x * D); ys.push(nh.y * D, A * dh.y + nh.y * D);
    var bx0 = Math.min.apply(0, xs), bx1 = Math.max.apply(0, xs), by0 = Math.min.apply(0, ys), by1 = Math.max.apply(0, ys);
    var padx = mobile ? 24 : 40, pady = mobile ? 26 : 44;
    S = Math.min((x1 - x0 - padx) / (bx1 - bx0), (y1 - y0 - pady) / (by1 - by0));
    var cxm = mobile ? (x0 + x1) / 2 : x1 - padx / 2 - (bx1 - bx0) * S / 2, cym = (y0 + y1) / 2;
    c1 = { x: cxm - (bx0 + bx1) / 2 * S, y: cym - (by0 + by1) / 2 * S };
    S0 = S; c10 = { x: c1.x, y: c1.y };
    ZM = mobile ? 1.22 : 2.0;
    FT = mobile ? { x: W / 2, y: y0 + (y1 - y0) * .42 } : { x: x0 + (x1 - x0) * .72, y: (y0 + y1) / 2 + 40 };
    place();
  }
  function pxOf(u, v) { return { x: c1.x + u * S, y: c1.y + v * S }; }
  function at(ux, uy) { return { x: c1.x + ux * S, y: c1.y + uy * S }; }
  var chipLines = [];
  function put(e, x, y, ax, ay) { if (!e) return; e.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(' + (ax * -100) + '%,' + (ay * -100) + '%)'; }
  function place() {
    var p1 = pxOf(0, 0), c2 = at(A * dh.x, A * dh.y), Pp = at(P1.rp * dh.x, P1.rp * dh.y), i;
    // chips: stacked beside the pinion, away from the mesh
    var rp = P1.ra * S;
    if (mobile) {
      var x = p1.x + rp + 14, y0 = p1.y - 40;
      ['tq', 'rp', 'ra'].forEach(function (k, i) { var e = gl['chip' + k]; put(e, x, y0 + i * 34, 0, 0); });
      put(gl.g1, p1.x + rp + 10, p1.y, 0, .5);
      put(gl.g2, c2.x, c2.y + P2.ra * S + 4, .5, 0);
      var d1 = at(nh.x * (P2.ra + 6) + A * dh.x * .5, nh.y * (P2.ra + 6) + A * dh.y * .5);
      put(gl.dim, d1.x - 12, d1.y, .5, .5); gl.dim.style.transform += ' rotate(-90deg)';
      put(gl.ghost, 14, c2.y + P2.ra * S * .62, 0, 0);
    } else {
      var xx = p1.x - rp - 48;
      ['tq', 'rp', 'ra'].forEach(function (k, i) { put(gl['chip' + k], xx, p1.y - 56 + i * 44, 1, 0); });
      put(gl.g1, p1.x + nh.x * (rp + 10), p1.y + nh.y * (rp + 10), .5, 0);
      put(gl.g2, c2.x - nh.x * (P2.ra * S + 10), c2.y - nh.y * (P2.ra * S + 10), .5, 1);
      var dm = at(nh.x * (P2.ra + 6) + A * dh.x * .5, nh.y * (P2.ra + 6) + A * dh.y * .5);
      put(gl.dim, dm.x, dm.y + 10, .5, 0);
      put(gl.ghost, p1.x - rp - 24, p1.y + rp * .2 + 80, 1, 0);
    }
  }
  var tagAnchor = { x: 0, y: 0 };

  /* ---- drawing ---- */
  function pathGear(g, frac) {
    var n = Math.floor(g.n * frac), p = g.p, i; if (n < 2) return false;
    ctx.moveTo(p[0], p[1]); for (i = 1; i < n; i++) ctx.lineTo(p[2 * i], p[2 * i + 1]);
    if (frac >= 1) ctx.closePath(); return true;
  }
  function stroke(a, w, col) { ctx.strokeStyle = 'rgba(' + (col || INK) + ',' + a + ')'; ctx.lineWidth = w; ctx.stroke(); }
  function gearAt(g, cx, cy, ang, frac, a, hub) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.scale(S, S);
    ctx.beginPath(); if (pathGear(g, frac)) stroke(a, 1.15 / S);
    if (hub && frac >= 1) {
      ctx.beginPath(); ctx.arc(0, 0, g.rp * .14, 0, TAU); stroke(a * .8, 1 / S);
      ctx.beginPath(); ctx.arc(0, 0, g.rp * .07, 0, TAU); stroke(a * .6, 1 / S);
      if (g.z > 40) {
        ctx.beginPath(); ctx.arc(0, 0, g.rf * .86, 0, TAU); stroke(a * .5, 1 / S);
        for (var k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(g.rp * .5 * Math.cos(k * TAU / 5), g.rp * .5 * Math.sin(k * TAU / 5), g.rp * .13, 0, TAU); stroke(a * .6, 1 / S); }
      } else { ctx.beginPath(); ctx.arc(0, 0, g.rf * .72, 0, TAU); stroke(a * .4, 1 / S); }
    }
    ctx.restore();
  }
  function circ(cx, cy, r, frac, a, dash, col, w) {
    if (frac <= 0) return; ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, -PI / 2, -PI / 2 + TAU * frac);
    if (dash) ctx.setLineDash(dash); stroke(a, w || 1, col); ctx.restore();
  }
  function cross(x, y, s, a) { ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x + s, y); ctx.moveTo(x, y - s); ctx.lineTo(x, y + s); stroke(a, 1); }
  function line(a, b, al, w, col, dash) { ctx.save(); if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); stroke(al, w || 1, col); ctx.restore(); }

  var zoomK = 0, rot = 0, last = 0, T = 0, startT = performance.now(), prog = 0, curStage = -1, lastTag = -1;
  var ghostPhase = 0.35;

  function contacts(t) {
    // pinion tooth indices and positions along the line of action u in [U_S, U_E]
    var phi1 = dang + PA, g = { x: 0, y: 0 };
    var T1 = { x: P1.rb * Math.cos(phi1), y: P1.rb * Math.sin(phi1) };
    var T2 = { x: A * dh.x + P2.rb * Math.cos(dang + PI + PA), y: A * dh.y + P2.rb * Math.sin(dang + PI + PA) };
    var L = Math.hypot(T2.x - T1.x, T2.y - T1.y); g = { x: (T2.x - T1.x) / L, y: (T2.y - T1.y) / L };
    var kap = Math.cos(phi1) * g.y - Math.sin(phi1) * g.x > 0 ? 1 : -1;
    return { T1: T1, T2: T2, g: g, kap: kap };
  }
  var CG = null;

  function frame(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    var auto = RM ? 1 : Math.min(.285, (now - startT) / 1000 / 17 * 1.0);
    auto = RM ? 1 : .335 * ease(clamp((now - startT) / 4200, 0, 1));
    prog = RM ? 1 : scrollP();
    T = Math.max(auto, prog);
    var spin = ease(win(T, .27, .38));
    var slow = 1 - .55 * (win(T, .5, .56) - win(T, .64, .68)); // ease the turn a little while stress is read
    if (!RM) rot += dt * 0.55 * spin * slow;
    var t = RM ? 0.37 : rot + prog * 3.0;
    var zk = ease(win(T, .33, .43)) - ease(win(T, .9, .98)); zoomK = zk;
    var Z = 1 + (ZM - 1) * zk, P0 = { x: c10.x + P1.rp * S0 * dh.x, y: c10.y + P1.rp * S0 * dh.y };
    var F = { x: P0.x + (FT.x - P0.x) * zk, y: P0.y + (FT.y - P0.y) * zk };
    S = S0 * Z; c1 = { x: F.x - P1.rp * S * dh.x, y: F.y - P1.rp * S * dh.y };
    draw(T, t);
    uiState(T);
    if (!RM) raf = requestAnimationFrame(frame);
  }
  function scrollP() {
    var r = sec.getBoundingClientRect(), bar = parseFloat(getComputedStyle(root).getPropertyValue('--bar-h')) || 64;
    var tot = r.height - stage.getBoundingClientRect().height;
    return clamp((bar - r.top) / Math.max(1, tot), 0, 1) * 1.0;
  }

  function draw(T, t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    if (!CG) CG = contacts(0);
    var c2 = at(A * dh.x, A * dh.y), p1 = { x: c1.x, y: c1.y };
    var slide = 1 - ease(win(T, .25, .32)), ext = 22 * S * slide;
    var g2c = { x: c2.x + dh.x * ext, y: c2.y + dh.y * ext };
    // construction: centres, centre line, pitch circles
    var cc = ec(win(T, 0, .05));
    cross(p1.x, p1.y, 9 * cc, .6 * cc); cross(c2.x, c2.y, 9 * cc, .6 * cc);
    var cl = ec(win(T, .02, .13));
    var ext1 = { x: p1.x - dh.x * 30, y: p1.y - dh.y * 30 }, ext2 = { x: c2.x + dh.x * (P2.ra * S + 24), y: c2.y + dh.y * (P2.ra * S + 24) };
    var a0 = ext1, b0 = { x: ext1.x + (ext2.x - ext1.x) * cl, y: ext1.y + (ext2.y - ext1.y) * cl };
    line(a0, b0, .35, 1, null, [10, 4, 2, 4]);
    var pc1 = ec(win(T, .01, .1)), pc2 = ec(win(T, .03, .13));
    var settle = 1 - .5 * win(T, .26, .34);
    circ(p1.x, p1.y, P1.rp * S, pc1, .5 * settle, [5, 4]);
    circ(c2.x, c2.y, P2.rp * S, pc2, .5 * settle, [5, 4]);
    var bc = ease(win(T, .3, .4));
    if (bc > 0) { circ(p1.x, p1.y, P1.rb * S, 1, .16 * bc, [1, 4]); circ(c2.x, c2.y, P2.rb * S, 1, .16 * bc, [1, 4]); }
    // dimension a = 88 mm
    var dd = ec(win(T, .12, .22)), D = (P2.ra + 6) * S;
    if (dd > 0) {
      var e1 = { x: p1.x + nh.x * D, y: p1.y + nh.y * D }, e2 = { x: c2.x + nh.x * D, y: c2.y + nh.y * D };
      var m1 = { x: e1.x + (e2.x - e1.x) * dd, y: e1.y + (e2.y - e1.y) * dd };
      line(p1, e1, .22 * dd, 1, null, [2, 3]); line(c2, e2, .22 * dd, 1, null, [2, 3]);
      line(e1, m1, .55, 1);
      [e1, e2].forEach(function (e, k) { if (k === 1 && dd < 1) return; ctx.beginPath(); ctx.moveTo(e.x - nh.x * 0 - dh.x * 0 + nh.x * 5, e.y + nh.y * 5); ctx.lineTo(e.x - nh.x * 5, e.y - nh.y * 5); stroke(.55, 1); });
    }
    // ghost: the rejected 20 / 60 pair (dotted, then struck out and withdrawn)
    var g1 = win(T, .07, .15), g2 = win(T, .09, .17), ga = 1 - ease(win(T, .2, .27));
    if (ga > 0 && g1 > 0) {
      var gc2 = { x: p1.x + dh.x * 80 * S, y: p1.y + dh.y * 80 * S };
      ctx.save(); ctx.setLineDash([2, 3]);
      gearAt(G1, p1.x, p1.y, dang + ghostPhase, ec(g1), .55 * ga, false);
      gearAt(G2, gc2.x, gc2.y, dang + PI - PI / 60 - ghostPhase / 3, ec(g2), .55 * ga, false);
      ctx.restore();
      var xk = ease(win(T, .15, .19));
      if (xk > 0) {
        var gp = at(G1.rp * dh.x, G1.rp * dh.y), s = 9 * xk;
        ctx.save(); ctx.beginPath(); ctx.moveTo(gp.x - s, gp.y - s); ctx.lineTo(gp.x + s, gp.y + s); ctx.moveTo(gp.x + s, gp.y - s); ctx.lineTo(gp.x - s, gp.y + s); stroke(ga, 1.5, ACC); ctx.restore();
      }
    }
    // the kept pair
    var k1 = ec(win(T, .18, .27)), k2 = ec(win(T, .2, .3));
    var eps = CG.kap; // direction of turn
    var rp = eps * t, ang1 = dang + rp, ang2 = dang + PI - PI / 66 - rp / 3;
    var live = k1 > 0.02 ? 1 : 0;
    if (k1 > 0) gearAt(P1, p1.x, p1.y, ang1, k1, .95, true);
    if (k2 > 0) gearAt(P2, g2c.x, g2c.y, ang2, k2, .95, true);
    // contacts on the line of action
    var ph = (U_S) + 0, pts = [], T1 = CG.T1, g = CG.g;
    var kap = CG.kap, alpha1 = 0;
    var base = P1.rb * (P1.K + kap * (eps * t - PA));
    var step = TAU * P1.rb / P1.z, Pper = TAU * P1.rb;
    for (var i = 0; i < P1.z; i++) {
      var raw = base + kap * i * step, w = mod(raw - U_S, Pper) + U_S;
      if (w <= U_E) pts.push({ u: w, i: i });
    }
    var line1 = win(T, .76, .86), lAct = win(T, .74, .8) * (1 - .45 * win(T, .9, .97));
    var P_ = at(CG.T1.x + 0, CG.T1.y + 0);
    function lp(u) { return { x: c1.x + (T1.x + g.x * u) * S, y: c1.y + (T1.y + g.y * u) * S }; }
    var slideDone = slide < .02;
    if (slideDone) {
      // (4) line of action and contact ratio
      if (T > .74) {
        var la = .5 + .5 * lAct;
        line(lp(0), lp(TT), .22 * la * ec(win(T, .74, .82)), 1, null, [3, 4]);
        var sA = lp(U_S), sB = lp(U_E);
        var sb = { x: sA.x + (sB.x - sA.x) * ec(win(T, .76, .86)), y: sA.y + (sB.y - sA.y) * ec(win(T, .76, .86)) };
        line(sA, sb, .95 * la, 2.4, ACC);
        if (line1 > .5) { [sA, sB].forEach(function (e) { ctx.beginPath(); ctx.moveTo(e.x - g.y * 6, e.y + g.x * 6); ctx.lineTo(e.x + g.y * 6, e.y - g.x * 6); stroke(.95 * la, 1.4, ACC); }); }
        // base-pitch ticks
        for (var k = 0; k * PB <= U_E - U_S + 1e-6; k++) { var q = lp(U_S + k * PB); ctx.beginPath(); ctx.arc(q.x, q.y, 2, 0, TAU); stroke(.7 * la * line1, 1, ACC); }
      }
      // (3) Hertz contact patches and (2) Lewis hatching
      var hz = win(T, .62, .68) * (1 - .5 * win(T, .78, .84)), lw = win(T, .48, .54) * (1 - .4 * win(T, .64, .7));
      pts.forEach(function (c) {
        var q = lp(c.u);
        if (lw > 0) hatch(c.i, ang1, p1, lw, c.u);
        if (hz > 0) {
          var nx = -g.y, ny = g.x, hl = 9 * hz;
          ctx.save(); ctx.beginPath(); ctx.moveTo(q.x - nx * hl, q.y - ny * hl); ctx.lineTo(q.x + nx * hl, q.y + ny * hl); stroke(hz, 3.4, ACC);
          ctx.beginPath(); ctx.arc(q.x, q.y, 4 + 5 * hz, 0, TAU); stroke(.45 * hz, 1, ACC); ctx.restore();
        } else if (T > .3) { ctx.beginPath(); ctx.arc(q.x, q.y, 1.6, 0, TAU); stroke(.5, 1); }
      });
      // (1) mesh: one circular pitch, 40 steps, as a ruler on the pitch line above the mesh
      var m1 = win(T, .34, .4) * (1 - win(T, .5, .56));
      if (m1 > 0) {
        var frac = mod(eps * t, TAU / P1.z) / (TAU / P1.z), done = T > .47, Pm = at(P1.rp * dh.x, P1.rp * dh.y), cp = PI * M;
        var up = { x: -nh.x, y: -nh.y }, o0 = 17.5, i2;
        line(Pm, { x: Pm.x + up.x * (o0 - 1) * S, y: Pm.y + up.y * (o0 - 1) * S }, .3 * m1, 1, null, [2, 3]);
        for (i2 = 0; i2 <= 40; i2++) {
          var lit = done || i2 / 40 <= frac, d0 = (o0 + cp * i2 / 40) * S, ln = (i2 % 10 === 0 ? 9 : 5) + (lit ? 2 : 0);
          var q0 = { x: Pm.x + up.x * d0, y: Pm.y + up.y * d0 };
          ctx.beginPath(); ctx.moveTo(q0.x, q0.y); ctx.lineTo(q0.x + dh.x * ln, q0.y + dh.y * ln);
          stroke((lit ? .95 : .4) * m1, 1, lit ? ACC : INK);
        }
        var qa = { x: Pm.x + up.x * o0 * S, y: Pm.y + up.y * o0 * S }, qb = { x: Pm.x + up.x * (o0 + cp) * S, y: Pm.y + up.y * (o0 + cp) * S };
        line(qa, qb, .5 * m1, 1);
      }
    }
    // the cells in the panel follow the same sweep
    cellState((mod(eps * t, TAU / P1.z) / (TAU / P1.z)), T);
    // chips leaders (requirement values): short hairlines into the pinion
    var ch = ec(win(T, .015, .07)) * (mobile ? 1 - ease(win(T, .14, .19)) : 1);
    if (ch > 0 && gl.chiptq) {
      var tg = [p1, { x: p1.x + Math.cos(dang + PI * .8) * P1.rp * S, y: p1.y + Math.sin(dang + PI * .8) * P1.rp * S }, { x: c2.x - dh.x * P2.rp * S * .98, y: c2.y - dh.y * P2.rp * S * .98 }];
      ['tq', 'rp', 'ra'].forEach(function (k, i) {
        var r = gl['chip' + k].getBoundingClientRect(), sr = stage.getBoundingClientRect();
        var fx = mobile ? r.left - sr.left : r.right - sr.left, fy = r.top - sr.top + r.height / 2;
        var tgt = tg[i]; var to = { x: fx + (tgt.x - fx) * ch, y: fy + (tgt.y - fy) * ch };
        if (mobile) line({ x: fx, y: fy }, to, .4 * (mobile ? 1 - ease(win(T, .14, .19)) : 1 - ease(win(T, .3, .34))), 1, null, [2, 3]);
      });
    }
  }

  /* loaded-tooth root: hatching denser toward the root, in the tooth frame */
  function hatch(i, ang1, p1, a, u) {
    var g = P1, s0 = g.starts[i], s1 = g.starts[i + 1], p = g.p, k;
    ctx.save(); ctx.translate(p1.x, p1.y); ctx.rotate(ang1); ctx.scale(S, S);
    ctx.beginPath(); for (k = s0; k < s1; k++) { if (k === s0) ctx.moveTo(p[2 * k], p[2 * k + 1]); else ctx.lineTo(p[2 * k], p[2 * k + 1]); } ctx.closePath(); ctx.clip();
    ctx.rotate(i * TAU / g.z);
    var H0 = (g.ra - g.rf) * .78, N = Math.max(7, Math.min(22, Math.round(H0 * S / 5))), wmax = 3.6;
    ctx.beginPath();
    for (k = 0; k < N; k++) {
      var f = k / (N - 1), x = g.rf + H0 * Math.pow(f, 1.45);
      ctx.moveTo(x - wmax, -wmax); ctx.lineTo(x + wmax, wmax);
    }
    ctx.lineWidth = .9 / S; ctx.strokeStyle = 'rgba(' + ACC + ',' + (.85 * a) + ')'; ctx.stroke();
    ctx.restore();
  }

  /* ---- html state ---- */
  var stages = [
    { t: 0, name: 'Require', txt: '20 N·m at the pinion, 600 rpm, ratio 3:1, Brinell 300 steel. A language model only parsed these numbers. It judges nothing.' },
    { t: .08, name: 'Generate', txt: '66 module, tooth and face candidates are screened, smallest module first. 20 / 60 teeth fails Hertz contact: 2.58, needs 3.' },
    { t: .2, name: 'Keep', txt: 'The first pair to pass is kept: 22 / 66 teeth, module 2, centre distance 88 mm. Hertz load factor 3.07, needs 3.' },
    { t: .34, name: 'Mesh', txt: 'Mesh: the pair is swept through one pitch in 40 steps. No overlap at any step.' },
    { t: .5, name: 'Bending', txt: 'Lewis bending at the root of the loaded tooth: 54 of 123 MPa. The hatching is drawn for this page; it is not solver output.' },
    { t: .64, name: 'Contact', txt: 'Hertz contact: load factor 3.07, needs 3. The 20 / 60 pair gave 2.58 and was rejected.' },
    { t: .78, name: 'Overlap', txt: 'Contact ratio ' + CR.toFixed(2) + ', needs 1.2. Along the line of action one tooth or two share the load.' },
    { t: .9, name: 'Gaps', txt: 'Simulation only, nothing built. These are calculation checks, not load capacity or certification. The tooth outline is the standard involute; the stress hatching is illustrative.' }
  ];
  var tags = [null, null, null,
    ['Check 1 of 4', 'Mesh', 'No overlap', 'Swept through one pitch, 40 steps'],
    ['Check 2 of 4', 'Lewis bending', '54 of 123 MPa', 'At the root of the loaded tooth'],
    ['Check 3 of 4', 'Hertz contact', '3.07, needs 3', '20 / 60 gave 2.58 and was rejected'],
    ['Check 4 of 4', 'Contact ratio', CR.toFixed(2) + ', needs 1.2', 'Computed from the line of action'],
    ['Kept', '22 / 66, module 2', 'All four pass', 'Centre distance 88 mm. Simulation only.']];
  var el = {
    num: sec.querySelector('.gh-num'), name: sec.querySelector('.gh-name'), txt: sec.querySelector('.gh-txt'),
    li: [].slice.call(sec.querySelectorAll('.gh-checks li')), rule: [].slice.call(sec.querySelectorAll('.gh-rule li')),
    cells: sec.querySelector('.gh-cells'), cue: sec.querySelector('.gh-scroll'), chips: ['chiptq', 'chiprp', 'chipra'].map(function (k) { return gl[k]; }),
    h1em: sec.querySelector('.gh-h em'), led: [].slice.call(sec.querySelectorAll('.gh-led li')), pg: sec.querySelector('.gh-pg'), pn: sec.querySelector('.gh-pn'), play: sec.querySelector('.gh-play')
  };
  for (var q = 0; q < 40; q++) el.cells.appendChild(document.createElement('s'));
  var cellEls = [].slice.call(el.cells.children), cellOn = -2, onFlags = [0, 0, 0, 0];
  var thr = [.47, .61, .75, .88], swT = 0;
  function cellState(frac, T) { var n = T > .47 ? 40 : (T > .34 ? Math.floor(frac * 40) : 0); if (n === cellOn) return; cellOn = n; for (var i = 0; i < 40; i++) cellEls[i].classList.toggle('on', i < n); }
  function uiState(T) {
    var s = 0; for (var i = 0; i < stages.length; i++) if (T >= stages[i].t) s = i;
    if (s !== curStage) {
      curStage = s; el.num.textContent = '0' + (s + 1); el.name.textContent = stages[s].name;
      if (RM) el.txt.textContent = stages[s].txt; else { el.txt.classList.add('sw'); clearTimeout(swT); swT = setTimeout(function () { el.txt.textContent = stages[curStage].txt; el.txt.classList.remove('sw'); }, 170); }
      el.rule.forEach(function (li, i) { li.classList.toggle('on', i <= s); });
      var tg = tags[s];
      if (tg && tag) { tag.querySelector('.gl-tk').textContent = tg[0]; tag.querySelector('.gl-tn').textContent = tg[1]; tag.querySelector('.gl-tv').textContent = tg[2]; tag.querySelector('.gl-ts').textContent = tg[3]; }
      tag && tag.classList.toggle('on', !!tg && !mobile);
    }
    thr.forEach(function (th, i) { var on = T >= th; if (on !== !!onFlags[i]) { onFlags[i] = on ? 1 : 0; el.li[i].classList.toggle('on', on); } });
    // rule ticks
    var n = el.rule.length; el.rule.forEach(function (li, i) { li.style.top = (i / (n - 1) * 100) + '%'; });
    var chipOn = T > .012 && (mobile ? T < .15 : false); el.chips.forEach(function (c, i) { c.classList.toggle('on', chipOn); c.style.transitionDelay = chipOn ? (i * .12) + 's' : '0s'; });
    var zf = zoomK < .04;
    gl.g1.classList.toggle('on', T > .2 && zf); gl.g2.classList.toggle('on', T > .24 && zf);
    gl.dim.classList.toggle('on', T > .17 && zf);
    gl.ghost.classList.toggle('on', T > .16 && T < .245 && zf);
    el.cue && el.cue.classList.toggle('off', T > .06 || prog > .01);
    if (el.h1em) el.h1em.style.setProperty('--u', (T > .9 ? 100 : 0) + '%');
    el.led.forEach(function (li) { li.classList.toggle('on', T >= +li.dataset.t); });
    sec.classList.toggle('tag-on', !!tags[curStage] && !mobile);
    if (el.pg) el.pg.style.transform = 'scaleX(' + (RM ? 1 : clamp(T, 0, 1)).toFixed(4) + ')';
    if (el.pn) el.pn.textContent = Math.round(clamp(T, 0, 1) * 100) + '%';
  }
  /* Play: scrolls the page through the pinned story on its own (about 38 s); any wheel, touch or key press hands control back. */
  var playing = false, pRaf = 0, pFrom = 0, pT0 = 0, PDUR = 38000, pSpan = 1;
  function setPlay(on) {
    playing = on; cancelAnimationFrame(pRaf);
    if (!el.play) return;
    el.play.setAttribute('aria-pressed', on ? 'true' : 'false');
    el.play.querySelector('span').textContent = on ? 'Pause' : (prog > .98 ? 'Replay' : 'Play the story');
    el.play.classList.toggle('is-on', on);
    if (on) { var r = sec.getBoundingClientRect(); pSpan = r.height - stage.getBoundingClientRect().height; if (prog > .98) { scrollTo(0, scrollY + r.top - barH()); pFrom = 0; } else pFrom = prog; pT0 = performance.now(); pRaf = requestAnimationFrame(pstep); }
  }
  function barH() { return parseFloat(getComputedStyle(root).getPropertyValue('--bar-h')) || 64; }
  function pstep(n) {
    if (!playing) return;
    var k = clamp((n - pT0) / (PDUR * (1 - pFrom)), 0, 1), r = sec.getBoundingClientRect(), y0 = scrollY + r.top - barH();
    window.scrollTo(0, y0 + (pFrom + (1 - pFrom) * k) * pSpan);
    if (k >= 1) { setPlay(false); return; }
    pRaf = requestAnimationFrame(pstep);
  }
  if (el.play && !RM) {
    el.play.addEventListener('click', function () { setPlay(!playing); });
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { addEventListener(ev, function (e) { if (playing && !(e.target && e.target.closest && e.target.closest('.gh-play'))) setPlay(false); }, { passive: true }); });
  } else if (el.play) el.play.hidden = true;
  var raf = 0, vis = true;
  function start() { if (RM) { frame(performance.now()); return; } if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { layout(); if (RM) frame(performance.now()); }, 80); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (RM) return; vis ? start() : stop(); }).observe(sec);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { layout(); if (RM) frame(performance.now()); });
  layout(); startT = performance.now(); start();
  window.__gh = { CR: CR, U_S: U_S, U_E: U_E };
})();
