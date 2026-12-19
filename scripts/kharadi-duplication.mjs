// Exact-sentence duplication of the three Kharadi pages, measured as in BU/reports/skills_diagnostic_2026-10-10/area2_website.md section 3b:
// visible main-body text (from the H1 to the footer), sentences of 5 or more words, case-folded exact match. A page's share is the words of its
// sentences that also appear, exactly, on one of the other two pages, over the words of all its 5+ word sentences. Paraphrase is not counted.
// The duplicate measure alone leaves out the cost-table block (component FlatCompare, cost-block.mjs); sentences() still returns it, because other
// wording guards read it.
//   node scripts/kharadi-duplication.mjs <dist-dir | https://www.housed.co.in>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withoutCostBlock } from './cost-block.mjs';

export const PAGES = ['pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-eon-it-park'];
const unescape = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const BLOCK = /<\/?(?:div|p|li|ul|ol|h[1-6]|section|aside|main|details|summary|address|figure|figcaption|tr|td|th|table|br|label|option|select)\b[^>]*>/g;

export const sentences = (html) => {
  let h = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>|<!--[\s\S]*?-->/g, '');
  const i = h.indexOf('<h1'), j = h.indexOf('<footer');
  h = h.slice(i < 0 ? 0 : i, j > i ? j : undefined);
  const t = unescape(h.replace(BLOCK, '\n').replace(/<[^>]+>/g, ' '));
  const out = [];
  for (const raw of t.split('\n')) {
    const line = raw.replace(/\s+/g, ' ').trim();
    if (!line) continue;
    for (const s of line.split(/(?<=[.!?])\s+(?=[A-Z0-9₹"“(])/)) {
      const x = s.trim().replace(/\s+/g, ' ');
      if (x.split(' ').length >= 5) out.push(x.toLowerCase());
    }
  }
  return out;
};

const words = (s) => s.split(' ').length;
/** html: { 'pg-in-kharadi': '<html>', ... } -> { page: { words, dup, share } } */
export const measure = (html) => {
  const S = Object.fromEntries(PAGES.map((p) => [p, sentences(withoutCostBlock(html[p]))]));
  const res = {};
  for (const p of PAGES) {
    const others = new Set(PAGES.filter((q) => q !== p).flatMap((q) => S[q]));
    const total = S[p].reduce((n, s) => n + words(s), 0);
    const dup = S[p].filter((s) => others.has(s)).reduce((n, s) => n + words(s), 0);
    res[p] = { words: total, dup, share: total ? Math.round((1000 * dup) / total) / 10 : 0 };
  }
  return { res, sentences: S };
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const src = process.argv[2];
  if (!src) { console.error('usage: node scripts/kharadi-duplication.mjs <dist-dir | base-url>'); process.exit(2); }
  const html = {};
  for (const p of PAGES) {
    html[p] = /^https?:/.test(src)
      ? await (await fetch(`${src.replace(/\/$/, '')}/${p}`, { headers: { 'user-agent': 'Mozilla/5.0' } })).text()
      : fs.readFileSync(path.join(src, `${p}.html`), 'utf8');
  }
  const { res } = measure(html);
  for (const [p, r] of Object.entries(res)) console.log(`${p.padEnd(24)} sentence words ${String(r.words).padStart(5)}  duplicated ${String(r.dup).padStart(4)}  share ${r.share.toFixed(1)}%`);
  process.exit(Object.values(res).every((r) => r.share < 15) ? 0 : 1);
}
