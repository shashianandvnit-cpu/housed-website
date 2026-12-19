// Design audit of 29 Nov 2026, item 2 (BU/reports/website_design_audit_2026-11-29.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { page, css, PROPERTY } from './design29-build.mjs';

test('item 2: both property pages offer WhatsApp us and Call on the desktop first screen (the side card, 19 Dec 2026), with the tap counter', () => {
  for (const p of PROPERTY) {
    const card = page(p).match(/<aside class="side card"[\s\S]*?<\/aside>/)?.[0];
    assert.ok(card, p);
    assert.match(card, /href="https:\/\/wa\.me\/918000580800\?text=[^"]+"[^>]*ping="[^"]+k=wa|ping="[^"]+k=wa[^"]*"[^>]*href="https:\/\/wa\.me/);
    assert.match(card, /tel:\+918000580800/);
  }
});

test('item 2 fix: the first-screen buttons alone do not move a page date', async () => {
  const { pageContent } = await import('../scripts/lastmod-ledger.mjs');
  const doc = (row) => `<html><head><title>t</title></head><body><main>Main text.${row}</main></body></html>`;
  assert.equal(pageContent(doc('<p class="cta-row hero-row" data-x><a class="btn" href="#">WhatsApp us</a><a href="#">Call</a></p>')).replace(/\s+/g, ' '), pageContent(doc(' ')).replace(/\s+/g, ' '));
  const dates = JSON.parse(fs.readFileSync('lastmod-ledger.json', 'utf8')).pages;
  assert.ok(dates['/girls-pg-in-viman-nagar'].lastmod >= '2026-12-18'); // never goes back; the ledger sets it. 18 Dec 2026 (UTC, the ledger's date): its distances now carry the shortest Maps figure and its mode. 7 Dec 2026 (UTC, the ledger's date): its text changed again (first screen, fact block). Earlier: HS-055 (3 Dec 2026): its quick answer gained a link, so its text really changed
});
