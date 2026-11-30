// The PREVIEW flag (design previews): a preview build must be invisible to crawlers and must never count or send anything.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-preview-');
let pages;
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8', env: { ...process.env, PREVIEW: '1' } });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  pages = fs.readdirSync(OUT).filter((f) => f.endsWith('.html'));
});

test('preview build: every page says noindex,nofollow, links no sitemap and carries no tap ping', () => {
  assert.ok(pages.length >= 11);
  for (const f of pages) {
    const h = fs.readFileSync(path.join(OUT, f), 'utf8');
    assert.ok(h.includes('<meta name="robots" content="noindex,nofollow">'), `${f}: robots meta`);
    assert.ok(!h.includes('rel="sitemap"'), `${f}: sitemap link`);
    assert.ok(!/<a [^>]*\sping="/.test(h), `${f}: a link still has a ping attribute`);
  }
});

test('preview build: robots.txt disallows everything, there is no sitemap, and the headers say noindex', () => {
  assert.equal(fs.readFileSync(path.join(OUT, 'robots.txt'), 'utf8'), 'User-agent: *\nDisallow: /\n');
  assert.ok(!fs.existsSync(path.join(OUT, 'sitemap.xml')));
  assert.match(fs.readFileSync(path.join(OUT, '_headers'), 'utf8'), /\/\*\n {2}X-Robots-Tag: noindex, nofollow/);
});

test('preview build: the visit form is marked as a preview and has a status line for "preview, not sent"', () => {
  const h = fs.readFileSync(path.join(OUT, 'pg-in-kharadi.html'), 'utf8');
  assert.match(h, /id="wa-form"[^>]*data-preview="1"/);
  assert.match(h, /<p id="w-status"[^>]*><\/p>/);
  const js = fs.readFileSync('src/scripts/wa-form.js', 'utf8');
  assert.match(js, /preview, not sent/);
});
