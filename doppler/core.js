// Doppler Verify core: runs in the browser and in Node. Mirrors dopplerverify.py.
export const C = 343.0, R_E = 6371000;

export function fftMag(re, im) { // in-place radix-2 FFT, returns magnitudes of first half
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2;
        const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
  const m = new Float64Array(n / 2 + 1);
  for (let k = 0; k <= n / 2; k++) m[k] = Math.hypot(re[k], im[k]);
  return m;
}

export function extractRidge(x, fs, t0 = 0, fmin = 80, fmax = 1200, win = 1.0, hop = 0.25) {
  const nw = Math.floor(win * fs), nh = Math.floor(hop * fs);
  let nfft = 1; while (nfft < 4 * nw) nfft <<= 1;           // power of two >= 4*nw
  const df = fs / nfft, k0 = Math.ceil(fmin / df), k1 = Math.floor(fmax / df), K = k1 - k0 + 1;
  const w = new Float64Array(nw); for (let i = 0; i < nw; i++) w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (nw - 1));
  const L = [], times = [];
  for (let s = 0; s + nw < x.length; s += nh) {
    const re = new Float64Array(nfft), im = new Float64Array(nfft);
    for (let i = 0; i < nw; i++) re[i] = x[s + i] * w[i];
    const m = fftMag(re, im), row = new Float64Array(K);
    for (let k = 0; k < K; k++) row[k] = Math.log(m[k0 + k] + 1e-9);
    L.push(row); times.push(t0 + (s + nw / 2) / fs);
  }
  const T = L.length, maxStep = Math.max(1, Math.round(30 / df));
  let cost = Float64Array.from(L[0]); const back = [new Int32Array(K)];
  for (let i = 1; i < T; i++) {
    const nc = new Float64Array(K).fill(-1e18), bk = new Int32Array(K);
    for (let k = 0; k < K; k++) {
      let best = -1e18, arg = k;
      for (let d = -maxStep; d <= maxStep; d++) { const p = k - d; if (p >= 0 && p < K && cost[p] > best) { best = cost[p]; arg = p; } }
      nc[k] = best + L[i][k]; bk[k] = arg;
    }
    cost = nc; back.push(bk);
  }
  const idx = new Int32Array(T); let bi = 0; for (let k = 1; k < K; k++) if (cost[k] > cost[bi]) bi = k;
  idx[T - 1] = bi; for (let i = T - 1; i > 0; i--) idx[i - 1] = back[i][idx[i]];
  return { t: times, f: Array.from(idx, k => (k0 + k) * df) };
}

// track: {t: [..], xyz: [[x,y,z]..]} in metres relative to the claimed place
const interp = (tt, v, t) => {
  if (t <= tt[0]) return v[0]; if (t >= tt[tt.length - 1]) return v[tt.length - 1];
  let lo = 0, hi = tt.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; tt[m] <= t ? lo = m : hi = m; }
  const a = (t - tt[lo]) / (tt[hi] - tt[lo]); return v[lo].map((p, i) => p + a * (v[hi][i] - p));
};
export function predictedRatio(tk, obs, trs) {
  return trs.map(tr => {
    let te = tr;
    for (let i = 0; i < 6; i++) { const p = interp(tk.t, tk.xyz, te); te = tr - Math.hypot(p[0] - obs[0], p[1] - obs[1], p[2] - obs[2]) / C; }
    const p = interp(tk.t, tk.xyz, te), h = 1e-2, a = interp(tk.t, tk.xyz, te + h), b = interp(tk.t, tk.xyz, te - h);
    const d = [p[0] - obs[0], p[1] - obs[1], p[2] - obs[2]], R = Math.hypot(...d);
    const vr = ((a[0] - b[0]) * d[0] + (a[1] - b[1]) * d[1] + (a[2] - b[2]) * d[2]) / (2 * h) / R;
    return C / (C + vr);
  });
}
export function toENU(lat, lon, alt, lat0, lon0) {
  return [(lon - lon0) * Math.PI / 180 * R_E * Math.cos(lat0 * Math.PI / 180), (lat - lat0) * Math.PI / 180 * R_E, alt];
}
export function parseTracks(csv, lat0, lon0) {
  const lines = csv.trim().split(/\r?\n/), head = lines[0].split(',').map(s => s.trim().toLowerCase());
  const col = (...n) => head.findIndex(h => n.includes(h)), ct = col('time', 'timestamp', 't'), ca = col('lat'), co = col('lon', 'lng'),
    cz = col('alt_m', 'alt', 'altitude'), ci = col('id', 'icao', 'hex', 'callsign'), g = {};
  for (const ln of lines.slice(1)) {
    const c = ln.split(','); let t = Number(c[ct]); if (Number.isNaN(t)) t = Date.parse(c[ct]) / 1000;
    const lat = +c[ca], lon = +c[co]; if (![t, lat, lon].every(Number.isFinite)) continue;
    (g[ci >= 0 ? c[ci].trim() : 'aircraft'] ||= []).push([t, toENU(lat, lon, cz >= 0 ? +c[cz] || 0 : 0, lat0, lon0)]);
  }
  const out = {}; for (const [id, p] of Object.entries(g)) if (p.length >= 3) { p.sort((a, b) => a[0] - b[0]); out[id] = { t: p.map(q => q[0]), xyz: p.map(q => q[1]) }; }
  return out;
}
const pct = (a, q) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * (s.length - 1)))]; };
export function analyze(x, fs, csv, lat, lon, t0, obsAlt = 2, search = 30) {
  let m = 0; for (const v of x) m += v; m /= x.length; const xc = Float64Array.from(x, v => v - m);
  const { t, f } = extractRidge(xc, fs, 0), tracks = parseTracks(csv, lat, lon), obs = [0, 0, obsAlt];
  const swing = pct(f, 0.95) - pct(f, 0.05), fits = [];
  for (const [id, tk0] of Object.entries(tracks)) {
    const tk = { t: tk0.t.map(v => v - t0), xyz: tk0.xyz }; let best = { rms: 1e18 };
    for (let off = -search; off <= search + 1e-9; off += 0.5) {
      const r = predictedRatio(tk, obs, t.map(v => v + off));
      let rf = 0, rr = 0; r.forEach((v, i) => { rf += v * f[i]; rr += v * v; }); const f0 = rf / rr;
      const rms = Math.sqrt(r.reduce((s, v, i) => s + (f[i] - f0 * v) ** 2, 0) / r.length);
      if (rms < best.rms) best = { rms, f0, off };
    }
    const r = predictedRatio(tk, obs, t.map(v => v + best.off));
    const closest = Math.min(...t.map(v => { const p = interp(tk.t, tk.xyz, v + best.off); return Math.hypot(p[0], p[1], p[2] - obsAlt); }));
    fits.push({ aircraft: id, rms_hz: best.rms, f0_hz: best.f0, clock_offset_s: best.off, closest_m: closest, fit: r.map(v => v * best.f0) });
  }
  fits.sort((a, b) => a.rms_hz - b.rms_hz);
  const noise = Math.max(3, 0.05 * swing);
  let verdict = swing < 4 ? 'insufficient_tone' : fits.length && fits[0].rms_hz <= noise ? 'consistent' : 'inconsistent';
  if (verdict === 'consistent' && Math.abs(fits[0].clock_offset_s) > 10) verdict = 'consistent_but_clock_off';
  return { verdict, observed_swing_hz: swing, noise_threshold_hz: noise, t, f, fits: fits.slice(0, 5) };
}
