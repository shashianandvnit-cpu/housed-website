// The commute numbers come from CSV files, not from a calculation and not from anyone's typing. Each place in src/data/landmarks.js names its row.
//  - km and mode (both PGs): the shortest Google Maps distance, walking or by road, src/data/sources/Distances_shortest_2026-12-18.csv (commuteMeta.csv.distances), matched by `pg/id`.
//  - `min` (Kharadi only): the Google Maps drive minutes (weekday 9 am, midpoint of Google's range) in the CSV named by commuteMeta.csv.infinity, matched by the place's `csv` name.
// Run by hand:
//   node scripts/commute-from-csv.mjs                 checks that landmarks.js matches the CSVs (exit 1 and a table of differences if not)
//   node scripts/commute-from-csv.mjs --write         rewrites km, mode and min on those lines from the CSVs
//   --file <landmarks.js>, --csv <minutes file> and --dist <distances file> point it at copies (the tests do this)
import fs from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const arg = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null);
const write = args.includes('--write');
const FILE = arg('--file') ?? fileURLToPath(new URL('../src/data/landmarks.js', import.meta.url));
const mod = await import(`${pathToFileURL(FILE).href}?t=${Date.now()}`);
const root = (f) => fileURLToPath(new URL(`../${f}`, import.meta.url));
const CSV = arg('--csv') ?? root(mod.commuteMeta.csv.infinity);
const DIST = arg('--dist') ?? root(mod.commuteMeta.csv.distances);

const lines = fs.readFileSync(CSV, 'utf8').trim().split('\n');
if (lines[0] !== 'company,building or park,drive minutes,km,walk minutes') throw new Error(`unexpected CSV header: ${lines[0]}`);
const rows = new Map(lines.slice(1).map((l) => {
  const f = l.split(',');
  if (f.length !== 5 || !Number.isInteger(Number(f[2])) || !(Number(f[3]) > 0)) throw new Error(`cannot read CSV row: ${l}`);
  return [f[0], { min: Number(f[2]) }];
}));
const dl = fs.readFileSync(DIST, 'utf8').trim().split('\n');
if (dl[0] !== 'pg,id,place,walk km,walk route,drive km,drive route,shown km,mode,read at,note') throw new Error(`unexpected distances header: ${dl[0]}`);
const dist = new Map(dl.slice(1).map((l) => {
  const f = l.split(',');
  if (f.length !== 11 || !(Number(f[7]) > 0) || !['walk', 'road'].includes(f[8])) throw new Error(`cannot read distances row: ${l}`);
  return [`${f[0]}/${f[1]}`, { km: Number(f[7]), mode: f[8] }];
}));

let src = fs.readFileSync(FILE, 'utf8'), bad = 0;
for (const key of Object.keys(mod.commute)) for (const p of mod.commute[key].places) {
  const d = dist.get(`${key}/${p.id}`);
  if (!d) throw new Error(`${key}/${p.id}: no distances row`);
  const r = key === 'infinity' ? rows.get(p.csv) : null;
  if (key === 'infinity' && !r) throw new Error(`${p.id}: no CSV row called "${p.csv}"`);
  const want = r ? (p.minOverride ?? r.min) : p.min; // an operator override (commuteMeta.overrides) beats the CSV minutes, never the km
  const same = p.km === d.km && p.mode === d.mode && p.min === want;
  if (!same) bad++;
  const shown = `${d.km.toFixed(1)} km ${d.mode === 'walk' ? 'walk' : 'by road'}`;
  console.log(`${key.slice(0, 3)} ${p.name.padEnd(24)} CSV ${shown.padEnd(15)} ${String(want).padStart(2)} min${p.minOverride !== undefined ? ` (override ${p.minOverride})` : ''}   file ${String(p.km).padStart(4)} km ${String(p.mode).padEnd(4)} ${String(p.min).padStart(2)} min${same ? '' : '   DIFFERS'}`);
  if (write) {
    const m = src.match(new RegExp(`id: '${p.id}'[^\\n]*`));
    if (!m) throw new Error(`cannot find the line for ${p.id}`);
    let l = m[0].replace(/(km: )[0-9.]+/, `$1${d.km.toFixed(1)}`).replace(/(mode: ')[a-z]+/, `$1${d.mode}`);
    if (key === 'infinity') l = l.replace(/(, min: )[0-9]+/, `$1${want}`);
    src = src.replace(m[0], l);
  }
}
if (write) { fs.writeFileSync(FILE, src); console.log(`written to ${FILE}`); process.exit(0); }
if (bad) { console.error(`${bad} place(s) differ from the CSV; run with --write`); process.exit(1); }
console.log('landmarks.js matches the CSVs');
