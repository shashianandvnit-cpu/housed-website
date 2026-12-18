// Makes the AVIF and WebP copies of the two commute maps (24 Nov 2026): public/img/map/<property>-<mapVersion>.avif and .webp, 1200 x 600, from the PNG the site itself serves at /map/<property>.png.
// The page shows them in a <picture> and keeps that PNG as the fallback. The file names carry the map's fingerprint (mapVersion in src/data/landmarks.js), so when a landmark or a pin colour changes,
// test/web-map-images.test.mjs fails until this script is run again, and the old files are removed here.
//
//   node scripts/gen-map-images.mjs [--from https://www.housed.co.in] [--only infinity|goodluck] [--dry-run]
//
// The source must be a deployment that already runs the CURRENT landmarks: the Function asks Google with the key it holds as a secret (nothing here needs or sees that key), and it IGNORES the ?v=
// on the URL, so a deployment still running old landmarks would hand back the old map, which this script cannot detect (it checks only that the PNG is 1200 x 600). Deploy first, then run it, and
// look at the pictures. Everything is fetched and converted before anything is written, so a failure on the second property leaves the first untouched.
// These files are a stored copy of Google's map image, kept for as long as the map version stays the same: docs/google-maps-key.md.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { commute, mapVersion } from '../src/data/landmarks.js';

const require = createRequire(import.meta.url);
const sharp = require('sharp'); // a devDependency (package.json)
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const DIR = path.join(ROOT, 'public', 'img', 'map');
const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const fromAt = args.indexOf('--from');
if (fromAt >= 0 && !/^https?:\/\/\S+$/.test(args[fromAt + 1] ?? '')) throw new Error('--from needs a URL, for example --from https://www.housed.co.in');
const from = (fromAt >= 0 ? args[fromAt + 1] : 'https://www.housed.co.in').replace(/\/$/, '');
const onlyAt = args.findIndex((a) => a === '--only' || a.startsWith('--only=')); // --only <property> or --only=<property>: fetch that one map (one Static Maps call), leave the other property's files alone
const only = onlyAt < 0 ? null : args[onlyAt].startsWith('--only=') ? args[onlyAt].slice(7) : args[onlyAt + 1];
if (onlyAt >= 0 && !Object.hasOwn(commute, only ?? '')) throw new Error(`--only needs one of: ${Object.keys(commute).join(', ')} (write --only infinity or --only=infinity)`);
const Q = { avif: { quality: 60, effort: 9 }, webp: { quality: 80, effort: 6 } };

const made = [];
for (const key of Object.keys(commute).filter((k) => !only || k === only)) {
  const v = mapVersion(key);
  const url = `${from}/map/${key}.png?v=${v}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'housed-gen-map-images/1.0' }, signal: AbortSignal.timeout(30000) });
  if (!res.ok || !(res.headers.get('content-type') ?? '').startsWith('image/png')) throw new Error(`${url}: ${res.status} ${res.headers.get('content-type')}`);
  const png = Buffer.from(await res.arrayBuffer());
  const meta = await sharp(png).metadata();
  if (meta.width !== 1200 || meta.height !== 600) throw new Error(`${url}: expected 1200 x 600, got ${meta.width} x ${meta.height}`);
  const out = { avif: await sharp(png).avif(Q.avif).toBuffer(), webp: await sharp(png).webp(Q.webp).toBuffer() };
  console.log(`${key} (version ${v}): png ${png.length} B -> avif ${out.avif.length} B (${(100 - out.avif.length / png.length * 100).toFixed(0)}% smaller), webp ${out.webp.length} B (${(100 - out.webp.length / png.length * 100).toFixed(0)}% smaller)`);
  made.push({ key, v, out });
}
if (dry) { console.log('dry run: nothing written'); process.exit(0); }

fs.mkdirSync(DIR, { recursive: true });
for (const { key, v, out } of made) {
  for (const f of fs.readdirSync(DIR)) if (new RegExp(`^${key}-[a-z0-9]+\\.(avif|webp)$`).test(f)) fs.rmSync(path.join(DIR, f)); // only this property's own map files
  for (const fmt of ['avif', 'webp']) fs.writeFileSync(path.join(DIR, `${key}-${v}.${fmt}`), out[fmt]);
}
console.log(`written to ${path.relative(ROOT, DIR)}. Open the files and compare them with ${from}/map/<property>.png before committing.`);
