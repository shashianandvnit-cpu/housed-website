// 29 Nov 2026 audit item h: the 404 page names no canonical URL, no language alternates and no structured data. Every other page keeps all three.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const OUT = 'dist';
const read = (f) => fs.readFileSync(`${OUT}/${f}`, 'utf8');
const count = (h, re) => (h.match(re) || []).length;
const CANON = /<link rel="canonical"/g;
const HREFLANG = /<link rel="alternate" hreflang=/g;
const LD = /<script type="application\/ld\+json">/g;

test('the 404 has no canonical, no hreflang and no JSON-LD, and stays noindex', () => {
  const h = read('404.html');
  assert.equal(count(h, CANON), 0, 'canonical');
  assert.equal(count(h, HREFLANG), 0, 'hreflang');
  assert.equal(count(h, LD), 0, 'JSON-LD');
  assert.match(h, /<meta name="robots" content="noindex/);
});

test('every other page keeps one canonical, both hreflang lines and its JSON-LD', () => {
  const pages = fs.readdirSync(OUT).filter((f) => f.endsWith('.html') && f !== '404.html');
  assert.ok(pages.length >= 20);
  for (const f of pages) {
    const h = read(f);
    assert.equal(count(h, CANON), 1, `${f} canonical`);
    assert.equal(count(h, HREFLANG), 2, `${f} hreflang`);
    assert.ok(count(h, LD) >= 1, `${f} JSON-LD`);
  }
});
