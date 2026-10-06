// Computes the road distance (km, one decimal) and drive time (minutes, rounded, never below 1) from each PG's Google Maps pin to each place in
// src/data/landmarks.js, using the public OSRM driving router (OpenStreetMap data, a car, light traffic). Run by hand, not at build:
//   node scripts/compute-commute.mjs           prints a table, changes nothing
//   node scripts/compute-commute.mjs --write   rewrites km and min in src/data/landmarks.js
import fs from 'node:fs';
import { commute } from '../src/data/landmarks.js';
const FILE = new URL('../src/data/landmarks.js', import.meta.url);
let src = fs.readFileSync(FILE, 'utf8');
const write = process.argv.includes('--write');
for (const [key, { origin, places }] of Object.entries(commute)) {
  for (const p of places) {
    const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${p.lng},${p.lat}?overview=false`;
    const res = await fetch(url, { headers: { 'user-agent': 'housed-commute-card/1.0 (+https://www.housed.co.in; run by hand)' } });
    const r = (await res.json()).routes?.[0];
    if (!r) throw new Error(`no route for ${key} ${p.id}`);
    const km = Math.round(r.distance / 100) / 10, min = Math.max(1, Math.round(r.duration / 60));
    console.log(`${key.padEnd(9)} ${p.name.padEnd(46)} ${String(km).padStart(5)} km ${String(min).padStart(3)} min   (was ${p.km} km, ${p.min} min)`);
    if (write) {
      const re = new RegExp(`(id: '${p.id}'[^\\n]*?km: )[0-9.]+(, min: )[0-9]+`);
      if (!re.test(src)) throw new Error(`cannot find the line for ${p.id}`);
      src = src.replace(re, `$1${km}$2${min}`);
    }
    await new Promise((s) => setTimeout(s, 400));
  }
}
if (write) { fs.writeFileSync(FILE, src); console.log('written to src/data/landmarks.js'); }
