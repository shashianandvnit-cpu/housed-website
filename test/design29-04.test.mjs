// Design audit of 29 Nov 2026, item 4 (BU/reports/website_design_audit_2026-11-29.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { page, css, PROPERTY } from './design29-build.mjs';

test('item 4: the h4 to h6 sub-headings of the summary block are not smaller than body text', () => {
  assert.match(css('pg-in-kharadi'), /\[aria-labelledby="?dt-h"?\] :?is\(h4,h5,h6\)\{font-size:1rem\}/);
});
