// The duplicate-text limits skip the cost-table block, named by its component (Shashi, 19 Dec 2026). Covers: scripts/cost-block.mjs,
// scripts/kharadi-duplication.mjs and src/components/FlatCompare.astro. The exemption must cover that block and nothing else.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { page } from './design29-build.mjs';
import { withoutCostBlock } from '../scripts/cost-block.mjs';
import { measure, PAGES, sentences } from '../scripts/kharadi-duplication.mjs';

const block = (body) => `<section class="prose flat" data-component="FlatCompare" aria-labelledby="compare">${body}</section>`;

test('only a section named FlatCompare is taken out', () => {
  const kept = '<p>a</p><section class="prose">b</section><section data-component="Other">c</section><div data-component="FlatCompare">d</div>';
  assert.equal(withoutCostBlock(`${kept}${block('<h2>x</h2>')}<p>e</p>`), `${kept}<p>e</p>`);
});

test('a sentence outside the block still counts against the limit; the same sentence inside it does not', () => {
  const same = '<p>This sentence has well over five words in it.</p>';
  const shares = (body) => Object.values(measure(Object.fromEntries(PAGES.map((p) => [p, `<h1>${p} page heading here now</h1>${body}<footer></footer>`]))).res).map((r) => r.share > 0);
  assert.deepEqual(shares(same), [true, true, true]);
  assert.deepEqual(shares(block(same)), [false, false, false]);
  assert.deepEqual(shares(`${block(same)}${same}`), [true, true, true]);
});

test('only the duplicate measure skips the block: sentences(), which other wording guards read, still sees it', () => {
  const h = `<h1>A page heading of some length</h1>${block('<p>This sentence has well over five words in it.</p>')}<footer></footer>`;
  assert.ok(sentences(h).some((s) => /well over five words/i.test(s)), JSON.stringify(sentences(h)));
});

test('on the built Kharadi pages the exemption is one cost-table block, with no heading or intro of the page in it', () => {
  for (const p of ['pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-eon-it-park', 'pg-near-offices-kharadi', 'single-room-pg-in-kharadi', 'working-professionals-pg-kharadi']) {
    const h = page(p), blocks = h.match(/<section [^>]*data-component="FlatCompare"[^>]*>[\s\S]*?<\/section>/g) ?? [];
    assert.equal(blocks.length, 1, p);
    assert.equal(withoutCostBlock(h), h.replace(blocks[0], ''), p);
    assert.match(blocks[0], /data-flat/, p);
    assert.doesNotMatch(blocks[0].slice(10), /<section|<h1|class="lede"|class="page-h"/, p);
  }
});
