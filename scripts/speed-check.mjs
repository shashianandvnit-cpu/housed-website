// Post-deploy speed check (HS-021 phase 2, approved by Shashi 19 Nov 2026): after a production deploy, the site's own Lighthouse (the 13.6.0 pinned in devDependencies), mobile,
// median of 3 runs, reads four live pages. LCP over 2500 ms or CLS over 0.1 is a WARNING, never a block; the medians go into the deploy record.
//   node scripts/speed-check.mjs [--base https://www.housed.co.in] [--json out.json]     a dry run against the live site: prints the table and the warnings, writes nothing else
// DEPLOY_SPEED_LIGHTHOUSE names the lighthouse binary (tests use a fake), DEPLOY_SPEED_BASE the site, CHROME_PATH the browser.
// Browser (27 Nov 2026): the default is the Chrome for Testing that Playwright installed (see chromeRoots below); /Applications Google Chrome is only a fallback.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { launchArgs } from './chrome-launch.mjs';

export const PAGES = ['/', '/pg-in-kharadi', '/ac-pg-in-kharadi', '/girls-pg-in-viman-nagar'];
export const LIMITS = { lcp_ms: 2500, cls: 0.1 };
export const RUNS = 3;
export const MIN_GOOD_RUNS = 2;
export const BASE = 'https://www.housed.co.in';

