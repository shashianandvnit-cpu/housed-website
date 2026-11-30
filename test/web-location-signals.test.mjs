// Location signals (Shashi 23 Nov 2026, branch web-location-signals-2026-11-23). Checked on a real build.
// areaServed on each money page's LodgingBusiness names the PG's own area as a Place with Wikidata and Wikipedia sameAs, and the area its Config address names (street or colony).
// IDs looked up 23 Nov 2026: Wikidata Q6400523 "Kharadi" (neighbourhood, Pune; en.wikipedia.org/wiki/Kharadi) and Q36123 "Viman Nagar" (neighbourhood; en.wikipedia.org/wiki/Vimannagar).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { places } from '../src/data/site.js';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-loc-');
const html = {};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const text = (h) => decode(h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim();
const ld = (p) => [...html[p].matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const nodes = (p) => ld(p).flatMap((b) => b['@graph'] ?? [b]);
const lodging = (p) => nodes(p).find((n) => [].concat(n['@type']).includes('LodgingBusiness'));

const MONEY = {
  'pg-in-kharadi': { key: 'infinity', area: 'Kharadi', sub: 'Tulaja Bhawani Nagar, Kharadi', other: /Viman/i, wd: 'https://www.wikidata.org/wiki/Q6400523', wp: 'https://en.wikipedia.org/wiki/Kharadi' },
  'girls-pg-in-viman-nagar': { key: 'goodluck', area: 'Viman Nagar', sub: 'Mhada Colony, Viman Nagar', other: /Kharadi/i, wd: 'https://www.wikidata.org/wiki/Q36123', wp: 'https://en.wikipedia.org/wiki/Vimannagar' },
};

let sitemapPaths = [];
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walk(OUT)) if (f.endsWith('.html')) html[path.relative(OUT, f).replace(/\.html$/, '')] = fs.readFileSync(f, 'utf8');
  const sm = path.join(OUT, 'sitemap.xml');
  if (fs.existsSync(sm)) sitemapPaths = [...fs.readFileSync(sm, 'utf8').matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1].replace('https://www.housed.co.in', '').replace(/\/$/, '') || '/');
});

for (const [p, c] of Object.entries(MONEY)) {
  test(`/${p}: areaServed is the PG's own area as a Place with Wikidata and Wikipedia sameAs, and the area its address names`, () => {
    const lb = lodging(p);
    const areas = [].concat(lb.areaServed);
    assert.equal(areas.length, 2, 'two entries: the area and the street or colony in the Config address');
    for (const a of areas) assert.equal(a['@type'], 'Place');
    const main = areas.find((a) => a.name === c.area);
    assert.ok(main, `a Place named ${c.area}`);
    assert.deepEqual([...main.sameAs].sort(), [c.wd, c.wp].sort());
    assert.equal(main.containedInPlace?.name, 'Pune');
    assert.ok(areas.some((a) => a.name === c.sub), `a Place named ${c.sub}`);
    assert.ok(places[c.key].address.includes(c.sub.split(',')[0]), 'the street or colony is in the Config address');
  });

  test(`/${p}: areaServed never names the other property's area`, () => {
    const lb = lodging(p);
    assert.doesNotMatch(JSON.stringify(lb.areaServed), c.other);
  });

  test(`/${p}: the pin code is printed in the visible address, and in the markup`, () => {
    assert.match(text(html[p]), new RegExp(`${places[c.key].address.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`.replace(/\s+/g, '\\s+')));
    assert.match(places[c.key].address, /\b411014$/);
    assert.equal(lodging(p).address.postalCode, '411014');
  });

  test(`/${p}: no rating or review count anywhere in its markup`, () => {
    const all = JSON.stringify(ld(p));
    assert.doesNotMatch(all, /aggregateRating|ratingValue|reviewCount|ratingCount|"Review"/);
  });
}

test('the Wikidata and Wikipedia links name no Housed page and are not shared across the two PGs', () => {
  const a = JSON.stringify(lodging('pg-in-kharadi').areaServed), b = JSON.stringify(lodging('girls-pg-in-viman-nagar').areaServed);
  assert.ok(!a.includes('Q36123') && !a.includes('Vimannagar'));
  assert.ok(!b.includes('Q6400523') && !b.includes('wiki/Kharadi'));
});

test('link graph guard: every sitemap URL is linked from at least one other sitemap page (no orphans)', () => {
  assert.ok(sitemapPaths.length >= 11, `sitemap read (${sitemapPaths.length} URLs)`);
  const inbound = new Map(sitemapPaths.map((u) => [u, new Set()]));
  for (const from of sitemapPaths) {
    const key = from === '/' ? 'index' : from.slice(1);
    const h = html[key];
    assert.ok(h, `built page for ${from}`);
    const body = h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
    for (const m of body.matchAll(/<a\s[^>]*href="([^"#?]*)/g)) {
      const t = m[1].replace('https://www.housed.co.in', '').replace(/\/$/, '') || '/';
      if (t !== from && inbound.has(t)) inbound.get(t).add(from);
    }
  }
  const orphans = [...inbound].filter(([, s]) => s.size === 0).map(([u]) => u);
  assert.deepEqual(orphans, [], `orphans: ${orphans.join(', ')}`);
});

test('the two money pages stay separate: /pg-in-kharadi has no link to /girls-pg-in-viman-nagar in the page body (design rule, infinityOnly)', () => {
  const body = html['pg-in-kharadi'].replace(/<script[\s\S]*?<\/script>/g, '');
  assert.ok(!/href="(https:\/\/www\.housed\.co\.in)?\/girls-pg-in-viman-nagar/.test(body));
});
