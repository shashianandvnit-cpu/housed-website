// Deploy records (AI-59, 15 Nov 2026): what was actually put on production, written after every successful production upload, so the site watch can compare the live site
// with the deployment instead of with a git checkout. A record is a directory: deploy_record.json plus copies of dist/_redirects and dist/robots.txt of that build.
//   written to ~/HousedPG/BU/deploys/website/ (the mini) and /Volumes/MacAir-Internal/HousedPG/BU/deploys/website/ (the Air); each also keeps history/<deployment id>/.
//   node scripts/deploy-record.mjs --backfill <deployment id> --source <sha> --previous <deployment id> [--dist dist]   writes a record for a deployment that already exists
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const MINI_DIR = path.join(os.homedir(), 'HousedPG', 'BU', 'deploys', 'website');
export const AIR_DIR = '/Volumes/MacAir-Internal/HousedPG/BU/deploys/website';

export const sitemapCount = (dist) => (fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8').match(/<loc>/g) ?? []).length;

/** The production deployments of branch main from `wrangler pages deployment list --json` output (banner lines before the JSON are ignored), newest first. */
export function productionList(output) {
  const i = output.indexOf('[');
  if (i < 0) throw new Error('wrangler returned no deployment list');
  return JSON.parse(output.slice(i)).filter((d) => d.Environment === 'Production' && d.Branch === 'main').map((d) => ({ id: d.Id, source: d.Source, url: d.Deployment }));
}

export function buildRecord({ id, source, previous, dist, deployedAt = null, backfilled = false, url = '' }) {
  return { project: 'housed-site', branch: 'main', deployment_id: id, deployment_url: url, source_commit: source, deployed_at: deployedAt, recorded_at: new Date().toISOString(),
    sitemap_url_count: sitemapCount(dist), previous_deployment_id: previous ?? null, backfilled, files: ['_redirects', 'robots.txt'] };
}

/** Writes deploy_record.json and the two file copies into `dir` (the latest record) and into dir/history/<id>/. Throws on any failure. */
export function writeRecord(dir, record, dist) {
  for (const target of [dir, path.join(dir, 'history', record.deployment_id)]) {
    fs.mkdirSync(target, { recursive: true });
    for (const f of record.files) fs.copyFileSync(path.join(dist, f), path.join(target, f));
    fs.writeFileSync(path.join(target, 'deploy_record.json'), JSON.stringify(record, null, 2) + '\n');
  }
  for (const f of [...record.files, 'deploy_record.json']) {                       // read it back: a record that cannot be read is not a record
    if (!fs.statSync(path.join(dir, f)).isFile()) throw new Error(`${f} was not written`);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const a = process.argv.slice(2), v = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; };
  if (!a.includes('--backfill') || !v('--backfill') || !v('--source')) { console.error('usage: node scripts/deploy-record.mjs --backfill <deployment id> --source <sha> --previous <deployment id> [--dist dist] [--mini <dir>] [--air <dir>]'); process.exit(2); }
  const dist = path.resolve(v('--dist') ?? 'dist');
  const rec = buildRecord({ id: v('--backfill'), source: v('--source'), previous: v('--previous'), dist, backfilled: true, url: `https://${v('--backfill').slice(0, 8)}.housed-site.pages.dev` });
  let bad = 0;
  for (const [label, dir] of [['mini', v('--mini') ?? MINI_DIR], ['Air', v('--air') ?? AIR_DIR]]) {
    try { writeRecord(dir, rec, dist); console.log(`deploy record written (${label}): ${dir}`); } catch (e) { bad++; console.error(`deploy record NOT written (${label}): ${e.message}`); }
  }
  process.exit(bad ? 1 : 0);
}
