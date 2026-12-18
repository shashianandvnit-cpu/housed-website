// Design audit of 29 Nov 2026, item 5 (BU/reports/website_design_audit_2026-11-29.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { page, css, PROPERTY } from './design29-build.mjs';

test('item 5: body text is 16 px on phones', () => {
  const c = css('pg-in-kharadi');
  assert.equal(c.match(/--f-m:\s*([^;}]+)/)[1], '1rem');
  // 19 Dec 2026 release: the glance list is gone (item 10)
});
