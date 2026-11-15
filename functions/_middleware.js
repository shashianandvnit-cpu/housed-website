// Lowercase URLs (AI-40 W1.4, 15 Nov 2026): a path with a capital letter in it (/PG-in-Kharadi, /Pg-In-Kharadi/) is 301'd to its lowercase form in one hop, with the query string
// kept (utm_* and gclid survive). _redirects matches paths case-sensitively, so without this the capitalised link is a 404. Every other request goes straight on, untouched.
// public/_routes.json keeps the Worker off the image, font and AI-file paths, so only page requests reach it. Any error here passes the request on rather than failing the page.
export function lowercaseRedirect(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  const url = new URL(request.url);
  if (!/[A-Z]/.test(url.pathname)) return null;
  let path = url.pathname.toLowerCase().replace(/\.html$/, '').replace(/\/+$/, '');
  url.pathname = path || '/';
  return Response.redirect(url.toString(), 301);
}

export async function onRequest(context) {
  try {
    const r = lowercaseRedirect(context.request);
    if (r) return r;
  } catch { /* fall through to the site */ }
  return context.next();
}
