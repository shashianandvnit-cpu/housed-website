// Audit ticket 02 (19 Nov 2026): Goodluck security reads "24x7 CCTV" and "three-tier security" (operator, 19 Nov): the "24-hour female security guard" phrasings are gone. Infinity security wording is unchanged.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-audit02-');
const files = {};
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of walk(OUT)) if (/\.(html|txt|json|xml)$/.test(f)) files[path.relative(OUT, f)] = fs.readFileSync(f, 'utf8');
});
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const THREE_TIER = 'society gate guards 24x7, a lady caretaker and a male guard for our building';

test('no Goodluck "24-hour female security guard" phrasing remains anywhere', () => {
  for (const [f, t] of Object.entries(files)) assert.ok(!/24-hour female|female (security )?guard|guard is on duty 24 hours|on duty 24 hours/i.test(decode(t)), `${f}`);
});

test('Goodluck security pages say three-tier security with the gate guards, the lady caretaker and the male guard', () => {
  for (const p of ['working-women-pg-viman-nagar', 'faq', 'index', 'pg-guide-kharadi-viman-nagar']) assert.ok(decode(files[`${p}.html`]).includes(THREE_TIER), p);
  assert.match(decode(files['working-women-pg-viman-nagar.html']), /CCTV runs 24x7/);
});

test('Infinity security wording is unchanged: no three-tier, caretaker or gate-guard wording on Infinity pages', () => {
  for (const p of ['pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-eon-it-park', 'single-room-pg-in-kharadi', 'working-professionals-pg-kharadi', 'pg-near-offices-kharadi']) assert.ok(!/three-tier|lady caretaker|gate guards/i.test(decode(files[`${p}.html`])), p);
  assert.match(decode(files['ac-pg-in-kharadi.html']), /biometric entry, 24\/7 CCTV and a security guard/);
});
