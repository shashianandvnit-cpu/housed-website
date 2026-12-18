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
test('the list is the same places as before, with the shortest Google Maps distance and its mode (18 Dec 2026), AP4 Tech Park added, closest first (18 Dec 2026)', () => {
  assert.deepEqual([...card.matchAll(/<span class="nm">([^<]*)<\/span> <span class="t">([^<]*)<\/span>/g)].map((m) => `${m[1]} ${m[2]}`), [
    'City Vista 0.7 km walk', 'AP4 Tech Park 1.0 km walk', 'Panchshil Business Hub 1.4 km by road', 'ITPP 1.4 km by road', 'BNY (Prestige Alphatech) 1.5 km by road', 'EON IT Park Phase 1 1.8 km, Phase 2 2.2 km by road', 'World Trade Center (WTC) Kharadi 1.8 km walk', 'Gera Commerzone 2.1 km walk']);
});
