// Design audit of 29 Nov 2026, item 3 (BU/reports/website_design_audit_2026-11-29.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { page, css, PROPERTY } from './design29-build.mjs';

test('item 3: a lone second price card takes the whole row', () => {
  assert.match(css('pg-in-kharadi'), /\.pc-row \.pc:last-child:nth-child\((even|2n)\)\{grid-column:1\s?\/\s?-1\}/);
});
