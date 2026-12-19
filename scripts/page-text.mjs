// The readable text of a built page, as Markdown, for llms-full.txt: from the H1 to the footer, without the booking form, scripts and
// styles. Sentences about curfew or visitors are left out (decision DC2: no curfew or visiting rules in the AI-facing files).
const unescape = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const DC2 = /curfew|visitor|visiting rule/i;
const NOISE = /^(\d+ \/ \d+|WhatsApp( us)?( Call [\d ]+| Book a visit)?|Call [\d ]+)$/; // gallery counter and button labels
const BLOCK = /<\/?(?:div|p|ul|ol|section|aside|main|details|summary|address|figure|figcaption|tr|td|th|table|br)\b[^>]*>/g;

/** offset: heading depth added to the page's own (the H1 becomes level 1 + offset) so a page nests under the llms-full.txt sections. */
/** DC2 for an FAQ list: drop a question that is about curfew or visitors; drop those sentences from an answer; drop the item if nothing is left. */
export const withoutDc2 = (faqs) => faqs.flatMap((f) => {
  if (DC2.test(f.q)) return [];
  const a = f.a.split(/(?<=[.!?])\s+/).filter((s) => !DC2.test(s)).join(' ');
  return a ? [{ ...f, a }] : [];
});

// A flat-cost table becomes one list line per row, each value after its column name: cell by cell, a price would stand without its PG.
const flatRows = (table) => {
  const [head, ...body] = [...table.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((r) => [...r[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((c) => c[1]));
  const caption = table.match(/<caption[^>]*>([\s\S]*?)<\/caption>/)?.[1] ?? '';
  return `<p>${caption}</p><ul>${body.map(([item, ...cells]) => `<li>${item}: ${cells.map((c, i) => `${head[i + 1]} ${c}`).join('; ')}</li>`).join('')}</ul>`;
};

export const pageMarkdown = (html, offset = 1) => {
  let h = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>|<!--[\s\S]*?-->/g, '');
  const i = h.indexOf('<h1'), j = h.indexOf('<footer');
  h = h.slice(i < 0 ? 0 : i, j > i ? j : undefined);
  h = h.replace(/<aside[^>]*id="visit"[\s\S]*?<\/aside>/g, '').replace(/<div id="wa-form"[\s\S]*?<\/div>/g, '')
    .replace(/<(select|label|button)\b[\s\S]*?<\/\1>/g, '').replace(/<input\b[^>]*>/g, '')
    .replace(/<table class="cmp" data-flat[\s\S]*?<\/table>/g, flatRows).replace(/<legend class="sr">[^<]*<\/legend>/g, '');
  h = h.replace(/<h([1-6])\b[^>]*>/g, (_, n) => `\n\n${'#'.repeat(Math.min(+n + offset, 6))} `).replace(/<\/h[1-6]>/g, '\n')
    .replace(/<li\b[^>]*>/g, '\n- ').replace(BLOCK, '\n');
  const t = unescape(h.replace(/<[^>]+>/g, ' '));
  const out = [];
  for (const raw of t.split('\n')) {
    let line = raw.replace(/\s+/g, ' ').trim().replace(/ ([,.;:!?)])/g, '$1').replace(/\( /g, '(');
    if (!line || line === '-' || NOISE.test(line)) continue;
    const head = line.match(/^(#{1,6} |- )/)?.[0] ?? '';
    const body = line.slice(head.length);
    const kept = body.split(/(?<=[.!?])\s+/).filter((s) => !DC2.test(s));
    if (!kept.length) continue;
    line = head + kept.join(' ');
    if (out.at(-1) !== line) out.push(line);
  }
  // blank line before a heading
  return out.flatMap((l) => (l.startsWith('#') ? ['', l, ''] : [l])).join('\n').replace(/\n{3,}/g, '\n\n').trim();
};
