// The two property names, exactly as the Google Business Profiles show them (read live 22 Nov 2026, Shashi's step 0):
//   Housed Infinity PG - Kharadi Branch      Goodluck Girls PG - Viman Nagar Branch
// `gbp` in site.js is the one source; this file derives everything else that names a property, so a title, an H1, og:site_name, schema and the AI files cannot drift apart.
// Neither profile name contains a men's word (Infinity's profile category reads "Boys' hostel"; the category is not the name and is not used on the site).
import { places } from './site.js';

export const NAME = { infinity: places.infinity.gbp, goodluck: places.goodluck.gbp };
export const SHORT = { infinity: places.infinity.short, goodluck: places.goodluck.short };
/** og:site_name and og:image:alt on a page that covers both PGs (home, FAQ, contact, rules, terms, privacy, guide, sitemap, 404). */
export const BOTH = `${SHORT.infinity} and ${SHORT.goodluck}`;

/** Questions carry the property name as a prefix ("Housed Infinity PG: How much is a PG in Kharadi?"), unless the question already says it. */
export const named = (key, q) => (q.includes(SHORT[key]) ? q : `${SHORT[key]}: ${q}`);
export const namedFaqs = (key, list) => list.map((f) => ({ ...f, q: named(key, f.q) }));
