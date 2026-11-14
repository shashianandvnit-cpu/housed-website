// AI-59 pre-deploy guard: on a built site, every page in the sitemap has its canonical and no noindex, and robots.txt does not block everything. It builds to a temporary folder,
// or reads the folder in DIST_DIR (set it to dist to check the build you are about to deploy). The audit itself is scripts/dist-guard.mjs.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { audit, blocksAll } from '../scripts/dist-guard.mjs';

let OUT = process.env.DIST_DIR ? path.resolve(process.env.DIST_DIR) : null;
before(() => {
  if (OUT) return;
  OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'housed-guard-'));
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test('the built site is clean: every sitemap page has its own canonical and no noindex; robots.txt and _headers do not block it', () => {
  const problems = audit(OUT);
  assert.deepEqual(problems, [], problems.join('\n'));
});

// The guard must fail when it should: each case is a copy of the built site with one thing broken.
const broken = (mutate) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'housed-guard-bad-')); fs.cpSync(OUT, d, { recursive: true }); mutate(d); return audit(d); };
const edit = (d, file, fn) => { const p = path.join(d, file); fs.writeFileSync(p, fn(fs.readFileSync(p, 'utf8'))); };

test('the guard fails on a noindex meta tag', () => {
  const p = broken((d) => edit(d, 'privacy.html', (h) => h.replace('<head>', '<head><meta name="robots" content="noindex, nofollow">')));
  assert.ok(p.some((x) => /privacy: noindex/.test(x)), p.join('\n'));
});
test('the guard fails on a missing, wrong or doubled canonical', () => {
  assert.ok(broken((d) => edit(d, 'faq.html', (h) => h.replace(/<link rel="canonical"[^>]*>/, ''))).some((x) => /faq: no canonical/.test(x)));
  assert.ok(broken((d) => edit(d, 'faq.html', (h) => h.replace(/(<link rel="canonical" href=")[^"]*/, '$1https://www.housed.co.in/'))).some((x) => /faq: canonical is https:\/\/www\.housed\.co\.in\/$/.test(x)));
  assert.ok(broken((d) => edit(d, 'faq.html', (h) => h.replace(/(<link rel="canonical"[^>]*>)/, '$1$1'))).some((x) => /faq: 2 canonical/.test(x)));
});
test('the guard fails when a sitemap page is missing, robots.txt blocks all, or _headers sends noindex', () => {
  assert.ok(broken((d) => fs.rmSync(path.join(d, 'terms.html'))).some((x) => /terms: no built page/.test(x)));
  assert.ok(broken((d) => fs.writeFileSync(path.join(d, 'robots.txt'), 'User-agent: *\nDisallow: /\n')).some((x) => /robots\.txt blocks everything/.test(x)));
  assert.ok(broken((d) => fs.appendFileSync(path.join(d, '_headers'), '\n/*\n  X-Robots-Tag: noindex\n')).some((x) => /_headers: \/\* sends X-Robots-Tag: noindex/.test(x)));
});
test('robots.txt: only "User-agent: *" with "Disallow: /" blocks all; a named bot or a path does not', () => {
  assert.equal(blocksAll('User-agent: *\nDisallow: /\n'), true);
  assert.equal(blocksAll('User-agent: *\nAllow: /\n'), false);
  assert.equal(blocksAll('User-agent: BadBot\nDisallow: /\n\nUser-agent: *\nAllow: /\n'), false);
  assert.equal(blocksAll('User-agent: *\nDisallow: /private\n'), false);
  assert.equal(blocksAll('User-agent: *\nAllow: /\nDisallow: /\n'), true);
  assert.equal(blocksAll('User-agent: Googlebot\nUser-agent: *\nDisallow: /\n'), true, 'a grouped agent list that names *');
});
