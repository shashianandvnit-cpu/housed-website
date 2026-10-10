// Kharadi's commute numbers come from a CSV, not from a calculation and not from anyone's typing: Google Maps drive minutes (weekday 9 am, midpoint of Google's
// range) and km from the PG to each office, src/data/sources/Infinity_nearby_offices_2026-10-09.csv. Each Kharadi place in src/data/landmarks.js names its CSV row in
// `csv`; this script takes `min` and `km` from that row. Run by hand:
//   node scripts/commute-from-csv.mjs                 checks that landmarks.js matches the CSV (exit 1 and a table of differences if not)
//   node scripts/commute-from-csv.mjs --write         rewrites km and min on those lines from the CSV
//   --file <landmarks.js> and --csv <file> point it at copies (the tests do this)
import fs from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const arg = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null);
const write = args.includes('--write');
const FILE = arg('--file') ?? fileURLToPath(new URL('../src/data/landmarks.js', import.meta.url));
const mod = await import(`${pathToFileURL(FILE).href}?t=${Date.now()}`);
const CSV = arg('--csv') ?? fileURLToPath(new URL(`../${mod.commuteMeta.csv.infinity}`, import.meta.url));

const lines = fs.readFileSync(CSV, 'utf8').trim().split('\n');
if (lines[0] !== 'company,building or park,drive minutes,km,walk minutes') throw new Error(`unexpected CSV header: ${lines[0]}`);
const rows = new Map(lines.slice(1).map((l) => {
  const f = l.split(',');
  if (f.length !== 5 || !Number.isInteger(Number(f[2])) || !(Number(f[3]) > 0)) throw new Error(`cannot read CSV row: ${l}`);
  return [f[0], { min: Number(f[2]), km: Number(f[3]) }];
}));

let src = fs.readFileSync(FILE, 'utf8'), bad = 0;
for (const p of mod.commute.infinity.places) {
  const r = rows.get(p.csv);
  if (!r) throw new Error(`${p.id}: no CSV row called "${p.csv}"`);
  const want = p.minOverride ?? r.min; // an operator override (commuteMeta.overrides) beats the CSV minutes, never the km
  const same = p.min === want && p.km === r.km;
  if (!same) bad++;
  console.log(`${p.name.padEnd(24)} csv "${p.csv}"`.padEnd(66) + `CSV ${String(r.min).padStart(2)} min ${String(r.km).padStart(4)} km${p.minOverride !== undefined ? ` (override ${p.minOverride})` : ''}   file ${String(p.min).padStart(2)} min ${String(p.km).padStart(4)} km  ${same ? 'ok' : 'DIFFERS'}`);
  if (write) {
    const re = new RegExp(`(id: '${p.id}'[^\\n]*?km: )[0-9.]+(, min: )[0-9]+`);
    if (!re.test(src)) throw new Error(`cannot find the line for ${p.id}`);
    src = src.replace(re, `$1${r.km}$2${want}`);
  }
}
if (write) { fs.writeFileSync(FILE, src); console.log(`written to ${FILE}`); process.exit(0); }
if (bad) { console.error(`${bad} place(s) differ from the CSV; run with --write`); process.exit(1); }
console.log('landmarks.js matches the CSV');
