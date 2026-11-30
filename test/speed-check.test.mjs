// HS-021 phase 2 (19 Nov 2026): after a production deploy the site's Lighthouse (13.6.0, mobile, median of 3) reads four live pages; LCP over 2500 ms or CLS over 0.1 prints a warning, never a block.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { median, extractRun, summarizePage, warningsFor, measure, findChrome, chromeRoots, runLighthouse, PAGES, LIMITS, RUNS } from '../scripts/speed-check.mjs';
import { tmpDir } from './tmp.mjs';

const lhr = (lcp, cls, score = 0.99, v = '13.6.0') => ({ lighthouseVersion: v, categories: { performance: { score } }, audits: { 'largest-contentful-paint': { numericValue: lcp }, 'cumulative-layout-shift': { numericValue: cls } } });

test('the pages, the limits and the number of runs are the ones Shashi approved', () => {
  assert.deepEqual(PAGES, ['/', '/pg-in-kharadi', '/ac-pg-in-kharadi', '/girls-pg-in-viman-nagar']);
  assert.deepEqual(LIMITS, { lcp_ms: 2500, cls: 0.1 });
  assert.equal(RUNS, 3);
});
test('median of three is the middle value, whatever the order', () => {
  assert.equal(median([3, 1, 2]), 2); assert.equal(median([2400, 2100, 2900]), 2400); assert.equal(median([5]), 5); assert.equal(median([1, 3]), 2);
});
test('extractRun reads LCP (ms), CLS, the performance score (0 to 100) and the Lighthouse version', () => {
  assert.deepEqual(extractRun(lhr(2114.37, 0.002, 0.987)), { lcp_ms: 2114, cls: 0.002, perf: 99, version: '13.6.0' });
});
test('summarizePage takes the median of each metric over the successful runs', () => {
  const s = summarizePage([extractRun(lhr(2000, 0, 0.99)), extractRun(lhr(3000, 0.2, 0.9)), extractRun(lhr(2200, 0.01, 0.97))]);
  assert.equal(s.lcp_ms, 2200); assert.equal(s.cls, 0.01); assert.equal(s.perf, 97); assert.deepEqual(s.lcp_runs, [2000, 3000, 2200]); assert.equal(s.runs, 3);
});
test('warnings: LCP over 2500 ms or CLS over 0.1 warns, exactly at the limit does not, and each warning names the page, the value and the limit', () => {
  const ok = { '/': { lcp_ms: 2500, cls: 0.1 } };
  assert.deepEqual(warningsFor(ok), []);
  const w = warningsFor({ '/': { lcp_ms: 2501, cls: 0.1 }, '/faq': { lcp_ms: 1800, cls: 0.11 } });
  assert.equal(w.length, 2);
  assert.match(w[0], /^\/: LCP 2501 ms is over 2500 ms$/); assert.match(w[1], /^\/faq: CLS 0\.11 is over 0\.1$/);
});
test('a page with no usable result warns instead of being counted as zero', () => {
  const w = warningsFor({ '/': { error: 'lighthouse exit 1' } });
  assert.equal(w.length, 1); assert.match(w[0], /^\/: no speed result \(lighthouse exit 1\)$/);
});
test('measure runs every page RUNS times, in order, against the base URL, and returns medians plus warnings', async () => {
  const seen = [];
  const run = async (url) => { seen.push(url); return lhr(url.endsWith('/pg-in-kharadi') ? 2800 : 2000, 0.01); };
  const r = await measure({ base: 'https://example.test', run });
  assert.equal(seen.length, 12); assert.equal(seen[0], 'https://example.test/'); assert.equal(seen[3], 'https://example.test/pg-in-kharadi');
  assert.equal(r.pages['/'].lcp_ms, 2000); assert.equal(r.pages['/pg-in-kharadi'].lcp_ms, 2800);
  assert.equal(r.lighthouse_version, '13.6.0'); assert.deepEqual(r.limits, LIMITS); assert.equal(r.form_factor, 'mobile');
  assert.deepEqual(r.warnings, ['/pg-in-kharadi: LCP 2800 ms is over 2500 ms']);
});
test('a run that throws is skipped; two good runs are enough, one is not', async () => {
  let n = 0;
  const flaky = async () => { n += 1; if (n % 3 === 0) throw new Error('chrome crashed'); return lhr(2000, 0); };
  const r = await measure({ base: 'https://example.test', run: flaky });
  assert.equal(r.pages['/'].runs, 2); assert.equal(r.pages['/'].lcp_ms, 2000); assert.deepEqual(r.warnings, []);
  const bad = async (url) => { if (url.endsWith('/ac-pg-in-kharadi')) throw new Error('boom'); return lhr(2000, 0); };
  const r2 = await measure({ base: 'https://example.test', run: bad });
  assert.match(r2.pages['/ac-pg-in-kharadi'].error, /boom/); assert.equal(r2.warnings.length, 1); assert.match(r2.warnings[0], /^\/ac-pg-in-kharadi: no speed result/);
});
test('the deploy script and the speed check never block: no process.exit with a non-zero code in the speed path', () => {
  const src = fs.readFileSync('scripts/speed-check.mjs', 'utf8');
  assert.ok(!/process\.exit\((?!0\))/.test(src.split('// ---- cli ----')[0]), 'the library part has no non-zero exit');
});

