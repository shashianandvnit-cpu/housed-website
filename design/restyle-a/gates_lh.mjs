// Mobile Lighthouse, six pages, median of 3, live build and branch build on the same local server, runs interleaved
// (the method of the 29 Nov release). Usage: node design/restyle-a/gates_lh.mjs <beforeDist> <afterDist> <out.json>
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { findChrome, lighthouseBin } from '../../scripts/speed-check.mjs';
import { serve, PAGES } from './gates_serve.mjs';

const [beforeDir, afterDir, outFile] = process.argv.slice(2);
const chrome = findChrome(), bin = lighthouseBin();
const once = (url) => new Promise((ok, no) => {
  let out = '';
  const c = spawn(bin, [url, '--form-factor=mobile', '--only-categories=performance', '--output=json', '--output-path=stdout', '--quiet', '--chrome-flags=--headless=new', '--blocked-url-patterns=*google*', '--blocked-url-patterns=*housed.co.in*'], { env: { ...process.env, CHROME_PATH: chrome, NO_UPDATE_NOTIFIER: '1' } });
  c.stdout.on('data', (d) => { out += d; });
  c.on('close', (code) => { try { ok(JSON.parse(out)); } catch { no(new Error('lighthouse exit ' + code + ' ' + url)); } });
});
// one retry: the first Chrome start on the mini can time out
const lh = async (url) => { try { return await once(url); } catch (e) { console.log('retry after: ' + e.message); return once(url); } };
const med = (x) => [...x].sort((a, b) => a - b)[1];
const builds = [['before', await serve(beforeDir)], ['after', await serve(afterDir)]];
const out = { started: new Date().toISOString(), results: {} };
for (const page of PAGES) {
  const runs = { before: [], after: [] };
  for (let i = 0; i < 3; i += 1) for (const [name, site] of builds) {
    const j = await lh(site.url + page), a = j.audits;
    if (j.runtimeError) throw new Error(j.runtimeError.message);
    runs[name].push({ v: j.lighthouseVersion, perf: Math.round(j.categories.performance.score * 100), lcp: Math.round(a['largest-contentful-paint'].numericValue), cls: +a['cumulative-layout-shift'].numericValue.toFixed(3), tbt: Math.round(a['total-blocking-time'].numericValue), kb: +(a['total-byte-weight'].numericValue / 1024).toFixed(1) });
  }
  out.results[page] = Object.fromEntries(Object.entries(runs).map(([n, r]) => [n, { ...Object.fromEntries(['perf', 'lcp', 'cls', 'tbt', 'kb'].map((k) => [k, med(r.map((x) => x[k]))])), runs: r }]));
  console.log(page, ['before', 'after'].map((n) => { const m = out.results[page][n]; return n + ': perf ' + m.perf + ' lcp ' + m.lcp + ' (' + m.runs.map((x) => x.lcp).join(',') + ') cls ' + m.cls + ' tbt ' + m.tbt + ' kb ' + m.kb; }).join(' | '));
}
builds.forEach(([, s]) => s.close());
out.finished = new Date().toISOString();
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
console.log('lighthouse', out.results['/'].after.runs[0].v, out.started, out.finished);
