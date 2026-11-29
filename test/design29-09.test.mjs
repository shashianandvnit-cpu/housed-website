// Design audit of 29 Nov 2026, item 9 (BU/reports/website_design_audit_2026-11-29.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { OUT, page, css, PROPERTY } from './design29-build.mjs';

test('item 9: header, page header, price block and sticky bar each sit in a landmark', () => {
  for (const f of fs.readdirSync(OUT).filter((f) => f.endsWith('.html'))) {
    const h = page(f.slice(0, -5));
    assert.match(h, /<header class="hd">[\s\S]*?<\/details>\s*<\/header>/, `${f}: header`);
    const count = (re) => (h.match(re) ?? []).length;
    assert.equal(count(/<div role="region" aria-label="Introduction">\s*<section class="page-h">/g), count(/<section class="page-h">/g), `${f}: page header`);
    assert.equal(count(/<div class="prices"/g), count(/<div class="prices" role="region" aria-label="Prices">/g), `${f}: prices`);
    assert.equal(count(/<aside aria-label="Contact">\s*<div class="cta-bar">/g), count(/<div class="cta-bar">/g), `${f}: sticky bar`);
  }
});
