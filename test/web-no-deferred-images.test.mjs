// The 1-pixel placeholder (audit fix 7, 24 Nov 2026). It was never an element: src/scripts/defer-images.js held photos with `data-src` until the load event, and its comment described them as
// `<img src="(1 px placeholder)" data-src data-srcset>`; that comment shipped inline on every page that carried the script, and scanners read it as an <img> with no alt text.
// After the gallery, the room photos and the commute map got real `src` attributes, the home page's second card photo was the last held image. It has a real src now and the script is gone.
// This test keeps it that way: no page holds an image back, no page ships the script or its placeholder text, no <noscript> copy of a photo remains.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const OUT = tmpDir('housed-nodefer-');
const html = {};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].slice(1).map((m) => [m[1], m[2] === undefined ? true : decode(m[2])]));

before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of fs.readdirSync(OUT)) if (f.endsWith('.html')) html[f.slice(0, -5)] = fs.readFileSync(path.join(OUT, f), 'utf8');
});

test('no page has an <img> with data-src or data-srcset, and no page has a <noscript> copy of an image', () => {
  for (const [p, h] of Object.entries(html)) {
    assert.ok(!/<img\b[^>]*\bdata-src(set)?\b/.test(h.replace(/<script[\s\S]*?<\/script>/g, '')), `${p}: an <img> still waits on data-src`);
    assert.ok(!/<noscript>\s*<img\b/.test(h), `${p}: a noscript copy of an image remains`);
  }
});

test('no page ships the release script or the placeholder text (the comment that read like an <img>)', () => {
  for (const [p, h] of Object.entries(html)) {
    assert.ok(!h.includes('(1 px placeholder)'), `${p}: placeholder text`);
    assert.ok(!/querySelectorAll\('img\[data-src\]'\)/.test(h), `${p}: the release script`);
  }
});

test('the release script and its import are gone from the source', () => {
  assert.ok(!fs.existsSync(path.join(ROOT, 'src', 'scripts', 'defer-images.js')), 'src/scripts/defer-images.js still exists');
  for (const f of ['src/pages/index.astro', 'src/components/PropertyPage.astro', 'src/components/LandmarkPage.astro']) assert.ok(!/defer-images|deferImages/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')), `${f} still imports it`);
});

test('the home page second card photo has a real src, srcset, sizes, size and alt text, and loads lazily', () => {
  const tag = html.index.match(/<img\b[^>]*goodluck\/11_room-800\.webp[^>]*>/g).map(attrs).find((a) => a.src);
  assert.ok(tag, 'the card photo with a src');
  assert.equal(tag.src, '/img/g/goodluck/11_room-800.webp');
  assert.ok(tag.srcset && tag.sizes && tag.alt);
  assert.equal(tag.width, '800'); assert.equal(tag.height, '457');
  assert.equal(tag.loading, 'lazy'); assert.equal(tag.decoding, 'async');
});

test('every <img> in every page has an alt attribute (the scanner finding behind this change)', () => {
  for (const [p, h] of Object.entries(html)) {
    const body = h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
    for (const m of body.matchAll(/<img\b[^>]*>/g)) assert.ok(/\balt(=|\s|>|\/)/.test(m[0]), `${p}: <img> without alt: ${m[0].slice(0, 80)}`);
  }
});
