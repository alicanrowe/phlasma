import fs from 'node:fs'; import { analyze } from './core.js';
const b = fs.readFileSync('/tmp/dv_test.wav'), n = (b.length - 44) / 2, x = new Float64Array(n);
for (let i = 0; i < n; i++) x[i] = b.readInt16LE(44 + 2 * i) / 32768;
const csv = fs.readFileSync('/tmp/dv_track.csv', 'utf8'), T0 = 1796220180 + 30, t = Date.now();
for (const [name, la, lo] of [['true', 40.7128, -74.0060], ['3km north', 40.7128 + 0.027, -74.0060]]) {
  const r = analyze(x, 8000, csv, la, lo, T0);
  console.log(name, r.verdict, r.fits.map(f => [f.aircraft, +f.rms_hz.toFixed(2), f.clock_offset_s]));
}
console.log('ms', Date.now() - t);
