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
  for (const tool of ['npm', 'npx']) fs.writeFileSync(path.join(bin, tool), `#!/bin/sh\necho "${tool} $@" >> "${LOG(d)}"\nexit \${FAKE_EXIT_${tool.toUpperCase()}:-0}\n`, { mode: 0o755 });
  return d;
}
const go = (d, args = [], env = {}) => spawnSync(process.execPath, [SCRIPT, ...args], { cwd: d, encoding: 'utf8', env: { ...process.env, PATH: `${path.join(d, 'bin')}:${process.env.PATH}`, PREVIEW: '', ...env } });
const calls = (d) => (fs.existsSync(LOG(d)) ? fs.readFileSync(LOG(d), 'utf8').trim().split('\n') : []);

test('a clean build: build, then guard, then the upload, in that order, to production by default', () => {
  const d = setup();
  const r = go(d);
  assert.equal(r.status, 0, r.stderr);
  const c = calls(d);
  assert.equal(c[0], 'npm run build');
  assert.match(c[1], /^npx wrangler pages deploy dist --project-name housed-site --branch main/);
  assert.equal(c.length, 2);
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
