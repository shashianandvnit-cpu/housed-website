// AI-59: `npm run deploy` builds, runs the guard, and uploads only if both passed. A fake npm and npx on PATH record what the script calls, so nothing is built or uploaded for real.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const SCRIPT = path.resolve('scripts/deploy.mjs');
const LOG = (d) => path.join(d, 'calls.log');
function setup({ noindex = false } = {}) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'housed-deploy-'));
  const bin = path.join(d, 'bin'); fs.mkdirSync(bin);
  fs.mkdirSync(path.join(d, 'dist'));
  const page = (url, extra = '') => `<!doctype html><html><head><meta charset="utf-8"><link rel="canonical" href="${url}">${extra}</head><body></body></html>`;
  fs.writeFileSync(path.join(d, 'dist', 'index.html'), page('https://www.housed.co.in/'));
  fs.writeFileSync(path.join(d, 'dist', 'faq.html'), page('https://www.housed.co.in/faq', noindex ? '<meta name="robots" content="noindex">' : ''));
  fs.writeFileSync(path.join(d, 'dist', 'sitemap.xml'), '<urlset><url><loc>https://www.housed.co.in/</loc></url><url><loc>https://www.housed.co.in/faq</loc></url></urlset>');
  fs.writeFileSync(path.join(d, 'dist', 'robots.txt'), 'User-agent: *\nAllow: /\n');
  fs.writeFileSync(path.join(d, 'dist', '_redirects'), '/ / 200\n');
  fs.writeFileSync(path.join(bin, 'npm'), `#!/bin/sh\necho "npm $@" >> "${LOG(d)}"\nexit \${FAKE_EXIT_NPM:-0}\n`, { mode: 0o755 });
  // npx: `wrangler pages deployment list --json` prints the list in list_before.json the first time and list_after.json after that; anything else is only logged.
  const row = (id, source) => ({ Id: id, Environment: 'Production', Branch: 'main', Source: source, Deployment: `https://${id.slice(0, 8)}.housed-site.pages.dev` });
  fs.writeFileSync(path.join(d, 'list_before.json'), '\n ⛅️ wrangler\n' + JSON.stringify([row('aaaaaaaa-0000-0000-0000-000000000001', 'oldoldo')]));
  fs.writeFileSync(path.join(d, 'list_after.json'), JSON.stringify([row('bbbbbbbb-0000-0000-0000-000000000002', 'newnew1'), row('aaaaaaaa-0000-0000-0000-000000000001', 'oldoldo')]));
  fs.writeFileSync(path.join(bin, 'npx'), `#!/bin/sh\necho "npx $@" >> "${LOG(d)}"\ncase "$*" in\n  *"deployment list"*) n=$(grep -c "deployment list" "${LOG(d)}"); if [ "$n" -le 1 ]; then cat "${d}/list_before.json"; else cat "${d}/list_after.json"; fi; exit 0;;\nesac\nexit \${FAKE_EXIT_NPX:-0}\n`, { mode: 0o755 });
  // git: a fixed HEAD so the record's source matches the fake list
  fs.writeFileSync(path.join(bin, 'git'), `#!/bin/sh\ncase "$*" in\n  *"rev-parse HEAD"*) echo newnew1aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa;;\n  *"log -1"*) echo "test deploy";;\nesac\n`, { mode: 0o755 });
  return d;
}
const go = (d, args = [], env = {}) => spawnSync(process.execPath, [SCRIPT, ...args], { cwd: d, encoding: 'utf8', env: { ...process.env, PATH: `${path.join(d, 'bin')}:${process.env.PATH}`, PREVIEW: '', DEPLOY_RECORD_MINI: path.join(d, 'rec_mini'), DEPLOY_RECORD_AIR: path.join(d, 'rec_air'), ...env } });
const calls = (d) => (fs.existsSync(LOG(d)) ? fs.readFileSync(LOG(d), 'utf8').trim().split('\n') : []);

test('a clean build: build, then guard, then the upload, in that order, to production by default', () => {
  const d = setup();
  const r = go(d);
  assert.equal(r.status, 0, r.stderr);
  const c = calls(d);
  assert.equal(c[0], 'npm run build');
  assert.match(c[1], /^npx wrangler pages deployment list --project-name housed-site --json/, 'the current production deployment is read before uploading');
  assert.match(c[2], /^npx wrangler pages deploy dist --project-name housed-site --branch main/);
  assert.match(c[3], /deployment list/, 'and again after, to find the new deployment id');
  assert.equal(c.length, 4);
});

