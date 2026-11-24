// The Kharadi LCP changes: an AVIF hero that is really smaller, and below-the-fold photos and the map held until after load.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gallery } from '../src/data/gallery.js';

const read = (f) => fs.readFileSync(f, 'utf8');

test('every gallery photo flagged avif has all three AVIF files, each smaller than its WebP twin', () => {
  let flagged = 0;
  for (const [prop, items] of Object.entries(gallery)) for (const im of items) {
    if (!im.avif) continue;
    flagged++;
    for (const w of [400, 800, 1200]) {
      const a = `public/img/g/${prop}/${im.id}-${w}.avif`, b = `public/img/g/${prop}/${im.id}-${w}.webp`;
      assert.ok(fs.existsSync(a), `${a} missing`);
      assert.ok(fs.statSync(a).size < fs.statSync(b).size, `${a} is not smaller than its WebP`);
    }
  }
  assert.ok(flagged >= 1);
  assert.equal(gallery.infinity[0].avif, true, 'the Kharadi hero is the AVIF one');
  assert.equal(gallery.goodluck[0].avif, true, 'the Goodluck hero is the AVIF one');
  assert.ok(!gallery.infinity.slice(1).some((i) => i.avif) && !gallery.goodluck.slice(1).some((i) => i.avif), 'only the first photo of each PG is AVIF');
});

test('only the first photo is eager and carries the AVIF source; every other gallery photo has a real src and native lazy loading (24 Nov 2026: no longer held until the load event)', () => {
  const g = read('src/components/Gallery.astro');
  assert.match(g, /<source type="image\/avif"/);
  assert.match(g, /fetchpriority="high"/);
  assert.equal((g.match(/fetchpriority="high"/g) || []).length, 1);
  assert.match(g, /<img src=\{`\$\{base\}-800\.webp`\} srcset=\{srcset\}[^>]*loading="lazy" decoding="async" \/>/);
  assert.ok(!/data-src|<noscript>/.test(g.replace(/<script is:inline>[\s\S]*$/, '')), 'no held image and no noscript copy in the markup');
  // the lightbox reads the photo's real address
  assert.match(g, /el\.getAttribute\('src'\)\.replace\('-800\.webp', '-1600\.webp'\)/);
});

test('the hero decodes off the main thread (decoding=async): a sync AVIF decode is a long task on a slow phone', () => {
  const g = read('src/components/Gallery.astro');
  assert.match(g, /loading="eager" decoding="async" fetchpriority="high"/);
  assert.ok(!/decoding="sync"/.test(g));
});

test('the property page gives its room photos a real src with native lazy loading, holds the map, runs the release script once, and preloads the hero with its type', () => {
  const p = read('src/components/PropertyPage.astro');
  assert.match(p, /<img src=\{`\$\{r\.base\}-800\.webp`\} srcset=\{variants\(r\.base\)\}[^>]*loading="lazy" decoding="async" \/>/);
  assert.ok(!/<noscript><img src=\{`\$\{r\.base\}/.test(p), 'no noscript copy of a room photo');
  assert.match(p, /<CommuteCard which=\{c\.key\} defer noTimes=\{c\.noTimes\} note=\{c\.commuteNote\} heading=\{c\.commuteHeading\} \/>/);
  assert.equal((p.match(/defer-images\.js\?raw/g) || []).length, 1);
  assert.match(p, /type: 'image\/avif'/);
  const base = read('src/layouts/Base.astro');
  assert.match(base, /type=\{preload\.type\}/);
});

test('the commute card holds the map only when asked: the AC and working-women pages keep their lazy map; the landmark pages ask (AI-74 batch 2, 15 Nov 2026: their 100 KB+ map PNG no longer competes with the first photo)', () => {
  const c = read('src/components/CommuteCard.astro');
  assert.match(c, /defer = false/);
  for (const f of ['src/pages/ac-pg-in-kharadi.astro', 'src/pages/working-women-pg-viman-nagar.astro']) assert.ok(!/CommuteCard[^>]*defer/.test(read(f)), f);
  const l = read('src/components/LandmarkPage.astro');
  assert.match(l, /<CommuteCard which=\{l\.key\} defer /);
  assert.match(l, /<script is:inline set:html=\{deferImages\} \/>/, 'the landmark page ships the release script');
});

test('held images are invisible boxes of their real size until released (no alt-text flash, no layout shift)', () => {
  const css = read('src/styles/global.css');
  assert.match(css, /img\[data-src\]\{visibility:hidden\}/);
  const g = read('src/components/Gallery.astro'), c = read('src/components/CommuteCard.astro');
  assert.match(g, /<img src=[^>]*width=\{im\.w\} height=\{im\.h\}/); // gallery photos carry their real size too (24 Nov 2026)
  assert.match(c, /<img data-src=\{mapSrc\} width="600" height="300"/);
});
