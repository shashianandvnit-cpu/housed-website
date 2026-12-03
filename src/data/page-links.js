// HS-055 task 3 (3 Dec 2026): in-content links whose anchor is a phrase written in the text itself (the structured data keeps the same words as plain text).
// The anchors are real Search Console queries (90 days to 3 Dec 2026); each phrase is written once, on the pages that carry it, and links to a page of the same PG.
export const PAGE_LINKS = {
  'PG near WTC Kharadi, Gera Commerzone': '/pg-near-offices-kharadi',
  'PG for working professionals near Kharadi': '/working-professionals-pg-kharadi',
  'PG near Viman Nagar offices for women': '/pg-near-business-parks-viman-nagar',
};
/** Wrap the first occurrence of each phrase in an anchor. Takes HTML that is already escaped; the phrases hold no character that escaping changes. */
export const linkPhrases = (html) => Object.entries(PAGE_LINKS).reduce((s, [t, href]) => s.replace(t, `<a href="${href}">${t}</a>`), html);
