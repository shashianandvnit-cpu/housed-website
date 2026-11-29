// Design audit of 29 Nov 2026, item 2 (BU/reports/website_design_audit_2026-11-29.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { page, css, PROPERTY } from './design29-build.mjs';

test('item 2: both property pages offer WhatsApp us and Call on the desktop first screen, with the tap counter and no phone number text', () => {
  for (const p of PROPERTY) {
    const top = page(p).slice(page(p).indexOf('<h1'), page(p).indexOf('<section class="gallery"'));
    const row = top.match(/<div class="d-only"[^>]*>\s*<p class="cta-row hero-row"[^>]*>([\s\S]*?)<\/p>/)?.[1];
    assert.ok(row, p);
    assert.match(row, /<a class="btn" href="https:\/\/wa\.me\/918000580800\?text=[^"]+" ping="[^"]+k=wa[^"]*"[^>]*>WhatsApp us<\/a>/);
    assert.match(row, /<a class="btn btn--ghost" href="tel:\+918000580800" ping="[^"]+k=call[^"]*"[^>]*>Call<\/a>/);
    assert.doesNotMatch(row.replace(/<[^>]+>/g, ' '), /80005/);
    assert.match(css(p), /\.title \.btn--ghost\{[^}]*color:#fff/);
  }
});
