// Design audit of 29 Nov 2026, item 8 (BU/reports/website_design_audit_2026-11-29.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { page, css, PROPERTY } from './design29-build.mjs';

test('item 8: the rent table on both property pages is left-aligned and ruled; the Goodluck table shows no price or room it must not', () => {
  for (const p of PROPERTY) {
    const rule = (re) => css(p).match(re)?.[1] ?? '';
    assert.ok(rule(/\.cmp\[data-pricing\] caption\{([^}]*)\}/).includes('text-align:left'), p);
    const cells = rule(/\.cmp\[data-pricing\] th,\.cmp\[data-pricing\] td\{([^}]*)\}/);
    assert.ok(cells.includes('text-align:left'), p);
    assert.doesNotMatch(cells, /(^|;)color:|font-size/);
    const table = page(p).match(/<table[^>]*data-pricing[\s\S]*?<\/table>/)[0].replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(table, /non[- ]?ac|four|\bmin(ute)?s?\b|upgrade/i, p);
    // 19 Dec 2026: the girls table has an AC column ("Extra charge"); only that header and those cells are taken out before the ban.
    if (p.startsWith('girls')) assert.doesNotMatch(page(p).match(/<table[^>]*data-pricing[\s\S]*?<\/table>/)[0].replace(/<th scope="col"[^>]*>AC<\/th>|<td data-l="AC"[^>]*>Extra charge<\/td>/g, ' ').replace(/<[^>]+>/g, ' '), /single|\bAC\b/i);
  }
});

test('item 8 fix: a wider rent table would scroll inside its box, not the page', () => {
  for (const p of PROPERTY) assert.match(css(p), /\.cmp-wrap\{overflow-x:auto\}/, p);
});
