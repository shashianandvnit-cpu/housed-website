// GET /map/<property>.png: the commute map of one PG. The Static Maps URL is built from src/data/landmarks.js, Google is called from here with the key
// from the MAPS_STATIC_KEY secret and Referer https://www.housed.co.in/ (what the key's website restriction matches), and the image is kept at the
// edge for 30 days, so Google is called about once per property per month, not once per visitor. The browser only ever talks to this site, and the
// key never leaves the Worker: it is not in the page, the response, the error bodies or the logs.
import { commute, staticMapUrl, mapVersion } from '../../src/data/landmarks.js';

export const MAX_AGE = 2592000; // 30 days
export const CACHE_CONTROL = `public, max-age=${MAX_AGE}, stale-while-revalidate=86400`;
const REFERER = 'https://www.housed.co.in/';

const fail = (status, text) => new Response(text, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });

/**
 * The whole handler, with its dependencies passed in so the tests can stub them.
 * request: the incoming Request; params.property: "infinity.png"; env.MAPS_STATIC_KEY: the secret;
 * cache: a Cache (caches.default in production); fetchImpl: fetch; waitUntil: context.waitUntil.
 */
export async function serveMap({ request, params, env, cache, fetchImpl = fetch, waitUntil = () => {} }) {
  const m = /^([a-z0-9-]+)\.png$/.exec(String(params.property ?? ''));
  if (!m || !Object.hasOwn(commute, m[1])) return fail(404, 'Not found');
  const property = m[1];

  // The cache key is the path plus the map's own fingerprint, never the visitor's query string, which must not mint entries (each would be a paid
  // Google call). A changed landmark or pin colour changes the fingerprint, so the old image is not served for the rest of its 30 days.
  const cacheKey = new Request(new URL(`/map/${property}.png?v=${mapVersion(property)}`, request.url).href);
  const hit = await cache?.match(cacheKey);
  if (hit) return hit;

  const apiKey = env?.MAPS_STATIC_KEY;
  if (!apiKey) { console.error(`map ${property}: MAPS_STATIC_KEY is not available to this deployment`); return fail(502, 'Map unavailable'); }

  let upstream;
  try {
    upstream = await fetchImpl(staticMapUrl(property, apiKey), { headers: { Referer: REFERER, Accept: 'image/png,image/*' }, redirect: 'manual' });
  } catch {
    // The error text of a failed fetch can carry the URL, key included, so it is never logged or returned.
    console.error(`map ${property}: Google request failed`);
    return fail(502, 'Map unavailable');
  }
  const type = upstream.headers.get('content-type') ?? '';
  if (!upstream.ok || !type.startsWith('image/')) {
    console.error(`map ${property}: Google answered ${upstream.status} ${type.split(';')[0]}`);
    return fail(502, 'Map unavailable');
  }

  const res = new Response(await upstream.arrayBuffer(), {
    status: 200,
    headers: { 'Content-Type': type, 'Cache-Control': CACHE_CONTROL, 'X-Content-Type-Options': 'nosniff' },
  });
  if (cache) waitUntil(cache.put(cacheKey, res.clone()));
  return res;
}

export const onRequestGet = (context) => serveMap({
  request: context.request, params: context.params, env: context.env, cache: globalThis.caches?.default, waitUntil: (p) => context.waitUntil(p),
});
