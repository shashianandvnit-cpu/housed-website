// Pre-deploy guard on a built site (AI-59, 15 Nov 2026): for every URL in the built sitemap.xml its page must exist, carry a canonical equal to the URL, and carry no noindex
// (meta robots); robots.txt must exist and must not block everything; no host-less rule in _headers may send X-Robots-Tag: noindex. Returns a list of problems, empty when clean.
//   node scripts/dist-guard.mjs [dist-dir]     (exit 1 and the problems on stderr when anything is wrong)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOST = 'https://www.housed.co.in';
const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i')) ?? [])[2] ?? (tag.match(new RegExp(`\\s${name}\\s*=\\s*'([^']*)'`, 'i')) ?? [])[1];

export function blocksAll(robots) {
  // Groups: consecutive User-agent lines share the rules that follow them; a group blocks everything when it names * and has Disallow: /.
  let agents = [], inRules = false;
  for (const raw of robots.split(/\r?\n/)) {
    const m = raw.replace(/#.*/, '').trim().match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const k = m[1].toLowerCase(), v = m[2].trim();
    if (k === 'user-agent') { if (inRules) { agents = []; inRules = false; } agents.push(v); }
    else { inRules = true; if (k === 'disallow' && v === '/' && agents.includes('*')) return true; }
  }
  return false;
}

export function audit(dir) {
  const problems = [];
  const f = (p) => path.join(dir, p);
  if (!fs.existsSync(f('sitemap.xml'))) return ['sitemap.xml is missing'];
  const urls = [...fs.readFileSync(f('sitemap.xml'), 'utf8').matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  if (urls.length === 0) problems.push('sitemap.xml lists no URLs');
  for (const url of urls) {
    if (!url.startsWith(HOST)) { problems.push(`${url}: not on ${HOST}`); continue; }
    const p = url.slice(HOST.length) || '/';
    const file = f(p === '/' ? 'index.html' : `${p.slice(1)}.html`);
    if (!fs.existsSync(file)) { problems.push(`${url}: no built page (${path.basename(file)})`); continue; }
    const html = fs.readFileSync(file, 'utf8');
    const canon = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]).filter((t) => /\brel\s*=\s*["']?canonical\b/i.test(t));
    if (canon.length === 0) problems.push(`${url}: no canonical`);
    else if (canon.length > 1) problems.push(`${url}: ${canon.length} canonical tags`);
    else if (attr(canon[0], 'href') !== url) problems.push(`${url}: canonical is ${attr(canon[0], 'href')}`);
    for (const t of [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0])) {
      if (/\bname\s*=\s*["']?(robots|googlebot|bingbot)\b/i.test(t) && /noindex/i.test(attr(t, 'content') ?? '')) problems.push(`${url}: noindex meta (${attr(t, 'content')})`);
    }
  }
  if (!fs.existsSync(f('robots.txt'))) problems.push('robots.txt is missing');
  else if (blocksAll(fs.readFileSync(f('robots.txt'), 'utf8'))) problems.push('robots.txt blocks everything (User-agent: * with Disallow: /)');
  if (fs.existsSync(f('_headers'))) {
    let pattern = null;
    for (const raw of fs.readFileSync(f('_headers'), 'utf8').split(/\r?\n/)) {
      if (!raw.trim() || raw.trim().startsWith('#')) continue;
      if (!/^\s/.test(raw)) pattern = raw.trim();
      else if (/x-robots-tag\s*:.*noindex/i.test(raw) && pattern && pattern.startsWith('/')) problems.push(`_headers: ${pattern} sends ${raw.trim()}`);
    }
  }
  return problems;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const problems = audit(path.resolve(process.argv[2] ?? 'dist'));
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  console.log('dist-guard: clean');
}
