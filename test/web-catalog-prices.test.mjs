// CLAUDE.md: prices come only from offers.js. scripts/gen-catalog.mjs held the same four price phrases as literals (found in the 22 Nov review, section 6b); it now reads offers.js.
// The generated catalog must keep saying exactly what offers.js says, and the generator must hold no ₹ literal of its own.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { offers } from '../src/data/offers.js';

const row = (key, k) => offers[key].rows.find((r) => r.k === k).v;
const catalog = JSON.parse(fs.readFileSync(new URL('../public/ai-catalog.json', import.meta.url), 'utf8'));
const desc = (id) => catalog.entries.find((e) => e.identifier.endsWith(`:${id}`)).description;

test('gen-catalog.mjs holds no price literal: every ₹ figure comes from offers.js', () => {
  const src = fs.readFileSync(new URL('../scripts/gen-catalog.mjs', import.meta.url), 'utf8');
  assert.deepEqual(src.match(/₹\s?\d[\d,]*/g) ?? [], []);
});

test('the catalog states the Infinity prices exactly as offers.js does', () => {
  const single = row('infinity', 'Single AC'), dbl = row('infinity', 'Double Sharing AC, per person');
  for (const id of ['page:pg-in-kharadi', 'page:pg-near-eon-it-park']) assert.ok(desc(id.split(':')[1]).includes(`Single AC ${single} and Double Sharing AC ${dbl} per person per month`), id);
});

test('the catalog states the Goodluck prices exactly as offers.js does', () => {
  const t = row('goodluck', 'Triple sharing'), d = row('goodluck', 'Double sharing'), b = row('goodluck', 'Bigger double room');
  const rents = `triple sharing is ${t} a month and double sharing is ${d}, or ${b} for the bigger double room.`;
  // 8 Dec 2026: the property entry already opens with the PG's name, so its price clause follows "where" instead of naming it again.
  assert.ok(desc('girls-pg-in-viman-nagar').includes(`where ${rents}`));
  assert.ok(desc('pg-near-symbiosis-viman-nagar').includes(`At Goodluck Girls PG, ${rents}`));
});
