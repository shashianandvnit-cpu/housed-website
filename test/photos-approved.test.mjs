// 19 Dec 2026: every photo on a sitemap page is a library photo approved for the website (src/data/photo-library.json, copied from the columns
// approved_for_website / website_note of assets/photos/manifest.csv). Ad approval is a different column and is not read here.
// Logos (/img/brand/) and the Google map pictures (/img/map/) are not library photos.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { tmpDir } from './tmp.mjs';
import { gallery } from '../src/data/gallery.js';
import { offers } from '../src/data/offers.js';

const sharp = createRequire(import.meta.url)('sharp');
const OUT = tmpDir('housed-photos-');
const library = JSON.parse(fs.readFileSync('src/data/photo-library.json', 'utf8'));
const approved = new Set(library.filter((p) => p.website !== 'no').map((p) => p.site));
const base = (url) => url.replace(/(-(400|660|800|1200|1600))?\.(webp|avif|jpe?g|png)$/, '');
const photos = (s) => [...new Set([...s.matchAll(/\/img\/(?!brand\/|map\/)[\w./-]+\.(?:webp|avif|jpe?g|png)/g)].map((m) => base(m[0])))];
let pages;

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const sitemap = fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8');
  pages = [...sitemap.matchAll(/<loc>https:\/\/www\.housed\.co\.in([^<]*)<\/loc>/g)].map((m) => {
    const p = m[1] === '/' || m[1] === '' ? '/index' : m[1];
    return { url: m[1] || '/', html: fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8') };
  });
});

test('all 20 sitemap pages are read', () => assert.equal(pages.length, 20));
test('every photo on every page is approved for the website', () => {
  assert.deepEqual(pages.flatMap(({ url, html }) => photos(html).filter((p) => !approved.has(p)).map((p) => `${url} ${p}`)), []);
});

// Shashi's order, 19 Dec 2026 11:38 (manifest ids in the comments). Collages last.
const ORDER = {
  infinity: ['02_room', '06_bathroom', '16_lounge', '17_dining', '10_reception', '15_reception', '01_exterior', '09_corridor', '11_corridor', '07_collage', '08_collage'],
  goodluck: ['06_room', '11_room', '03_room', '05_bathroom', '02_common-area', '10_entrance', '09_common-area', '07_common-area', '15_common-area', '01_exterior', '08_exterior'],
};
test('galleries are in the approved order', () => {
  for (const [p, ids] of Object.entries(ORDER)) assert.deepEqual(gallery[p].map((g) => g.id), ids, p);
});
test('first screen and room cards use the approved picks', async () => {
  const { firstPhoto } = await import('../src/data/first-photo.js');
  assert.equal(firstPhoto('infinity').im.id, '02_room');
  assert.equal(firstPhoto('goodluck').im.id, '06_room');
  assert.deepEqual(offers.infinity.rooms.map((r) => r.photo), ['02_room', '07_collage']);
  const girls = fs.readFileSync('src/pages/girls-pg-in-viman-nagar.astro', 'utf8');
  assert.deepEqual([...girls.matchAll(/name: '(Triple|Double) sharing', photo: (null|'[\w-]+')/g)].map((m) => `${m[1]} ${m[2]}`), ["Triple null", "Double '11_room'"]);
});
test('crop-photos: the four cropped rows point at files cut to the recorded box, and the uncropped files are not served', async () => {
  const { CROPS } = await import('../scripts/crop-photos.mjs');
  assert.deepEqual(library.filter((p) => p.website === 'conditional').map((p) => p.id), CROPS.map((c) => c.id));
  for (const c of CROPS) {
    const row = library.find((p) => p.id === c.id);
    assert.equal(row.site, `/img/g/${c.property}/${c.name}`);
    const m = await sharp(`public${row.site}-1600.webp`).metadata();
    assert.deepEqual([m.width, m.height], [c.box.width, c.box.height], c.id);
    assert.ok(!fs.readdirSync(`public/img/g/${c.property}`).some((f) => f.startsWith(`${c.replaces}-`)), `${c.replaces} still served`);
  }
});
test('GL-009 is approved (Shashi, 19 Dec 11:41) and follows GL-010 in the Goodluck gallery; INF-007 is the Double AC card until a double-room photo is shot', () => {
  assert.equal(library.find((p) => p.id === 'GL-009').website, 'yes');
  assert.equal(library.find((p) => p.id === 'GL-009').site, '/img/g/goodluck/09_common-area');
  assert.equal(library.find((p) => p.id === 'INF-007').site, `/img/g/infinity/${offers.infinity.rooms[1].photo}`);
});

// The first photo of a page, per screen width, is the one preloaded for that width.
const DESKTOP = 1366, PHONE = 390;
const bodyAt = (html, width) => {
  const hidden = width >= 1024 ? 'm-only' : 'd-only';
  return html.slice(html.indexOf('<body')).replace(/<script[\s\S]*?<\/script>/g, '').replace(new RegExp(`<(picture|div)[^>]*class="[^"]*\\b${hidden}\\b[^"]*"[\\s\\S]*?</\\1>`, 'g'), '');
};
const imgs = (html, width) => [...bodyAt(html, width).matchAll(/<img\b[^>]*\/img\/(?!brand\/|map\/)[^>]*>/g)].map((m) => photos(m[0])[0]);
const applies = (media, width) => !media || (media.includes('min-width') ? width >= 1024 : width < 1024);
test('each page preloads the photo that is first on it, phone and desktop', () => {
  const wrong = [];
  for (const { url, html } of pages) for (const width of [PHONE, DESKTOP]) {
    const links = [...html.matchAll(/<link rel="preload" as="image"[^>]*>/g)].map((m) => m[0]);
    if (!links.length) continue;
    const got = links.filter((l) => applies(l.match(/media="([^"]*)"/)?.[1], width)).flatMap(photos);
    const want = imgs(html, width)[0];
    if (got.length !== 1 || got[0] !== want) wrong.push(`${url} @${width}: preloads ${got.join(' ') || 'nothing'}, first photo ${want}`);
  }
  assert.deepEqual(wrong, []);
});
test('HeroPhoto (hero.js): the AC and landmark pages with a desktop photo beside the H1 do not show the same photo again below it', () => {
  for (const { url, html } of pages.filter((p) => p.html.includes('fs-photo d-only'))) {
    const hero = html.match(/<figure class="hero-photo[\s\S]*?<\/figure>/)?.[0], side = html.match(/<picture class="fs-photo d-only">[\s\S]*?<\/picture>/)[0];
    if (hero) assert.notEqual(photos(hero)[0], photos(side.replace(/<source[^>]*>/, ''))[0], url);
  }
});
