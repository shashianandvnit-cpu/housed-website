import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (f) => fs.readFileSync(f, 'utf8');
// Every page under src/pages except the 404 is a route that must be in the sitemap and have its own 200 and its two 301 lines.
const routes = fs.readdirSync('src/pages').filter((f) => f.endsWith('.astro') && f !== '404.astro').map((f) => (f === 'index.astro' ? '/' : `/${f.replace('.astro', '')}`));

test('there are twenty routes (the HTML sitemap since AI-62), including the AC page, the working-women page, /contact, the four local-search pages and the guide', () => {
  assert.equal(routes.length, 20); // 19 Dec 2026: + /about // 21 Nov 2026: + /single-or-double-room-in-kharadi; 29 Nov: /pg-in-viman-nagar is now a 301
  assert.ok(routes.includes('/single-room-pg-in-kharadi'));
  assert.ok(routes.includes('/ac-pg-in-kharadi'));
  assert.ok(routes.includes('/working-women-pg-viman-nagar'));
});

// The sitemap is written by the build (astro.config.mjs) with the build date as lastmod; test/seo-meta.test.mjs checks it on a real build.

test('every route has a 200 line; the property, landmark, AC and FAQ pages also redirect /x/ and /x.html', () => {
  const lines = new Set(read('public/_redirects').split('\n').map((l) => l.trim().replace(/\s+/g, ' ')));
  for (const r of routes) {
    assert.ok(lines.has(`${r} ${r} 200`), `${r} has no 200 line`);
    if (r === '/') { assert.ok(lines.has('/index.html / 301')); continue; }
    if (!['/pg-in-kharadi', '/ac-pg-in-kharadi', '/girls-pg-in-viman-nagar', '/working-women-pg-viman-nagar', '/faq', '/pg-near-eon-it-park', '/pg-near-symbiosis-viman-nagar', '/contact', '/pg-near-business-parks-viman-nagar', '/working-professionals-pg-kharadi', '/pg-near-offices-kharadi', '/single-room-pg-in-kharadi', '/single-or-double-room-in-kharadi', '/pg-guide-kharadi-viman-nagar', '/sitemap'].includes(r)) continue; // the others have no variants today
    assert.ok(lines.has(`${r}/ ${r} 301`), `${r}/ has no 301`);
    assert.ok(lines.has(`${r}.html ${r} 301`), `${r}.html has no 301`);
  }
});

test('the fonts the stylesheet names are in public/fonts and listed in _redirects', () => {
  const css = read('src/styles/global.css');
  const urls = [...css.matchAll(/url\((\/fonts\/[^)]+)\)/g)].map((m) => m[1]);
  assert.deepEqual(urls.sort(), ['/fonts/hanken-grotesk.woff2', '/fonts/manrope-rupee.woff2', '/fonts/vollkorn-600.woff2']); // Garden restyle, 30 Nov 2026; Manrope kept for the rupee sign only
  const red = read('public/_redirects');
  for (const u of urls) { assert.ok(fs.existsSync(`public${u}`), u); assert.ok(red.includes(`${u} ${u} 200`), u); }
  assert.ok(fs.statSync('public/fonts/vollkorn-600.woff2').size < 20000);
  assert.ok(urls.reduce((n, u) => n + fs.statSync(`public${u}`).size, 0) <= 33900); // no heavier than the Manrope + Newsreader pair it replaces (33,900 bytes)
  for (const f of ['OFL-Vollkorn.txt', 'OFL-HankenGrotesk.txt', 'OFL-Manrope.txt']) assert.ok(fs.existsSync(`public/fonts/${f}`), f);
});

test('the navigation and the footer link to the AC page and both landmark pages', () => {
  const base = read('src/layouts/Base.astro'), foot = read('src/components/SiteFooter.astro');
  for (const h of ['/pg-in-kharadi', '/ac-pg-in-kharadi', '/girls-pg-in-viman-nagar', '/working-women-pg-viman-nagar', '/pg-near-eon-it-park', '/pg-near-symbiosis-viman-nagar', '/faq']) assert.ok(base.includes(`'${h}'`), `nav: ${h}`);
  for (const h of ['/ac-pg-in-kharadi', '/working-women-pg-viman-nagar', '/pg-near-eon-it-park', '/pg-near-symbiosis-viman-nagar']) assert.ok(foot.includes(`href="${h}"`), `footer: ${h}`);
});

test('the Kharadi page links to the AC page and the Goodluck page to the working-women page', () => {
  assert.match(read('src/pages/pg-in-kharadi.astro'), /href: '\/ac-pg-in-kharadi'/);
  assert.match(read('src/pages/girls-pg-in-viman-nagar.astro'), /href: '\/working-women-pg-viman-nagar'/);
});

test('the generated catalog and the stylesheet have no navy, cream or coral', () => {
  const cat = JSON.parse(read('public/ai-catalog.json'));
  assert.ok(cat.entries.some((e) => e.url.endsWith('/ac-pg-in-kharadi')));
  assert.ok(cat.entries.some((e) => e.url.endsWith('/working-women-pg-viman-nagar')));
  const css = read('src/styles/global.css').toLowerCase();
  for (const bad of ['1f2d5c', 'f5efe', 'faf3e', 'ff6b6b', 'e1e9ff', '#fff7c2']) assert.ok(!css.includes(bad), bad);
});
