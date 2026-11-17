// Deploy records (AI-59, 15 Nov 2026): what was actually put on production, written after every successful production upload, so the site watch can compare the live site
// with the deployment instead of with a git checkout. A record is a directory: deploy_record.json plus copies of dist/_redirects and dist/robots.txt of that build.
//   18 Nov 2026: ONE record, the Air's (~/HousedPG/BU/deploys/website/ in the Air home), also keeping history/<deployment id>/. On the Air (DEPLOY_RECORD_AIR set) it is written
//   locally; from the mini it is written over the cable (ssh BatchMode to 10.0.77.2), never through the /Volumes mount. The mini copy is retired. Mini sessions read it with --show.
//   node scripts/deploy-record.mjs --backfill <deployment id> --source <sha> --previous <deployment id> [--dist dist] [--air <dir>]   writes a record for a deployment that already exists
//   node scripts/deploy-record.mjs --show   prints the Air's deploy_record.json (read over the cable)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

export const AIR_HOST = process.env.DEPLOY_RECORD_AIR_HOST || '10.0.77.2';
export const AIR_REMOTE_DIR = 'HousedPG/BU/deploys/website';   // under the Air home
if (!/^[A-Za-z0-9][A-Za-z0-9.-]*$/.test(AIR_HOST)) throw new Error(`DEPLOY_RECORD_AIR_HOST is not a plain host name or address: ${AIR_HOST}`);   // never read as an ssh option
const sshCmd = () => process.env.DEPLOY_RECORD_SSH || 'ssh';   // tests put a fake ssh on PATH; this only names the binary
const SSH_OPTS = ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=10'];   // BatchMode: a login or authorization prompt is never answered, it fails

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

/** Writes the record to the Air over the cable: stage it locally, stream a tar over ssh, then read deploy_record.json back from the Air. Throws on any failure. */
export function writeRecordOverCable(record, dist, host = AIR_HOST) {
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'housed-record-'));
  try {
    writeRecord(stage, record, dist);
    const tar = spawnSync('tar', ['-C', stage, '-cf', '-', '.'], { maxBuffer: 256 * 1024 * 1024 });
    if (tar.status !== 0) throw new Error(`tar failed (${tar.status})`);
    const up = spawnSync(sshCmd(), [...SSH_OPTS, host, `mkdir -p "$HOME/${AIR_REMOTE_DIR}" && tar -xf - -C "$HOME/${AIR_REMOTE_DIR}"`], { input: tar.stdout, encoding: 'utf8', timeout: 180000 });
    if (up.status !== 0) throw new Error(`ssh to the Air (${host}) failed (exit ${up.status ?? up.signal}): ${(up.stderr || '').trim().slice(-200)}`);
    const back = readAirRecord(host);
    if (back.deployment_id !== record.deployment_id) throw new Error(`the Air record reads back as ${back.deployment_id}, not ${record.deployment_id}`);
  } finally { fs.rmSync(stage, { recursive: true, force: true }); }
}

/** Where the record is written: the Air's own directory when `localDir` or DEPLOY_RECORD_AIR is set (on the Air, and in tests), otherwise over the cable.
 *  Returns a short description of where it went. Throws on any failure. */
export function writeAirRecord(record, dist, localDir = process.env.DEPLOY_RECORD_AIR) {
  if (localDir) { writeRecord(localDir, record, dist); return `Air, local: ${localDir}`; }
  writeRecordOverCable(record, dist);
  return `Air, over the cable: ${AIR_HOST}:~/${AIR_REMOTE_DIR}`;
}

/** The Air's deploy_record.json: read from the local Air directory when DEPLOY_RECORD_AIR is set, otherwise over the cable. Mini sessions use this instead of any local copy. */
export function readAirRecord(host = AIR_HOST, localDir = process.env.DEPLOY_RECORD_AIR) {
  if (localDir) return JSON.parse(fs.readFileSync(path.join(localDir, 'deploy_record.json'), 'utf8'));
  const r = spawnSync(sshCmd(), [...SSH_OPTS, host, `cat "$HOME/${AIR_REMOTE_DIR}/deploy_record.json"`], { encoding: 'utf8', timeout: 60000 });
  if (r.status !== 0) throw new Error(`could not read the Air deploy record over the cable (${host}): exit ${r.status ?? r.signal} ${(r.stderr || '').trim().slice(-160)}`);
  return JSON.parse(r.stdout);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const a = process.argv.slice(2), v = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; };
  if (a.includes('--show')) {
    try { console.log(JSON.stringify(readAirRecord(), null, 2)); process.exit(0); } catch (e) { console.error(e.message); process.exit(1); }
  }
  if (!a.includes('--backfill') || !v('--backfill') || !v('--source')) { console.error('usage: node scripts/deploy-record.mjs --backfill <deployment id> --source <sha> --previous <deployment id> [--dist dist] [--air <dir>]  |  --show'); process.exit(2); }
  const dist = path.resolve(v('--dist') ?? 'dist');
  const rec = buildRecord({ id: v('--backfill'), source: v('--source'), previous: v('--previous'), dist, backfilled: true, url: `https://${v('--backfill').slice(0, 8)}.housed-site.pages.dev` });
  try { console.log(`deploy record written (${writeAirRecord(rec, dist, v('--air') ?? process.env.DEPLOY_RECORD_AIR)})`); }
  catch (e) { console.error(`deploy record NOT written (Air): ${e.message}`); process.exit(1); }
}