export const median = (xs) => { const s = [...xs].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const round = (x, d = 0) => Number(x.toFixed(d));

/** The numbers kept from one Lighthouse JSON report. */
export function extractRun(lhr) {
  return { lcp_ms: Math.round(lhr.audits['largest-contentful-paint'].numericValue), cls: round(lhr.audits['cumulative-layout-shift'].numericValue, 3), perf: Math.round(lhr.categories.performance.score * 100), version: lhr.lighthouseVersion };
}
export function summarizePage(runs) {
  return { runs: runs.length, lcp_ms: median(runs.map((r) => r.lcp_ms)), cls: round(median(runs.map((r) => r.cls)), 3), perf: median(runs.map((r) => r.perf)), lcp_runs: runs.map((r) => r.lcp_ms) };
}
export function warningsFor(pages, limits = LIMITS) {
  const out = [];
  for (const [p, s] of Object.entries(pages)) {
    if (s.error) { out.push(`${p}: no speed result (${s.error})`); continue; }
    if (s.lcp_ms > limits.lcp_ms) out.push(`${p}: LCP ${s.lcp_ms} ms is over ${limits.lcp_ms} ms`);
    if (s.cls > limits.cls) out.push(`${p}: CLS ${s.cls} is over ${limits.cls}`);
  }
  return out;
}

/** Runs every page RUNS times (in order, one after another) with `run(url)` returning a Lighthouse report; a run that throws is skipped, and a page needs MIN_GOOD_RUNS good ones. */
export async function measure({ base = BASE, run, pages = PAGES, runs = RUNS }) {
  const result = {}; let version = null;
  for (const p of pages) {
    const good = []; let lastError = '';
    for (let i = 0; i < runs; i += 1) {
      try { const r = extractRun(await run(base + p)); version ??= r.version; good.push(r); } catch (e) { lastError = e.message; }
    }
    result[p] = good.length >= MIN_GOOD_RUNS ? summarizePage(good) : { error: lastError || `only ${good.length} good run(s)` };
  }
  return { measured_at: new Date().toISOString(), lighthouse_version: version, form_factor: 'mobile', runs, limits: LIMITS, pages: result, warnings: warningsFor(result) };
}

// ---- the real Lighthouse ----
const M6_PLAYWRIGHT = '/Volumes/M6Data/Mini/caches/playwright'; // PLAYWRIGHT_BROWSERS_PATH on the mini (~/.zshenv); named here for shells that do not read it
const SYSTEM_CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const CFT = ['chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing'];
/** Folders that may hold a Playwright Chrome for Testing (chromium-<revision>), in the order they are tried. */
export const chromeRoots = (env = process.env, home = os.homedir()) => [...new Set([env.PLAYWRIGHT_BROWSERS_PATH, M6_PLAYWRIGHT, path.join(home, 'Library', 'Caches', 'ms-playwright'), path.join(home, '.hermes', 'tools')].filter(Boolean))];
const newestIn = (root, prefix) => {
  if (!fs.existsSync(root)) return null;
  const dirs = fs.readdirSync(root).filter((d) => d.startsWith(prefix)).sort((a, b) => b.localeCompare(a, 'en', { numeric: true }));
  return dirs.map((d) => path.join(root, d, ...CFT)).find((c) => fs.existsSync(c)) ?? null;
};
/** CHROME_PATH, then Playwright's Chrome for Testing (the default), then an installed Google Chrome, then puppeteer's cache. Null when none is there; nothing is ever downloaded. */
export function findChrome({ env = process.env, home = os.homedir(), roots = chromeRoots(env, home), system = SYSTEM_CHROME } = {}) {
  if (env.CHROME_PATH && fs.existsSync(env.CHROME_PATH)) return env.CHROME_PATH;
  for (const root of roots) { const c = newestIn(root, 'chromium-'); if (c) return c; }
  if (fs.existsSync(system)) return system;
  return newestIn(path.join(home, '.cache', 'puppeteer', 'chrome'), '');
}
const noBrowser = () => `no browser for Lighthouse: no Chrome for Testing in ${chromeRoots().join(', ')}, and no Google Chrome in /Applications. Set CHROME_PATH to a browser binary (see CLAUDE.md, speed check); nothing is downloaded`;
export const lighthouseBin = (cwd = process.cwd()) => process.env.DEPLOY_SPEED_LIGHTHOUSE || path.join(cwd, 'node_modules', '.bin', 'lighthouse');
/** One mobile performance run through the site's own lighthouse binary; throws with a short reason on any failure. */
export function runLighthouse(url, { bin = lighthouseBin(), chrome = findChrome() } = {}) {
  if (!fs.existsSync(bin)) throw new Error(`lighthouse not found at ${bin}`);
  if (!chrome) throw new Error(noBrowser());
  const env = { ...process.env, CHROME_PATH: chrome, NO_UPDATE_NOTIFIER: '1' };
  const r = spawnSync(bin, [url, '--form-factor=mobile', '--only-categories=performance', '--output=json', '--output-path=stdout', '--quiet', `--chrome-flags=${launchArgs('--no-sandbox').join(' ')}`], { encoding: 'utf8', env, maxBuffer: 128 * 1024 * 1024, timeout: 240000 });
  if (r.error) throw new Error(`lighthouse could not start: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`lighthouse exit ${r.status ?? r.signal}: ${(r.stderr || '').trim().slice(-120)}`);
  try { return JSON.parse(r.stdout); } catch { throw new Error('lighthouse printed no JSON'); }
}

export const formatTable = (m) => ['page'.padEnd(28) + 'LCP ms'.padStart(8) + 'CLS'.padStart(8) + 'perf'.padStart(6) + '  LCP runs',
  ...Object.entries(m.pages).map(([p, s]) => s.error ? `${p.padEnd(28)}  no result: ${s.error}` : `${p.padEnd(28)}${String(s.lcp_ms).padStart(8)}${String(s.cls).padStart(8)}${String(s.perf).padStart(6)}  ${s.lcp_runs.join(', ')}`)].join('\n');

/** The whole check for the deploy script: never throws, never exits; returns null when it could not run. */
export async function speedCheck({ base = process.env.DEPLOY_SPEED_BASE || BASE, log = console.log, warn = console.error } = {}) {
  try {
    log(`deploy: speed check: Lighthouse mobile, median of ${RUNS}, ${PAGES.length} live pages on ${base}`);
    const m = await measure({ base, run: async (u) => runLighthouse(u) });
    if (Object.values(m.pages).every((s) => s.error)) throw new Error(Object.values(m.pages)[0].error);
    log(formatTable(m));
    for (const w of m.warnings) warn(`deploy: WARNING: ${w}`);
    if (!m.warnings.length) log(`deploy: speed check: LCP and CLS within the limits (${LIMITS.lcp_ms} ms, ${LIMITS.cls}) on all pages`);
    return m;
  } catch (e) { warn(`deploy: speed check not run (${e.message}); the deploy is unaffected`); return null; }
}

// ---- cli ----
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const a = process.argv.slice(2), v = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; };
  const m = await speedCheck({ base: v('--base') || process.env.DEPLOY_SPEED_BASE || BASE });
  if (m && v('--json')) fs.writeFileSync(v('--json'), JSON.stringify(m, null, 2) + '\n');
}
