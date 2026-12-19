// Design audit of 29 Nov 2026, item 10 (BU/reports/website_design_audit_2026-11-29.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { page, css, PROPERTY } from './design29-build.mjs';

test('item 10: every gallery photo has a 660 px file under a new name, smaller than its 800 px twin, and the strip and preload offer it', async () => {
  const { gallery } = await import('../src/data/gallery.js');
  for (const [prop, items] of Object.entries(gallery)) {
    for (const im of items) {
      for (const ext of im.avif ? ['webp', 'avif'] : ['webp']) {
        const at = (w) => `public/img/g/${prop}/${im.id}-${w}.${ext}`;
        assert.ok(fs.existsSync(at(660)), at(660));
        if (im.hw > 660) assert.ok(fs.statSync(at(660)).size < fs.statSync(at(800)).size, at(660)); // a narrower source (the INF-004 crop, 458 px) has one size only
      }
    }
  }
  for (const p of PROPERTY) {
    const h = page(p), gal = h.slice(h.indexOf('id="g-strip"'), h.indexOf('id="g-counter"'));
    const imgs = [...gal.matchAll(/<img[^>]*>/g)].map((m) => m[0]);
    for (const t of imgs) assert.match(t, /srcset="[^"]*-660\.webp 660w/);
    for (const t of imgs.slice(1)) assert.ok(t.includes('sizes="(min-width: 1024px) 22vw, calc(100vw - 40px)"'), t);
    const pre = h.match(/<link rel="preload" as="image"[^>]*imagesrcset[^>]*>/)[0].match(/imagesrcset="([^"]+)"/)[1];
    const hero = gal.match(/<source type="image\/avif" srcset="([^"]+)"/)?.[1] ?? imgs[0].match(/srcset="([^"]+)"/)[1];
    const first = h.match(/<picture class="fs-photo[^"]*">[\s\S]*?<img[^>]*srcset="([^"]+)"/)?.[1] ?? hero; // 19 Dec 2026: the preload follows the photo that is first on the page
    assert.equal(pre, first, `${p}: preload and first photo offer the same files`);
    assert.match(pre, /-660\./);
    const wide = h.match(/<link rel="preload" as="image"[^>]*media="\(min-width: 1024px\)"[^>]*>/)?.[0].match(/imagesrcset="([^"]+)"/)?.[1];
    assert.equal(wide, hero, `${p}: from 1024 px the preload is the large gallery photo`);
  }
});

test('item 10: each 660 px file has its 200 line in public/_redirects, or the catch-all would send it to the home page', () => {
  const lines = new Set(fs.readFileSync('public/_redirects', 'utf8').split('\n'));
  const files = fs.readdirSync('public/img/g', { recursive: true }).filter((f) => /-660\.(webp|avif)$/.test(f));
  assert.equal(files.length, 26);
  for (const f of files) assert.ok(lines.has(`/img/g/${f} /img/g/${f} 200`), f);
});
