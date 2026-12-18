// The pages of the 19 Dec 2026 release. Rating text and the two-button bar are on these only.
export const RELEASE = ['/pg-in-kharadi', '/ac-pg-in-kharadi', '/pg-near-offices-kharadi', '/girls-pg-in-viman-nagar', '/about'];
export const inRelease = (path) => RELEASE.includes(path.replace(/\.html$/, '').replace(/\/$/, ''));
