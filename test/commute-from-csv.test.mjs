// scripts/commute-from-csv.mjs (18 Dec 2026): km and mode for both PGs come from the readings CSV (commuteMeta.csv.distances); Kharadi `min` still comes from the drive-minutes CSV.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const run = (...a) => spawnSync('node', ['scripts/commute-from-csv.mjs', ...a], { encoding: 'utf8' });

test('the check passes on the real files and covers both PGs', () => {
  const r = run();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /landmarks\.js matches the CSVs/);
  assert.match(r.stdout, /goo .*Symbiosis Centre/);
  assert.match(r.stdout, /AP4 Tech Park .*1\.0 km walk/);
});

test('--write puts km and mode from the readings CSV into landmarks.js whatever was there, and the check passes afterwards', () => {
  const dir = tmpDir('cfc-');
  const file = path.join(dir, 'landmarks.js');
  const src = fs.readFileSync('src/data/landmarks.js', 'utf8')
    .replace(/(id: 'ap4-tech-park'[^\n]*?km: )1\.0([^\n]*?mode: ')walk/, "$199.9$2road")
    .replace(/(id: 'symbiosis-scmc'[^\n]*?km: )0\.9/, '$17.7');
  fs.writeFileSync(file, src);
  assert.equal(run('--file', file).status, 1, 'the wrong numbers are caught');
  const w = run('--write', '--file', file);
  assert.equal(w.status, 0, w.stdout + w.stderr);
  assert.equal(fs.readFileSync(file, 'utf8'), fs.readFileSync('src/data/landmarks.js', 'utf8'));
  assert.equal(run('--file', file).status, 0);
});

test('compute-commute.mjs keeps the Maps km: OSRM may only write the free-flow seconds and the minutes', () => {
  const s = fs.readFileSync('scripts/compute-commute.mjs', 'utf8');
  assert.match(s, /src\.replace\(re, `\$1\$\{p\.km\}/);
});
