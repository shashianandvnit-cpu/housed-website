// The Google reviews block (HS-022 E, 19 Nov 2026), version A: 3 to 6 excerpts as plain HTML, the reviewer's first name, one "Read on Google" link to the profile.
// No stars, no rating, no count, no date, no review markup (no itemprop, no JSON-LD). Returns '' when there is nothing to show, so the page prints nothing at all.
// The text comes from googleReviews in src/data/reviews.js; the profile link from profiles in the same file.
export const MAX_EXCERPTS = 6;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const firstName = (name) => { const w = String(name ?? '').trim().split(/\s+/)[0] ?? ''; return w ? w.charAt(0).toUpperCase() + w.slice(1) : ''; };
const httpsUrl = (u) => (/^https:\/\/[^\s"'<>]+$/.test(String(u ?? '').trim()) ? String(u).trim() : '');

const CSS = '<style>.gr-block .gr-list{display:grid;gap:14px;margin:0;padding:0}.gr-block .gr-q{margin:0;padding:14px 16px;background:var(--ground);border:1px solid var(--rule);border-radius:var(--r-card);line-height:1.55}.gr-block .gr-q blockquote{margin:0}@media (max-width:599.98px){.gr-block .gr-q{padding-inline:0;border-width:1px 0 0;border-radius:0;background:none}}.gr-block .gr-q figcaption{margin:8px 0 0;font-weight:700}.gr-block .gr-more{margin:16px 0 0}</style>';

/** @param {{excerpts: {name: string, quote: string}[] | undefined, profileUrl: string, property: string}} a */
export function reviewsBlockHtml({ excerpts, profileUrl, property }) {
  const items = (Array.isArray(excerpts) ? excerpts : []).map((r) => ({ name: firstName(r?.name), quote: String(r?.quote ?? '').trim() })).filter((r) => r.name && r.quote).slice(0, MAX_EXCERPTS);
  const link = httpsUrl(profileUrl);
  if (!items.length || !link) return '';
  return `<section class="sec gr-block gr-${esc(property)}" aria-labelledby="gr-h">${CSS}<h2 id="gr-h">What do residents say?</h2><div class="gr-list">${items.map((r) => `<figure class="gr-q"><blockquote><p>“${esc(r.quote)}”</p></blockquote><figcaption>${esc(r.name)}</figcaption></figure>`).join('')}</div><p class="gr-more"><a class="linkblock" href="${esc(link)}" rel="noopener">Read on Google</a></p></section>`;
}
