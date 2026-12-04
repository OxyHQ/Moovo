/**
 * Cloudflare Pages Worker -- app routes, real 404s and MIME-type handling.
 *
 * The export has a `404.html`, so the asset pipeline (env.ASSETS.fetch) answers
 * any path that is not a file with that page and a 404. The app's own screens
 * are not files: for those this worker serves the shell (see `seo.js`).
 */
import { isAppRoute, renderAppDocument } from './seo';

const STATIC_EXTENSIONS = new Set([
  '.css',
  '.js',
  '.mjs',
  '.json',
  '.map',
  '.wasm',
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.svg',
  '.ico',
  '.webp',
  '.avif',
  '.woff',
  '.woff2',
  '.ttf',
  '.otf',
  '.eot',
  '.mp3',
  '.mp4',
  '.webm',
  '.ogg',
  '.wav',
  '.pdf',
  '.xml',
  '.txt',
]);

function getExtension(pathname) {
  const lastDot = pathname.lastIndexOf('.');
  return lastDot === -1 ? '' : pathname.slice(lastDot).toLowerCase();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const extension = getExtension(pathname);

    if (isAppRoute(pathname)) {
      // `/` is where the asset server keeps index.html. No request headers are
      // forwarded: a 304 would revive a copy without what is added here.
      const shell = await env.ASSETS.fetch(
        new Request(new URL('/', url), { method: request.method }),
      );
      return shell.status === 200 ? renderAppDocument(shell, url) : shell;
    }

    // Try the asset pipeline first.
    const assetResponse = await env.ASSETS.fetch(request);
    const contentType = assetResponse.headers.get('content-type') || '';

    // A URL with a static-asset extension that got HTML back is a missing file
    // (e.g., stale hashed bundle from a previous deploy). Return a plain 404
    // instead of HTML with the wrong MIME type.
    if (STATIC_EXTENSIONS.has(extension) && contentType.includes('text/html')) {
      return new Response('Not Found', { status: 404 });
    }

    // Pages also serves 404.html by name, with a 200.
    if (pathname === '/404') {
      return new Response(assetResponse.body, { status: 404, headers: assetResponse.headers });
    }

    // For existing static assets under /_expo/static/, set immutable caching
    // since these filenames are content-addressed (hash in the filename).
    if (pathname.startsWith('/_expo/static/') && !contentType.includes('text/html')) {
      const headers = new Headers(assetResponse.headers);
      headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        headers,
      });
    }

    // Other files as they are, and `404.html` with its 404 for unknown paths.
    return assetResponse;
  },
};
