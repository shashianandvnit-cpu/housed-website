// The cost-table block (component FlatCompare) repeats by design across the pages of one area, so the duplicate-text limits skip it and
// nothing else (Shashi, 19 Dec 2026). The page's own H1, intro and sections are outside it and count as before.
export const withoutCostBlock = (html) => html.replace(/<section [^>]*data-component="FlatCompare"[^>]*>[\s\S]*?<\/section>/g, '');
