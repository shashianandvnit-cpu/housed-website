// The one date the pages state as "last updated": the visible "Last updated" line on /pg-in-kharadi and /girls-pg-in-viman-nagar, the "Updated" line in every footer and
// WebSite.dateModified in the structured data all read it (22 Nov 2026; before this they were 21 Nov, 15 Nov and 15 Nov). Bump it with the next content change; test/web-names.test.mjs holds the three equal.
export const UPDATED = '2026-11-22';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const [y, m, d] = UPDATED.split('-').map(Number);
export const UPDATED_LABEL = `${d} ${MONTHS[m - 1]} ${y}`;        // 22 November 2026
export const UPDATED_SHORT = `${d} ${MONTHS[m - 1].slice(0, 3)} ${y}`; // 22 Nov 2026
