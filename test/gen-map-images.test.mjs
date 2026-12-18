// scripts/gen-map-images.mjs --only <property> (18 Dec 2026): fetch one property's map, so one change costs one Static Maps call, not two.
// These runs point --from at a closed local port: nothing here can reach Google or the live Function.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const run = (...a) => spawnSync('node', ['scripts/gen-map-images.mjs', '--dry-run', '--from', 'http://127.0.0.1:9', ...a], { encoding: 'utf8' });

test('--only names a known property or the script stops before any request', () => {
  const r = run('--only', 'nowhere');
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /--only needs one of: infinity, goodluck/);
});

test('--only infinity asks for the Infinity map only (the one failed request is the Infinity URL)', () => {
  const r = run('--only', 'infinity');
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /127\.0\.0\.1:9\/map\/infinity\.png\?v=|fetch failed|ECONNREFUSED/);
  assert.doesNotMatch(r.stdout + r.stderr, /goodluck/);
});
