// Footer extras (HS-022 B, 19 Nov 2026): the map embed and the social links, both from data files that stay empty until the Housed Marketing chat sends the embed code and the
// profile list. Empty means nothing is printed. A page of one PG shows nothing of the other (infinityOnly, goodluckOnly, as in SiteFooter.astro).
import { places } from './site.js';

const EMBED = /^https:\/\/www\.google\.com\/maps\/embed\?[^\s"'<>]+$/;
/** The embed URL from either the URL itself or the pasted iframe code; '' unless it is a Google Maps embed over https. */
export function mapSrc(value) {
  const v = String(value ?? '').trim();
  const m = v.match(/^<iframe\b[^>]*?\bsrc\s*=\s*"([^"]+)"/i);
  const url = (m ? m[1] : v).replace(/&amp;/g, '&').trim();
  return EMBED.test(url) ? url : '';
}
const shown = (flags) => ({ infinity: !flags?.goodluckOnly, goodluck: !flags?.infinityOnly });
export function footerMaps(embeds, flags) {
  const s = shown(flags);
  return ['infinity', 'goodluck'].filter((k) => s[k]).map((k) => ({ key: k, src: mapSrc(embeds?.[k]), title: `Map of ${places[k]?.short ?? k}` })).filter((m) => m.src);
}
export function footerSocials(list, flags) {
  const s = shown(flags);
  return (Array.isArray(list) ? list : []).filter((x) => x && String(x.label ?? '').trim() && /^https:\/\/[^\s"'<>]+$/.test(String(x.url ?? '').trim()) && (!x.property || s[x.property]))
    .map((x) => ({ label: String(x.label).trim(), url: String(x.url).trim() }));
}
