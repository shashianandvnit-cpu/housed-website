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

const record = (d, which = 'rec_mini') => JSON.parse(fs.readFileSync(path.join(d, which, 'deploy_record.json'), 'utf8'));
test('AI-59 deploy record: after a production upload the id, source, sitemap count and previous id are written, with the _redirects and robots.txt of the build, to the mini and the Air', () => {
  const d = setup();
  fs.writeFileSync(path.join(d, 'dist', '_redirects'), '/ / 200\n/old /new 301\n');
  const r = go(d);
  assert.equal(r.status, 0, r.stderr);
  for (const which of ['rec_mini', 'rec_air']) {
    const rec = record(d, which);
    assert.equal(rec.deployment_id, 'bbbbbbbb-0000-0000-0000-000000000002'); assert.equal(rec.previous_deployment_id, 'aaaaaaaa-0000-0000-0000-000000000001');
    assert.equal(rec.source_commit, 'newnew1'); assert.equal(rec.sitemap_url_count, 2); assert.equal(rec.backfilled, false); assert.ok(rec.deployed_at);
    assert.equal(fs.readFileSync(path.join(d, which, '_redirects'), 'utf8'), '/ / 200\n/old /new 301\n');
    assert.equal(fs.readFileSync(path.join(d, which, 'robots.txt'), 'utf8'), 'User-agent: *\nAllow: /\n');
    assert.ok(fs.existsSync(path.join(d, which, 'history', rec.deployment_id, 'deploy_record.json')), 'a history copy is kept');
  }
});
test('if the Air record cannot be written the command exits non-zero and says the site is live but the Air record was not written (the mini record is still written)', () => {
  const d = setup(); const blocker = path.join(d, 'not_a_dir'); fs.writeFileSync(blocker, 'x');
  fs.writeFileSync(path.join(d, 'dist', '_redirects'), '/ / 200\n');
  const r = go(d, [], { DEPLOY_RECORD_AIR: path.join(blocker, 'website') });
  assert.equal(r.status, 4);
  assert.match(r.stderr, /the site is LIVE \(bbbbbbbb-[0-9a-f-]+\) but the Air record was not written/);
  assert.equal(record(d).deployment_id, 'bbbbbbbb-0000-0000-0000-000000000002');
});
test('a preview deploy writes no record, and a production upload whose new deployment is not listed says the site is live and exits 3', () => {
  const d = setup(); const p = go(d, ['--branch', 'cls-test'], { PREVIEW: '1' });
  assert.equal(p.status, 0, p.stderr); assert.ok(!fs.existsSync(path.join(d, 'rec_mini')) && !fs.existsSync(path.join(d, 'rec_air')));
  const d2 = setup(); fs.writeFileSync(path.join(d2, 'list_after.json'), fs.readFileSync(path.join(d2, 'list_before.json')));
  const r = go(d2); assert.equal(r.status, 3); assert.match(r.stderr, /the site is LIVE but no deploy record could be made/);
});
test('the guard stops a deploy before the deployment list or the upload are touched, and writes no record', () => {
  const d = setup({ noindex: true }); const r = go(d);
  assert.notEqual(r.status, 0); assert.deepEqual(calls(d), ['npm run build']); assert.ok(!fs.existsSync(path.join(d, 'rec_mini')));
});
test('scripts/deploy-record.mjs --backfill writes a record for an existing deployment from a build', () => {
  const d = setup(); fs.writeFileSync(path.join(d, 'dist', '_redirects'), '/ / 200\n');
  const r = spawnSync(process.execPath, [path.resolve('scripts/deploy-record.mjs'), '--backfill', '7e6a6090-078a-4f46-aa87-9e6a0bced5d8', '--source', 'd77ee69', '--previous', 'a329709c-00cd-4e8c-b874-2803f9a428e5', '--mini', path.join(d, 'm'), '--air', path.join(d, 'a')], { cwd: d, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const rec = record(d, 'm'); assert.equal(rec.backfilled, true); assert.equal(rec.deployed_at, null); assert.equal(rec.previous_deployment_id, 'a329709c-00cd-4e8c-b874-2803f9a428e5'); assert.equal(rec.sitemap_url_count, 2);
});
