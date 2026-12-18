// Computes, from each PG's Google Maps pin to each place in src/data/landmarks.js, the road distance (km, one decimal) and the drive time with the
// public OSRM driving router (Goodluck only: Kharadi's numbers come from a CSV, see scripts/commute-from-csv.mjs) (OpenStreetMap data, a car, free flow). The published drive time is not the free-flow time: it is
// min = ceil(free-flow minutes x commuteMeta.trafficFactor), computed from the stored whole seconds, and a place marked `locked` keeps its stored min (an operator-given value).
// Run by hand, not at build:
//   node scripts/compute-commute.mjs           prints a table, changes nothing
//   node scripts/compute-commute.mjs --write   rewrites km, osrmSec and min in src/data/landmarks.js
import fs from 'node:fs';
import { commute, commuteMeta } from '../src/data/landmarks.js';
const FILE = new URL('../src/data/landmarks.js', import.meta.url);
let src = fs.readFileSync(FILE, 'utf8');
const write = process.argv.includes('--write');
for (const [key, { origin, places }] of Object.entries(commute)) {
  if (commuteMeta.csv?.[key]) { console.log(`${key}: numbers come from ${commuteMeta.csv[key]} (node scripts/commute-from-csv.mjs), skipped here`); continue; }
  for (const p of places) {
    const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${p.lng},${p.lat}?overview=false`;
    const res = await fetch(url, { headers: { 'user-agent': 'housed-commute-card/1.0 (+https://www.housed.co.in; run by hand)' } });
    const r = (await res.json()).routes?.[0];
    if (!r) throw new Error(`no route for ${key} ${p.id}`);
    const km = Math.round(r.distance / 100) / 10, osrmSec = Math.round(r.duration);
    const min = p.locked ? p.min : Math.max(1, Math.ceil(Number(((osrmSec / 60) * commuteMeta.trafficFactor).toFixed(6))));
    console.log(`${key.padEnd(9)} ${p.name.padEnd(46)} ${String(km).padStart(5)} km  free flow ${String(osrmSec).padStart(4)} s  published ${String(min).padStart(3)} min${p.locked ? ' (locked)' : ''}   (was ${p.km} km, ${p.min} min)`);
    if (write) {
      const re = new RegExp(`(id: '${p.id}'[^\\n]*?km: )[0-9.]+(, osrmSec: )[0-9]+(, min: )[0-9]+`);
      if (!re.test(src)) throw new Error(`cannot find the line for ${p.id}`);
      src = src.replace(re, `$1${p.km}$2${osrmSec}$3${min}`); // km is kept: since 18 Dec 2026 km and mode are the Google Maps readings (commute-from-csv.mjs); OSRM gives only osrmSec and min
    }
    await new Promise((s) => setTimeout(s, 400));
  }
}
if (write) { fs.writeFileSync(FILE, src); console.log('written to src/data/landmarks.js'); }
