// Design audit of 29 Nov 2026, item 7 (BU/reports/website_design_audit_2026-11-29.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { page, css, PROPERTY } from './design29-build.mjs';

test('item 7: running text is capped at 62 characters wide', () => {
  assert.match(css('faq'), /\.lede,\.page-h p:not\(\.cta-row\),\.quick \.qa p,\.prose p:not\(\.cta-row\),\.prose li,\.faq-list details p,\.sec \.lead\{max-width:62ch\}/);
});
