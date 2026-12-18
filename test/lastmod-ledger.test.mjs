// Audit item 6 (19 Nov 2026): a page's sitemap <lastmod> is the day its built HTML last changed, kept in a committed ledger (lastmod-ledger.json), not the date of the last
// commit to any file the page imports (shared data files moved nearly every page at once). The ledger moves only a page whose built HTML differs from the one it recorded.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pageHashes, updateLedger, lastmodFor, staleSlugs } from '../scripts/lastmod-ledger.mjs';
import { tmpDir } from './tmp.mjs';

const mk = (pages) => { const d = tmpDir('housed-ledger-'); for (const [n, h] of Object.entries(pages)) fs.writeFileSync(path.join(d, n), h); return d; };

test('pageHashes: one hash per built page, 404 left out, "/" for index', () => {
  const d = mk({ 'index.html': 'home', 'faq.html': 'faq', '404.html': 'nope', 'sitemap.xml': '<x/>' });
  const h = pageHashes(d);
  assert.deepEqual(Object.keys(h).sort(), ['/', '/faq']); assert.notEqual(h['/'], h['/faq']); assert.equal(h['/'], pageHashes(d)['/'], 'stable');
});
test('updateLedger: a changed or new page gets today, an unchanged page keeps its date, a removed page is dropped', () => {
  const old = { version: 1, pages: { '/': { hash: 'a', lastmod: '2026-11-15' }, '/faq': { hash: 'b', lastmod: '2026-11-16' }, '/gone': { hash: 'c', lastmod: '2026-11-10' } } };
  const next = updateLedger(old, { '/': 'a', '/faq': 'B2', '/new': 'n' }, '2026-11-19');
  assert.deepEqual(next.pages, { '/': { hash: 'a', lastmod: '2026-11-15' }, '/faq': { hash: 'B2', lastmod: '2026-11-19' }, '/new': { hash: 'n', lastmod: '2026-11-19' } });
  assert.equal(old.pages['/faq'].hash, 'b', 'the input ledger is not mutated');
});
test('lastmodFor: the ledger date when the hash matches, the build date when the page changed and the ledger was not updated', () => {
  const l = { version: 1, pages: { '/': { hash: 'a', lastmod: '2026-11-15' } } };
  assert.equal(lastmodFor(l, '/', 'a', '2026-11-19'), '2026-11-15');
  assert.equal(lastmodFor(l, '/', 'z', '2026-11-19'), '2026-11-19');
  assert.equal(lastmodFor(l, '/missing', 'q', '2026-11-19'), '2026-11-19');
});
test('staleSlugs names every page whose built HTML differs from the ledger, and every page the ledger lacks or still lists', () => {
  const l = { version: 1, pages: { '/': { hash: 'a', lastmod: 'x' }, '/faq': { hash: 'b', lastmod: 'x' }, '/gone': { hash: 'c', lastmod: 'x' } } };
  assert.deepEqual(staleSlugs(l, { '/': 'a', '/faq': 'B2', '/new': 'n' }).sort(), ['/faq', '/gone', '/new']);
  assert.deepEqual(staleSlugs(l, { '/': 'a', '/faq': 'b', '/gone': 'c' }), []);
});
test('the CLI: --update writes the ledger and moves only the page that changed; --check exits 1 when the ledger is stale', () => {
  const dist = mk({ 'index.html': 'home', 'faq.html': 'faq' }); const ledger = path.join(dist, 'ledger.json');
  const run = (...a) => spawnSync(process.execPath, [path.resolve('scripts/lastmod-ledger.mjs'), ...a, '--dist', dist, '--ledger', ledger], { encoding: 'utf8', env: { ...process.env, LASTMOD_TODAY: '2026-11-19' } });
  assert.equal(run('--check').status, 1, 'no ledger yet: stale');
  assert.equal(run('--update').status, 0);
  const first = JSON.parse(fs.readFileSync(ledger, 'utf8')); assert.equal(first.pages['/'].lastmod, '2026-11-19'); assert.equal(run('--check').status, 0);
  fs.writeFileSync(ledger, JSON.stringify({ ...first, pages: { ...first.pages, '/': { ...first.pages['/'], lastmod: '2026-11-15' }, '/faq': { ...first.pages['/faq'], lastmod: '2026-11-16' } } }));
  fs.writeFileSync(path.join(dist, 'faq.html'), 'faq changed');
  assert.equal(run('--check').status, 1);
  const r = run('--update'); assert.equal(r.status, 0); assert.match(r.stdout, /\/faq/);
  const next = JSON.parse(fs.readFileSync(ledger, 'utf8'));
  assert.equal(next.pages['/'].lastmod, '2026-11-15', 'the unchanged page keeps its date'); assert.equal(next.pages['/faq'].lastmod, '2026-11-19');
});

// ---- the real build and the committed ledger ----
const OUT = path.resolve('dist');
test('the committed ledger matches the built site: every sitemap URL is in it with the hash of its built page (if this fails: node scripts/lastmod-ledger.mjs --update, then commit the ledger)', () => {
  const ledger = JSON.parse(fs.readFileSync('lastmod-ledger.json', 'utf8'));
  const stale = staleSlugs(ledger, pageHashes(OUT));
  assert.deepEqual(stale, [], `stale pages: ${stale.join(', ')}`);
});
test('the sitemap lastmod of every URL is the ledger date, and each date is a real date between the first deployment on record and today', () => {
  const ledger = JSON.parse(fs.readFileSync('lastmod-ledger.json', 'utf8'));
  const sm = fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8');
  const urls = [...sm.matchAll(/<loc>https:\/\/www\.housed\.co\.in(\/[^<]*)<\/loc><lastmod>([^<]+)<\/lastmod>/g)];
  assert.equal(urls.length, 20);
  const today = new Date().toISOString().slice(0, 10);
  for (const [, p, d] of urls) { assert.equal(d, ledger.pages[p].lastmod, p); assert.ok(d >= '2026-11-15' && d <= today, `${p}: ${d}`); }
});
