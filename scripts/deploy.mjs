// The one deploy command for www.housed.co.in (AI-59, 15 Nov 2026):  npm run deploy [-- --branch <name>] [-- --check]
//   1. npm run build                      (redirect and catalog generators, then astro build into dist/)
//   2. scripts/dist-guard.mjs on dist/    (every sitemap page has its canonical and no noindex; robots.txt does not block all; no noindex in _headers)
//   3. wrangler pages deploy dist         (only if 1 and 2 passed; production is --branch main, the default)
// A failed build or a failed guard stops the command with a non-zero exit BEFORE anything is uploaded. --check runs steps 1 and 2 and stops before the upload (exit 0 when clean).
// A preview deploy (--branch other than main, built with PREVIEW=1 so it is noindex on purpose) skips the guard and says so; a PREVIEW build can never go to main.
// After the record it runs the speed check (scripts/speed-check.mjs): Lighthouse mobile, median of 3 on four live pages, warnings only, medians added to the record.
// After a production upload it writes the ONE deploy record, the Air's (scripts/deploy-record.mjs): locally when DEPLOY_RECORD_AIR is set (the Air itself), otherwise over the cable (ssh to the Air). The mini copy is retired. If the Air record fails the exit code is 4 and the message says the site is live.
// Do not run `wrangler pages deploy` by hand: it skips the guard (see CLAUDE.md).
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { audit } from './dist-guard.mjs';
import { productionList, buildRecord, writeAirRecord } from './deploy-record.mjs';
import { speedCheck } from './speed-check.mjs';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const value = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const branch = value('--branch', 'main');
const root = process.cwd();
const run = (cmd, a, opts = {}) => spawnSync(cmd, a, { stdio: 'inherit', cwd: root, ...opts });
const fail = (msg) => { console.error(`\ndeploy: STOPPED, nothing was uploaded: ${msg}`); process.exit(1); };

console.log('deploy: 1/3 build');
const build = run('npm', ['run', 'build']);
if (build.status !== 0) fail(`the build failed (exit ${build.status ?? build.signal})`);

const preview = process.env.PREVIEW === '1' && branch !== 'main';
if (preview) console.log(`deploy: 2/3 guard skipped: PREVIEW build for the preview branch "${branch}" (noindex on purpose)`);
else {
  console.log('deploy: 2/3 guard (scripts/dist-guard.mjs on dist/)');
  const problems = audit(path.resolve(root, 'dist'));
  if (problems.length) fail(`the guard found ${problems.length} problem(s):\n  - ${problems.join('\n  - ')}`);
  console.log('deploy: guard clean');
}
if (flag('--check')) { console.log('deploy: --check, stopping before the upload'); process.exit(0); }

const git = (...a) => spawnSync('git', ['-C', root, ...a], { encoding: 'utf8' }).stdout?.trim() ?? '';
const production = branch === 'main';
const list = () => { const r = spawnSync('npx', ['wrangler', 'pages', 'deployment', 'list', '--project-name', 'housed-site', '--json'], { encoding: 'utf8', cwd: root }); if (r.status !== 0) throw new Error(`wrangler deployment list failed (exit ${r.status})`); return productionList(r.stdout); };
let previous = null;
if (production) { try { previous = list()[0]?.id ?? null; } catch (e) { fail(`could not read the current production deployment before uploading (${e.message}); the deploy record needs it`); } }
const sha = git('rev-parse', 'HEAD'), subject = git('log', '-1', '--format=%s');
console.log(`deploy: 3/3 upload to Cloudflare Pages (housed-site, branch ${branch}${sha ? `, source ${sha.slice(0, 7)}` : ''})`);
const up = run('npx', ['wrangler', 'pages', 'deploy', 'dist', '--project-name', 'housed-site', '--branch', branch, ...(sha ? ['--commit-hash', sha, '--commit-message', subject.slice(0, 100)] : [])]);
if (up.status !== 0) process.exit(up.status ?? 1);

// A production upload is followed by the deploy record (the site watch compares the live site with it). Preview deploys leave no record.
if (!production) process.exit(0);
let rec;
try {
  const now = list().find((d) => sha && d.source === sha.slice(0, 7) && d.id !== previous);
  if (!now) throw new Error(`no new production deployment with source ${sha.slice(0, 7)} is listed`);
  rec = buildRecord({ id: now.id, source: sha.slice(0, 7), previous, dist: path.resolve(root, 'dist'), deployedAt: new Date().toISOString(), url: now.url });
} catch (e) { console.error(`\ndeploy: the site is LIVE but no deploy record could be made (${e.message}). Write it with scripts/deploy-record.mjs --backfill.`); process.exit(3); }
try {   // the Air's record only: locally when DEPLOY_RECORD_AIR is set (the Air itself), otherwise over the cable
  console.log(`deploy: record written (${writeAirRecord(rec, path.resolve(root, 'dist'))}) (${rec.deployment_id}, previous ${rec.previous_deployment_id})`);
} catch (e) {
  console.error(`\ndeploy: the site is LIVE (${rec.deployment_id}) but the Air record was not written: ${e.message}. The site watch on the Air will compare with an old record until it is written (node scripts/deploy-record.mjs --backfill <id> --source <sha> --previous <id>).`);
  process.exit(4);
}
// HS-021 phase 2 (19 Nov 2026): after the record is written, the site's Lighthouse reads four live pages (mobile, median of 3). Over the limits it only warns; the medians are added to the record.
// Nothing here can change the exit code: if Lighthouse cannot run, or the record cannot be rewritten, it says so and the deploy stays a success.
const speed = await speedCheck();
if (speed) {
  try { writeAirRecord({ ...rec, speed }, path.resolve(root, 'dist')); console.log('deploy: speed medians added to the deploy record'); }
  catch (e) { console.error(`deploy: WARNING: the speed medians were not added to the deploy record (${e.message}); the deploy is unaffected`); }
}
process.exit(0);
