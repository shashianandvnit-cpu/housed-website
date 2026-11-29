// Design audit of 29 Nov 2026, item 6 (BU/reports/website_design_audit_2026-11-29.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { page, css, PROPERTY } from './design29-build.mjs';

test('item 6: stand-alone links are 44 px tall', () => {
  const rule = css('index').match(/\.rating a,\.solo>a\{([^}]*)\}/)?.[1] ?? ''; // the minifier reorders declarations
  for (const d of ['position:relative', 'display:inline-flex', 'align-items:center', 'min-height:44px']) assert.ok(rule.includes(d), d);
  // The class sits on the parent: other tests pin the exact <a href="…">…</a> markup.
  for (const href of ['/single-room-pg-in-kharadi', '/pg-near-symbiosis-viman-nagar', '/pg-near-eon-it-park']) assert.match(page('index'), new RegExp(`class="[^"]*solo"[^>]*>\\s*<a href="${href}"`), href);
  for (const p of PROPERTY) {
    const alone = [...page(p).matchAll(/<(?:div|p) class="((?:terms|lead)[^"]*)"[^>]*>\s*<a [^>]*>[^<]*<\/a>\s*<\/(?:div|p)>/g)].map((m) => m[1]);
    assert.ok(alone.length >= 1, p);
    for (const c of alone) assert.match(c, /\bsolo\b/, `${p}: ${c}`);
  }
});
