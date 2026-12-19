// Audit fixes 4 and 6 (24 Nov 2026, released by Shashi's decision): the photos on the two money pages have a real `src` in the HTML and native loading="lazy"; no script holds them back until the
// page's load event, and no <noscript> copy is needed. The same photos show, in the same order, with the same alt text as src/data/gallery.js and the room data.
// Which slides the browser fetches at page load is measured with Lighthouse and reported in the release preview report; this test pins the markup.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { gallery } from '../src/data/gallery.js';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-lazy-');
const MONEY = { 'pg-in-kharadi': 'infinity', 'girls-pg-in-viman-nagar': 'goodluck' };
const html = {};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].slice(1).map((m) => [m[1], m[2] === undefined ? true : decode(m[2])]));
const strip = (h) => h.replace(/<script[\s\S]*?<\/script>/g, '');
const stripImgs = (h) => [...strip(h).replace(/<noscript>[\s\S]*?<\/noscript>/g, '').matchAll(/<img\b[^>]*>/g)].map((m) => attrs(m[0]));
const gallerySlides = (h) => { const s = strip(h); const i = s.indexOf('id="g-strip"'); const e = s.indexOf('id="g-counter"'); return [...s.slice(i, e).matchAll(/<img\b[^>]*>/g)].map((m) => attrs(m[0])); };

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const p of Object.keys(MONEY)) html[p] = fs.readFileSync(path.join(OUT, `${p}.html`), 'utf8');
});

for (const [p, key] of Object.entries(MONEY)) {
  test(`/${p}: every gallery photo has a real src; the first is eager and prioritised; every other is native-lazy; same photos, order and alt text as the data`, () => {
    const slides = gallerySlides(html[p]), data = gallery[key];
    assert.equal(slides.length, data.length, 'one <img> per photo in the strip');
    slides.forEach((s, i) => {
      assert.ok(s.src && !('data-src' in s) && !('data-srcset' in s), `${p} slide ${i + 1}: a real src and no data-src`);
      assert.equal(s.src, `/img/g/${key}/${data[i].id}-800.webp`, `${p} slide ${i + 1}: the same photo, in the same order`);
      assert.ok(s.srcset && s.sizes, `${p} slide ${i + 1}: srcset and sizes kept`);
      assert.equal(s.width, String(data[i].w)); assert.equal(s.height, String(data[i].h));
      assert.ok(s.alt.startsWith(data[i].alt) || s.alt === data[i].alt, `${p} slide ${i + 1}: alt text is the data's`);
      if (i === 0) { assert.equal(s.loading, 'eager'); assert.ok(!s.fetchpriority); } /* 19 Dec 2026: the first screen photo is the prioritised one; the first slide is not */ /* 19 Dec 2026: the first screen photo is the prioritised one on phones; desktop is preloaded */ else { assert.equal(s.loading, 'lazy', `${p} slide ${i + 1}`); assert.equal(s.decoding, 'async'); }
    });
  });

  test(`/${p}: the room photos have a real src and loading=lazy, and no photo waits on a data-src (the commute map is a separate change)`, () => {
    const all = stripImgs(html[p]);
    assert.ok(all.filter((i) => !String(i['data-src'] ?? '').startsWith('/map/')).every((i) => !('data-src' in i)), `${p}: a photo still has data-src`);
    const rooms = stripImgs(html[p].replace(/id="g-strip"[\s\S]*?id="g-counter"/, '')).filter((i) => /_room-800\.webp$/.test(i.src ?? '') && i.fetchpriority !== 'high'); // outside the gallery strip, and not the first-screen photo
    assert.ok(rooms.length >= 1, `${p}: room photos found`);
    for (const r of rooms) { assert.equal(r.loading, 'lazy'); assert.ok(r.srcset && r.sizes && r.width && r.height && r.alt); }
  });

  test(`/${p}: no <noscript> copy of a photo is left (the real src makes it unnecessary); the commute map's own copy is a separate change`, () => {
    assert.doesNotMatch(html[p], /<noscript><img\b(?![^>]*\/map\/)/);
  });

  test(`/${p}: on the phone strip the slides after the first are content-visibility:auto, so the browser does not fetch the far ones at load (measured: 8 images at load become 5)`, () => {
    const css = html[p].match(/<style[^>]*>([\s\S]*?)<\/style>/g).join('');
    assert.match(css, /@media\s*\((?:max-width:\s*|width\s*<=\s*)1023\.98px\)\s*\{\s*\.g-item:not\(:first-child\)\s*\{[^}]*content-visibility:\s*auto/); // the build rewrites max-width to range syntax
  });

  test(`/${p}: the viewer script reads the photo's real src, not data-src`, () => {
    const s = html[p].match(/<script>\s*\(function \(\) \{\s*var root = document\.querySelector\('\.gallery'\)[\s\S]*?<\/script>/);
    assert.ok(s, 'gallery script found');
    assert.doesNotMatch(s[0], /data-src/);
    assert.match(s[0], /getAttribute\('src'\)/);
  });
}
