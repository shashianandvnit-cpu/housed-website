// HS-055 task 5 (3 Dec 2026, D2 option A): scripts/monthly-refresh-check.mjs is read-only and ships disabled: with no --run it prints that it is off and exits 0.
// With --run it lists every page with its ledger date, age in days and the source files whose facts to re-verify; pages 30 days or older are "due". It never writes a file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const LEDGER = new URL('../lastmod-ledger.json', import.meta.url).pathname;
const SCRIPT = new URL('../scripts/monthly-refresh-check.mjs', import.meta.url).pathname;
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const run = (...a) => spawnSync('node', [SCRIPT, ...a], { encoding: 'utf8' });
const ledger = JSON.parse(fs.readFileSync(LEDGER, 'utf8'));
const lineOf = (out, p) => out.split('\n').find((l) => l.split(/\s+/)[0] === p);

test('disabled by default: one line saying so, exit 0, no page list', () => {
  const r = run('--today', '2026-12-22');
  assert.equal(r.status, 0);
  assert.match(r.stdout, /disabled/i);
  assert.equal(r.stdout.trim().split('\n').length, 1);
});

test('with --run, a page dated 30 or more days before --today is due and a newer one is not', () => {
  const day = (d) => Math.round((Date.parse('2026-12-22') - Date.parse(d)) / 864e5);
  const old = Object.entries(ledger.pages).find(([, v]) => day(v.lastmod) >= 30), fresh = Object.entries(ledger.pages).find(([, v]) => day(v.lastmod) < 30);
  assert.ok(old && fresh, 'the real ledger holds an old and a recent page');
  const r = run('--run', '--today', '2026-12-22');
  assert.equal(r.status, 0);
  assert.match(lineOf(r.stdout, old[0]), /\bdue\b/);
  assert.doesNotMatch(lineOf(r.stdout, fresh[0]), /\bdue\b/);
  assert.match(lineOf(r.stdout, old[0]), new RegExp(`\\b${day(old[1].lastmod)}\\b`), 'age in days');
  assert.match(r.stdout, /offers\.js/);
});

test('it never writes: the ledger is byte-identical after both modes', () => {
  const before = sha(LEDGER);
  run('--today', '2026-12-22'); run('--run', '--today', '2026-12-22'); run('--run');
  assert.equal(sha(LEDGER), before);
});

test('the script holds no write call', () => {
  assert.doesNotMatch(fs.readFileSync(SCRIPT, 'utf8'), /writeFile|appendFile|rmSync|unlinkSync|renameSync|copyFile|mkdirSync/);
});
