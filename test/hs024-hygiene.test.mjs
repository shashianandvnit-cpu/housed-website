// HS-024 hygiene (20 Nov 2026): (2) no share.google or other shortened link anywhere in the build; the two PGs' Google links are full Maps place URLs (checked to open the right place,
// 20 Nov); (3) robots.txt allows the AI crawlers; (4) the JSON-LD of both PG pages has a valid address, geo, telephone, opening hours and sameAs.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { places, sameAs } from '../src/data/site.js';
import { profiles } from '../src/data/reviews.js';
import { commute } from '../src/data/landmarks.js';
import { tmpDir } from './tmp.mjs';

const INF = 'https://www.google.com/maps/place/Housed+Infinity+PG+-+Kharadi+Branch/@18.5655977,73.945164,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2c345f8a20873:0xfb8985a584ac7c59!8m2!3d18.5655977!4d73.945164';
const GL = 'https://www.google.com/maps/place/Goodluck+Girls+PG+-+Viman+Nagar+Branch/@18.568389,73.9097348,17z/data=!3m1!4b1!4m6!3m5!1s0x3bc2c15074484a9f:0x4cc0bcc0303bee4f!8m2!3d18.568389!4d73.9097348';
const SHORT = /share\.google|maps\.app\.goo\.gl|goo\.gl\/|g\.co\/|bit\.ly|tinyurl|t\.co\/|lnkd\.in|youtu\.be/i;
const OUT = tmpDir('housed-hs024-');
const walkDir = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walkDir(path.join(d, e.name)) : [path.join(d, e.name)]));
let files = [];
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  files = walkDir(OUT).filter((f) => /\.(html|txt|json|xml)$/.test(f));
});
const ld = (h) => [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => { const j = JSON.parse(m[1]); return j['@graph'] ?? [j]; });
const lodging = (p) => ld(fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8')).find((n) => [].concat(n['@type']).includes('LodgingBusiness'));

test('the two PGs\' Google links in the data are the full Maps place URLs', () => {
  assert.equal(places.infinity.maps, INF); assert.equal(places.goodluck.maps, GL);
  assert.equal(profiles.infinity, INF); assert.equal(profiles.goodluck, GL);
  assert.ok(sameAs.includes(INF) && sameAs.includes(GL));
});
test('no built page, llms file, ai/*.json, sitemap or catalog carries a share.google or other shortened link', () => {
  for (const f of files) { const m = fs.readFileSync(f, 'utf8').match(new RegExp(`.{0,50}(${SHORT.source}).{0,30}`, 'i')); assert.ok(!m, `${path.relative(OUT, f)}: ${m && m[0]}`); }
});
test('the source has no shortened link either (data, components, pages, scripts)', () => {
  const dirs = ['src/data', 'src/components', 'src/pages', 'src/layouts', 'scripts', 'functions'].filter(fs.existsSync);
  for (const d of dirs) for (const f of walkDir(d).filter((x) => /\.(js|mjs|astro|ts)$/.test(x) && !x.includes('/drafts/'))) assert.ok(!SHORT.test(fs.readFileSync(f, 'utf8')), f);
});
for (const [page, key, url] of [['pg-in-kharadi', 'infinity', INF], ['girls-pg-in-viman-nagar', 'goodluck', GL]]) {
  test(`${page}: LodgingBusiness hasMap and sameAs are the full place URL; address, geo, telephone, openingHours are valid`, () => {
    const n = lodging(page); assert.ok(n);
    assert.equal(n.hasMap, url); assert.deepEqual(n.sameAs, [url, 'https://apps.apple.com/in/app/housed/id6702028353', 'https://play.google.com/store/apps/details?id=com.crib.housed&hl=en_IN']); // the profile first, then the two app store pages (names release, 22 Nov 2026)
    assert.equal(n.address['@type'], 'PostalAddress');
    for (const k of ['streetAddress', 'addressLocality', 'addressRegion', 'postalCode', 'addressCountry']) assert.ok(String(n.address[k] ?? '').length >= 2, k);
    assert.match(n.address.postalCode, /^\d{6}$/); assert.equal(n.address.addressCountry, 'IN');
    assert.equal(n.geo['@type'], 'GeoCoordinates');
    assert.ok(n.geo.latitude > 18.4 && n.geo.latitude < 18.7 && n.geo.longitude > 73.8 && n.geo.longitude < 74.1, 'inside Pune');
    const url0 = url.match(/@(-?[\d.]+),(-?[\d.]+)/); assert.ok(Math.abs(n.geo.latitude - +url0[1]) < 0.001 && Math.abs(n.geo.longitude - +url0[2]) < 0.001, 'geo matches the Maps place');
    assert.match(n.telephone, /^\+91\d{10}$/);
    assert.match(String(n.openingHours), /^(Mo|Tu|We|Th|Fr|Sa|Su)(-(Mo|Tu|We|Th|Fr|Sa|Su))? \d\d:\d\d-\d\d:\d\d$/);
    assert.ok(n.sameAs.every((u) => /^https:\/\//.test(u)));
    assert.ok(commute[key].places.length > 0);
  });
}
test('the Organization (home page) sameAs carries both full place URLs', () => {
  const org = ld(fs.readFileSync(path.join(OUT, 'index.html'), 'utf8')).find((n) => n['@type'] === 'Organization');
  assert.ok(org.sameAs.includes(INF) && org.sameAs.includes(GL));
});
test('robots.txt allows OAI-SearchBot, ChatGPT-User, PerplexityBot, Google-Extended and Bingbot, and blocks no one site-wide', () => {
  const r = fs.readFileSync(path.join(OUT, 'robots.txt'), 'utf8');
  for (const ua of ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Google-Extended', 'Bingbot']) assert.match(r, new RegExp(`User-agent: ${ua}\\nAllow: /`, 'i'), ua);
  assert.ok(!/^Disallow:\s*\/\s*$/m.test(r));
});