test('a noindex on one page stops the command before the upload, names the page, and exits non-zero', () => {
  const d = setup({ noindex: true });
  const r = go(d);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /STOPPED, nothing was uploaded/);
  assert.match(r.stderr, /https:\/\/www\.housed\.co\.in\/faq: noindex meta/);
  assert.deepEqual(calls(d), ['npm run build'], 'the upload (npx wrangler) was never called');
});

test('a failed build stops before the guard and the upload', () => {
  const d = setup();
  const r = go(d, [], { FAKE_EXIT_NPM: '3' });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /the build failed/);
  assert.deepEqual(calls(d), ['npm run build']);
});

test('--check builds and guards, then stops before the upload; a failing guard still fails it', () => {
  const ok = setup(); assert.equal(go(ok, ['--check']).status, 0); assert.deepEqual(calls(ok), ['npm run build']);
  const bad = setup({ noindex: true }); assert.notEqual(go(bad, ['--check']).status, 0);
});

test('robots.txt blocking everything stops a production deploy', () => {
  const d = setup(); fs.writeFileSync(path.join(d, 'dist', 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  const r = go(d); assert.notEqual(r.status, 0); assert.match(r.stderr, /robots\.txt blocks everything/); assert.deepEqual(calls(d), ['npm run build']);
});

test('a PREVIEW build may go to a preview branch (guard skipped, said so) but never to main', () => {
  const d = setup({ noindex: true });
  const p = go(d, ['--branch', 'cls-test'], { PREVIEW: '1' });
  assert.equal(p.status, 0, p.stderr); assert.match(p.stdout, /guard skipped: PREVIEW build/);
  assert.match(calls(d).at(-1), /--branch cls-test/);
  const d2 = setup({ noindex: true });
  const m = go(d2, [], { PREVIEW: '1' });
  assert.notEqual(m.status, 0); assert.deepEqual(calls(d2), ['npm run build']);
});

test('package.json has the deploy script, and CLAUDE.md names it the only deploy path', () => {
  assert.equal(JSON.parse(fs.readFileSync('package.json', 'utf8')).scripts.deploy, 'node scripts/deploy.mjs');
  const md = fs.readFileSync('CLAUDE.md', 'utf8');
  assert.match(md, /only way to put this site on Cloudflare Pages is `npm run deploy`/);
  assert.match(md, /Never run `wrangler pages deploy` directly/);
});

const record = (d, which = 'rec_air') => JSON.parse(fs.readFileSync(path.join(d, which, 'deploy_record.json'), 'utf8'));
// 18 Nov 2026: ONE deploy record, the Air's. Written locally when DEPLOY_RECORD_AIR is set (the Air itself, and these tests); otherwise over the cable (ssh to the Air).
// The mini copy is retired: nothing is ever written to a mini directory.
function fakeSsh(d, { exit = 0 } = {}) {   // behaves like `ssh <host> <command>`: runs the command locally with HOME = d/airhome, stdin passed through
  const home = path.join(d, 'airhome'); fs.mkdirSync(home, { recursive: true });
  fs.writeFileSync(path.join(d, 'bin', 'ssh'), `#!/bin/sh\nOPTS=""; while [ "$1" = "-o" ]; do OPTS="$OPTS $2"; shift 2; done\necho "ssh$OPTS $1" >> "${LOG(d)}"\n[ ${exit} -ne 0 ] && exit ${exit}\nHOME="${home}" exec sh -c "$2"\n`, { mode: 0o755 });
  return home;
}
const viaSsh = { DEPLOY_RECORD_AIR: '' };
test('AI-59 deploy record: after a production upload the id, source, sitemap count and previous id are written, with the _redirects and robots.txt of the build, to the Air record only', () => {
  const d = setup();
  fs.writeFileSync(path.join(d, 'dist', '_redirects'), '/ / 200\n/old /new 301\n');
  const r = go(d);
  assert.equal(r.status, 0, r.stderr);
  const rec = record(d);
  assert.equal(rec.deployment_id, 'bbbbbbbb-0000-0000-0000-000000000002'); assert.equal(rec.previous_deployment_id, 'aaaaaaaa-0000-0000-0000-000000000001');
  assert.equal(rec.source_commit, 'newnew1'); assert.equal(rec.sitemap_url_count, 2); assert.equal(rec.backfilled, false); assert.ok(rec.deployed_at);
  assert.equal(fs.readFileSync(path.join(d, 'rec_air', '_redirects'), 'utf8'), '/ / 200\n/old /new 301\n');
  assert.equal(fs.readFileSync(path.join(d, 'rec_air', 'robots.txt'), 'utf8'), 'User-agent: *\nAllow: /\n');
  assert.ok(fs.existsSync(path.join(d, 'rec_air', 'history', rec.deployment_id, 'deploy_record.json')), 'a history copy is kept');
  assert.ok(!fs.existsSync(path.join(d, 'rec_mini')), 'the mini record is retired: nothing is written to it');
});
test('a mini record directory in the environment is ignored: the mini copy is retired', () => {
  const d = setup(); const r = go(d, [], { DEPLOY_RECORD_MINI: path.join(d, 'rec_mini') });
  assert.equal(r.status, 0, r.stderr); assert.ok(!fs.existsSync(path.join(d, 'rec_mini')));
});
test('from the mini the record goes over the cable: ssh to the Air at 10.0.77.2, into the Air home, with the history copy, and is read back', () => {
  const d = setup(); const home = fakeSsh(d);
  const r = go(d, [], viaSsh);
  assert.equal(r.status, 0, r.stderr);
  const base = path.join(home, 'HousedPG', 'BU', 'deploys', 'website');
  const rec = JSON.parse(fs.readFileSync(path.join(base, 'deploy_record.json'), 'utf8'));
  assert.equal(rec.deployment_id, 'bbbbbbbb-0000-0000-0000-000000000002');
  assert.ok(fs.existsSync(path.join(base, 'history', rec.deployment_id, 'robots.txt')) && fs.existsSync(path.join(base, '_redirects')));
  assert.ok(calls(d).some((c) => c === 'ssh BatchMode=yes ConnectTimeout=10 10.0.77.2'), 'BatchMode (no prompt is ever answered) and a connect timeout: ' + calls(d).join(' | '));
  assert.ok(!r.stdout.includes('/Volumes/') && !r.stderr.includes('/Volumes/'), 'the /Volumes mount is not used');
  assert.ok(!fs.existsSync(path.join(d, 'rec_mini')));
});
test('if the cable write fails the command exits 4 and says the site is live but the Air record was not written', () => {
  const d = setup(); fakeSsh(d, { exit: 255 });
  const r = go(d, [], viaSsh);
  assert.equal(r.status, 4);
  assert.match(r.stderr, /the site is LIVE \(bbbbbbbb-[0-9a-f-]+\) but the Air record was not written/);
});
test('if the local Air record cannot be written the command exits non-zero and says the site is live but the Air record was not written', () => {
  const d = setup(); const blocker = path.join(d, 'not_a_dir'); fs.writeFileSync(blocker, 'x');
  fs.writeFileSync(path.join(d, 'dist', '_redirects'), '/ / 200\n');
  const r = go(d, [], { DEPLOY_RECORD_AIR: path.join(blocker, 'website') });
  assert.equal(r.status, 4);
  assert.match(r.stderr, /the site is LIVE \(bbbbbbbb-[0-9a-f-]+\) but the Air record was not written/);
});
test('a preview deploy writes no record, and a production upload whose new deployment is not listed says the site is live and exits 3', () => {
  const d = setup(); const p = go(d, ['--branch', 'cls-test'], { PREVIEW: '1' });
  assert.equal(p.status, 0, p.stderr); assert.ok(!fs.existsSync(path.join(d, 'rec_air')));
  const d2 = setup(); fs.writeFileSync(path.join(d2, 'list_after.json'), fs.readFileSync(path.join(d2, 'list_before.json')));
  const r = go(d2); assert.equal(r.status, 3); assert.match(r.stderr, /the site is LIVE but no deploy record could be made/);
});
test('the guard stops a deploy before the deployment list or the upload are touched, and writes no record', () => {
  const d = setup({ noindex: true }); const r = go(d);
  assert.notEqual(r.status, 0); assert.deepEqual(calls(d), ['npm run build']); assert.ok(!fs.existsSync(path.join(d, 'rec_air')));
});
test('scripts/deploy-record.mjs --backfill writes a record for an existing deployment to the Air record only', () => {
  const d = setup(); fs.writeFileSync(path.join(d, 'dist', '_redirects'), '/ / 200\n');
  const r = spawnSync(process.execPath, [path.resolve('scripts/deploy-record.mjs'), '--backfill', '7e6a6090-078a-4f46-aa87-9e6a0bced5d8', '--source', 'd77ee69', '--previous', 'a329709c-00cd-4e8c-b874-2803f9a428e5', '--air', path.join(d, 'a')], { cwd: d, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const rec = record(d, 'a'); assert.equal(rec.backfilled, true); assert.equal(rec.deployed_at, null); assert.equal(rec.previous_deployment_id, 'a329709c-00cd-4e8c-b874-2803f9a428e5'); assert.equal(rec.sitemap_url_count, 2);
});
test('--show is how a mini session reads the record: it prints the Air copy over the cable, and says so when the Air cannot be reached', () => {
  const d = setup(); const home = fakeSsh(d);
  const base = path.join(home, 'HousedPG', 'BU', 'deploys', 'website'); fs.mkdirSync(base, { recursive: true });
  fs.writeFileSync(path.join(base, 'deploy_record.json'), JSON.stringify({ deployment_id: 'zzzz', source_commit: 'abc1234' }));
  const env = { ...process.env, PATH: `${path.join(d, 'bin')}:${process.env.PATH}` };
  const ok = spawnSync(process.execPath, [path.resolve('scripts/deploy-record.mjs'), '--show'], { cwd: d, encoding: 'utf8', env });
  assert.equal(ok.status, 0, ok.stderr); assert.equal(JSON.parse(ok.stdout).source_commit, 'abc1234');
  fakeSsh(d, { exit: 255 });
  const bad = spawnSync(process.execPath, [path.resolve('scripts/deploy-record.mjs'), '--show'], { cwd: d, encoding: 'utf8', env });
  assert.notEqual(bad.status, 0); assert.match(bad.stderr, /could not read the Air deploy record/);
});
test('CLAUDE.md says the Air record is the only record and the mini copy is retired', () => {
  const md = fs.readFileSync('CLAUDE.md', 'utf8');
  assert.match(md, /Air's deploy record is the only record/);
  assert.match(md, /mini copy is retired/);
  assert.match(md, /deploy-record\.mjs --show/);
});

test('--backfill honours DEPLOY_RECORD_AIR like a deploy does (on the Air it writes locally, it does not ssh to itself)', () => {
  const d = setup(); fs.writeFileSync(path.join(d, 'dist', '_redirects'), '/ / 200\n'); fakeSsh(d, { exit: 255 });
  const env = { ...process.env, PATH: `${path.join(d, 'bin')}:${process.env.PATH}`, DEPLOY_RECORD_AIR: path.join(d, 'local_air') };
  const r = spawnSync(process.execPath, [path.resolve('scripts/deploy-record.mjs'), '--backfill', '7e6a6090-078a-4f46-aa87-9e6a0bced5d8', '--source', 'd77ee69', '--previous', 'a329709c-00cd-4e8c-b874-2803f9a428e5'], { cwd: d, encoding: 'utf8', env });
  assert.equal(r.status, 0, r.stderr); assert.equal(record(d, 'local_air').source_commit, 'd77ee69');
  const s = spawnSync(process.execPath, [path.resolve('scripts/deploy-record.mjs'), '--show'], { cwd: d, encoding: 'utf8', env });
  assert.equal(s.status, 0, s.stderr); assert.equal(JSON.parse(s.stdout).source_commit, 'd77ee69');
});
test('a host name that could be read as an ssh option is refused', () => {
  const d = setup(); const r = go(d, [], { DEPLOY_RECORD_AIR: '', DEPLOY_RECORD_AIR_HOST: '-oProxyCommand=x' });
  assert.notEqual(r.status, 0); assert.match(r.stderr, /not a plain host name/);
});
