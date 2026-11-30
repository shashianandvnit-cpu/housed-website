// SEO audit fixes, item b (29 Nov 2026): the commute card's H2 on /pg-in-kharadi is a question; the list under it is unchanged.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-seo29b-');
let card;
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stdout + r.stderr);
  card = fs.readFileSync(path.join(OUT, 'pg-in-kharadi.html'), 'utf8').match(/<section class="sec sec--commute[\s\S]*?<\/section>/)[0];
});
test('H2: How far is Housed Infinity PG from Kharadi IT parks?', () => {
  assert.equal(card.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)[1], 'How far is Housed Infinity PG from Kharadi IT parks?');
});
test('the list is the same seven places and distances as before', () => {
  assert.deepEqual([...card.matchAll(/<span class="nm">([^<]*)<\/span> <span class="t">([^<]*)<\/span>/g)].map((m) => `${m[1]} ${m[2]}`), [
    'EON IT Park Phase 1 1.8 km, Phase 2 2.2 km', 'City Vista 1.5 km', 'Panchshil Business Hub 1.6 km', 'BNY (Prestige Alphatech) 1.4 km', 'World Trade Center (WTC) Kharadi 1.8 km', 'ITPP 1.8 km', 'Gera Commerzone 2.1 km']);
});
