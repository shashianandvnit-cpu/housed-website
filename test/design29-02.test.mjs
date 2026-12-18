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
    assert.match(css(p), /\.title \.btn--ghost\{[^}]*color:var\(--text\)/); // Garden restyle, 30 Nov 2026: the title band is light, so the Call outline is ink, not white
  }
});

test('item 2 fix: the first-screen buttons alone do not move a page date', async () => {
  const { pageContent } = await import('../scripts/lastmod-ledger.mjs');
  const doc = (row) => `<html><head><title>t</title></head><body><main>Main text.${row}</main></body></html>`;
  assert.equal(pageContent(doc('<p class="cta-row hero-row" data-x><a class="btn" href="#">WhatsApp us</a><a href="#">Call</a></p>')).replace(/\s+/g, ' '), pageContent(doc(' ')).replace(/\s+/g, ' '));
  const dates = JSON.parse(fs.readFileSync('lastmod-ledger.json', 'utf8')).pages;
  assert.equal(dates['/girls-pg-in-viman-nagar'].lastmod, '2026-12-18'); // 18 Dec 2026 (UTC, the ledger's date): its distances now carry the shortest Maps figure and its mode. 7 Dec 2026 (UTC, the ledger's date): its text changed again (first screen, fact block). Earlier: HS-055 (3 Dec 2026): its quick answer gained a link, so its text really changed
});