// 27 Nov 2026: /Applications Google Chrome left the mini and the check was silently skipped. The default is now the Chrome for Testing build Playwright installed.
const cft = (root, rev) => {
  const p = path.join(root, `chromium-${rev}`, 'chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing');
  fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, ''); return p;
};
const tmp = () => tmpDir('housed-chrome-');
const NOWHERE = '/nonexistent/chrome';

test('the browser folders, in order: PLAYWRIGHT_BROWSERS_PATH, the mini cache on M6Data, Playwright\'s macOS default, ~/.hermes/tools', () => {
  assert.deepEqual(chromeRoots({ PLAYWRIGHT_BROWSERS_PATH: '/pw' }, '/h'), ['/pw', '/Volumes/M6Data/Mini/caches/playwright', '/h/Library/Caches/ms-playwright', '/h/.hermes/tools']);
  assert.deepEqual(chromeRoots({}, '/h'), ['/Volumes/M6Data/Mini/caches/playwright', '/h/Library/Caches/ms-playwright', '/h/.hermes/tools']);
});
test('Chrome for Testing is the default: first folder that has one, highest revision by number, ahead of an installed Google Chrome', () => {
  const empty = tmp(), a = tmp(), b = tmp(), sys = path.join(tmp(), 'Google Chrome'); fs.writeFileSync(sys, '');
  cft(a, 999); const newest = cft(a, 1248); cft(b, 2000);
  assert.equal(findChrome({ env: {}, roots: [empty, a, b], system: sys, home: empty }), newest);
});
test('CHROME_PATH wins when it exists; without any Chrome for Testing the installed Google Chrome is used', () => {
  const a = tmp(), mine = path.join(tmp(), 'my-chrome'), sys = path.join(tmp(), 'Google Chrome'); fs.writeFileSync(mine, ''); fs.writeFileSync(sys, ''); const t = cft(a, 1248);
  assert.equal(findChrome({ env: { CHROME_PATH: mine }, roots: [a], system: sys, home: a }), mine);
  assert.equal(findChrome({ env: { CHROME_PATH: NOWHERE }, roots: [a], system: sys, home: a }), t, 'a CHROME_PATH that is not there is passed over');
  assert.equal(findChrome({ env: {}, roots: [tmp()], system: sys, home: tmp() }), sys);
  assert.equal(findChrome({ env: {}, roots: [tmp()], system: NOWHERE, home: tmp() }), null);
});
test('with no browser at all the error says so, names the folders searched and CHROME_PATH, and Lighthouse is not started', () => {
  assert.throws(() => runLighthouse('https://example.test/', { bin: process.execPath, chrome: null }),
    (e) => /^no browser for Lighthouse: /.test(e.message) && e.message.includes('/Volumes/M6Data/Mini/caches/playwright') && e.message.includes('.hermes/tools') && e.message.includes('CHROME_PATH'));
});
