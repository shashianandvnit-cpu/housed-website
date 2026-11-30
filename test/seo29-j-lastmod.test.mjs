// SEO audit fixes, item j (29 Nov 2026): a page's date moves only when its title, meta description or main text changes, and the sitemap lastmod, the on-page
// date and WebSite.dateModified of that page are the same day.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pageContent, readLedger } from '../scripts/lastmod-ledger.mjs';
import { dateOf, pathOf } from '../src/data/updated.js';
import { tmpDir } from './tmp.mjs';

const page = ({ title = 'T', desc = 'D', main = '<h1>H</h1><p>Body text</p>', head = '', header = '<a>Menu</a>', foot = 'Foot', form = 'Name', ld = '1', date = '2026-11-22', cls = 'a' } = {}) =>
  `<!doctype html><html><head><title>${title}</title><meta name="description" content="${desc}">${head}<script type="application/ld+json">{"v":${ld}}</script></head><body><a class="skip" href="#main">Skip</a><div class="wrap"><div class="hd"><nav>${header}</nav><details class="menu"><nav>${header}</nav></details></div><div class="${cls}">${main}<p>Last updated: <time datetime="${date}">${date}</time></p></div><aside><div id="wa-form" class="waf"><label>${form}</label></div></aside><footer class="foot">${foot}<p class="updated">Updated ${date}</p></footer><div class="cta-bar"><a>${foot}</a></div></div><script>${ld}</script></body></html>`;

test('title, meta description and main text are the content; each of them changes it', () => {
  const base = pageContent(page());
  for (const change of [{ title: 'T2' }, { desc: 'D2' }, { main: '<h1>H</h1><p>Other text</p>' }]) assert.notEqual(pageContent(page(change)), base, JSON.stringify(change));
});
test('header, footer, sticky bar, booking form, head tags, structured data, attributes and the dates are not content', () => {
  const base = pageContent(page());
  for (const change of [{ head: '<link rel="x">' }, { header: '<a>Other</a>' }, { foot: 'Other foot' }, { form: 'Phone' }, { ld: '2' }, { date: '2026-11-29' }, { cls: 'b' }]) assert.equal(pageContent(page(change)), base, JSON.stringify(change));
});
test('dateOf: the ledger entry of the page, in the three forms the pages print; an unlisted page gets the base date', () => {
  const ledger = { pages: { '/faq': { lastmod: '2026-12-03' } } };
  assert.deepEqual(dateOf('/faq', ledger), { iso: '2026-12-03', label: '3 December 2026', short: '3 Dec 2026' });
  assert.equal(dateOf('/404', ledger).iso, '2026-11-22');
});
test('pathOf: the ledger key of a built address', () => {
  assert.deepEqual(['/', '/index.html', '/faq', '/faq.html', '/faq/'].map(pathOf), ['/', '/', '/faq', '/faq', '/faq']);
});

const OUT = tmpDir('housed-seo29j-');
before(() => { const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stdout + r.stderr); });
test('every sitemap URL: sitemap lastmod = ledger date = footer date = WebSite.dateModified = every on-page "Last updated"', () => {
  const ledger = readLedger('lastmod-ledger.json');
  const urls = [...fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8').matchAll(/<loc>https:\/\/www\.housed\.co\.in(\/[^<]*)<\/loc><lastmod>([^<]+)<\/lastmod>/g)];
  assert.equal(urls.length, 19);
  for (const [, p, lastmod] of urls) {
    const h = fs.readFileSync(path.join(OUT, p === '/' ? 'index.html' : `${p.slice(1)}.html`), 'utf8');
    const d = dateOf(p, ledger);
    assert.equal(lastmod, d.iso, `${p} sitemap`);
    for (const m of h.matchAll(/"dateModified":"([^"]+)"/g)) assert.equal(m[1], lastmod, `${p} dateModified`);
    for (const m of h.matchAll(/<time datetime="([^"]+)">/g)) assert.equal(m[1], lastmod, `${p} Last updated`);
    const foot = h.match(/<p class="updated">Updated ([^<]+)<\/p>/);
    if (foot) assert.equal(foot[1], d.short, `${p} footer`);
  }
});
