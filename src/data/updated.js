// The dates the pages state as "last updated", one per page, read from the committed ledger (lastmod-ledger.json): the same day the sitemap gives as <lastmod>,
// the visible "Last updated" line, the footer "Updated" line and WebSite.dateModified (29 Nov 2026; before this one typed date covered every page).
// A page's day moves only when its title, meta description or main text changes (scripts/lastmod-ledger.mjs).
import ledger from '../../lastmod-ledger.json' with { type: 'json' };

const BASE_DATE = '2026-11-22'; // for a page the ledger does not list (the 404)
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** The ledger key of an address as Astro gives it while building. */
export const pathOf = (pathname) => pathname.replace(/(index)?\.html$/, '').replace(/\/$/, '') || '/';

export const dateOf = (page, from = ledger) => {
  const iso = from.pages[page]?.lastmod ?? BASE_DATE;
  const [y, m, d] = iso.split('-').map(Number);
  return { iso, label: `${d} ${MONTHS[m - 1]} ${y}`, short: `${d} ${MONTHS[m - 1].slice(0, 3)} ${y}` }; // 22 November 2026, 22 Nov 2026
};
