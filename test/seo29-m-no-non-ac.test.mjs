// 29 Nov 2026 item m (Shashi, 29 Nov 12:33 IST): Single Non-AC at Infinity is not marketed. No page, llms file or JSON in the build names the room or gives its ₹15,000.
// The "15,000" check is scoped to Infinity: Goodluck's Double starts from ₹15,000, so pages of the Goodluck PG and pages that cover both PGs may carry that figure.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpDir } from './tmp.mjs';

const OUT = tmpDir('housed-seo29m-');
// Every page of the Infinity PG alone.
const INFINITY = ['pg-in-kharadi', 'ac-pg-in-kharadi', 'pg-near-eon-it-park', 'pg-near-offices-kharadi', 'working-professionals-pg-kharadi', 'single-room-pg-in-kharadi', 'single-or-double-room-in-kharadi'];
const NO_AC = /non[-\s]?a\/?c\b|non[-\s]air|without\s+(an?\s+)?(a\/?c\b|air)/i;
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const text = (s) => decode(s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim();
const read = (f) => fs.readFileSync(path.join(OUT, f), 'utf8');
let files;
before(() => {
  const r = spawnSync('npx', ['astro', 'build', '--outDir', OUT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  files = fs.readdirSync(OUT, { recursive: true }).filter((f) => /\.(html|txt|json|xml)$/.test(f) && path.basename(f) !== '_routes.json');
});

test('no Infinity page carries ₹15,000 or a room without AC, in text, meta tags or JSON-LD', () => {
  for (const p of INFINITY) {
    const h = decode(read(`${p}.html`));
    assert.ok(!/15,?000/.test(h), `${p}: ${h.match(/.{60}15,?000.{20}/)?.[0]}`);
    assert.ok(!NO_AC.test(h), `${p}: ${h.match(new RegExp(`.{60}(${NO_AC.source}).{20}`, 'i'))?.[0]}`);
  }
});

test('no built file names a Non-AC room, and none ties ₹15,000 to Infinity', () => {
  assert.ok(files.includes('llms.txt') && files.includes('llms-full.txt') && files.some((f) => f.startsWith('ai')));
  for (const f of files) {
    const s = read(f);
    assert.ok(!/non[-\s]?a\/?c\b/i.test(s), `${f} names a Non-AC room`);
    // Everywhere else the only ₹15,000 is Goodluck's Double, which always reads as a starting price ("from", or schema minPrice).
    for (const m of s.matchAll(/15,?000/g)) {
      const around = text(s.slice(Math.max(0, m.index - 220), m.index + 90));
      assert.ok(/\bfrom\b|minPrice|double sharing is ₹15,000|Double sharing/i.test(around), `${f}: …${around.slice(-120)}`);
    }
  }
});

test('the comparison page keeps Single AC and Double Sharing AC exactly, and says nothing about a room being unavailable', () => {
  const h = read('single-or-double-room-in-kharadi.html');
  const rows = [...h.match(/<table[\s\S]*?<\/table>/)[0].matchAll(/<tr>\s*<th scope="row">([\s\S]*?)<\/th>([\s\S]*?)<\/tr>/g)].map((m) => [text(m[1]), text(m[2])]);
  assert.deepEqual(rows, [['Single AC', '₹17,000 One person, no roommates'], ['Double Sharing AC', '₹10,000 Two people only']]);
  assert.ok(!/unavailable|not available|no longer|discontinued|only (an )?AC|all rooms are/i.test(text(h)));
});

test('the comparison page FAQPage answers are the visible answers', () => {
  const h = read('single-or-double-room-in-kharadi.html');
  const faq = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])['@graph'] ?? [JSON.parse(m[1])]).find((n) => n['@type'] === 'FAQPage');
  const sec = h.match(/<section[^>]*aria-labelledby="faqs"[\s\S]*?<\/section>/)[0];
  const visible = [...sec.matchAll(/<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map((m) => [text(m[1]), text(m[2])]);
  assert.deepEqual(faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]), visible);
});
