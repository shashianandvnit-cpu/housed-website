// Design audit of 29 Nov 2026, item 1 (BU/reports/website_design_audit_2026-11-29.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { page, css, PROPERTY } from './design29-build.mjs';

test('item 1: /contact has the sticky bar with both WhatsApp buttons and Call', () => {
  const bars = [...page('contact').matchAll(/<div class="cta-bar">([\s\S]*?)<\/div>/g)];
  assert.equal(bars.length, 1);
  assert.equal(bars[0][1].match(/href="https:\/\/wa\.me\/918000580800/g)?.length, 2);
  assert.match(bars[0][1], /href="tel:\+918000580800"/);
});
