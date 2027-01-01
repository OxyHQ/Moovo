/**
 * What the HTML says before the app mounts. The export is a single `index.html`
 * for every screen, so the head, and on `/` the body, are decided here.
 */
import { MENTION_LABEL, MENTION_URL, OXY_LABEL, OXY_URL } from '../lib/seo/ecosystem';
import { HOME_DESCRIPTION, HOME_TITLE } from '../lib/seo/home';
import { readAppRoutePatterns } from './route-manifest' with { type: 'macro' };

const ORIGIN = 'https://moovo.now';

const ROUTES = readAppRoutePatterns().map((pattern) => new RegExp(pattern));

export function isAppRoute(pathname) {
  return ROUTES.some((route) => route.test(pathname));
}

const JSON_LD = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${ORIGIN}/#organization`,
      name: 'Moovo',
      url: `${ORIGIN}/`,
      logo: `${ORIGIN}/icon-512.png`,
      parentOrganization: { '@type': 'Organization', name: 'Oxy', url: 'https://oxy.so' },
    },
    {
      '@type': 'WebSite',
      '@id': `${ORIGIN}/#website`,
      name: 'Moovo',
      url: `${ORIGIN}/`,
      description: HOME_DESCRIPTION,
      publisher: { '@id': `${ORIGIN}/#organization` },
    },
    {
      '@type': 'SoftwareApplication',
      name: 'Moovo',
      url: `${ORIGIN}/`,
      description: HOME_DESCRIPTION,
      operatingSystem: 'Web',
      publisher: { '@id': `${ORIGIN}/#organization` },
    },
  ],
});

// `data-rh` hands the description to the app's `<Head>`, which would otherwise add a second one.
const HOME_HEAD = `
    <meta name="description" content="${HOME_DESCRIPTION}" data-rh="true" />
    <link rel="canonical" href="${ORIGIN}/" />
    <meta property="og:site_name" content="Moovo" />
    <meta property="og:url" content="${ORIGIN}/" />
    <meta property="og:description" content="${HOME_DESCRIPTION}" />
    <meta name="twitter:title" content="${HOME_TITLE}" />
    <meta name="twitter:description" content="${HOME_DESCRIPTION}" />
    <script type="application/ld+json">${JSON_LD}</script>`;

/** Hides the prerendered SEO markup for JS-enabled browsers while keeping it
 * visible for crawlers and no-JS clients. Placed in <head> before <body>. */
const SEO_PRERENDER_HIDE = `<style id="seo-prerender-hide">#landing{display:none!important}</style><noscript><style>#landing{display:block!important}</style></noscript>`;

/** Shown until the app mounts and replaces the root element's children. */
const HOME_BODY = `
<main id="landing">
  <style>
    #landing { width: 100%; overflow: auto; background: #fff; color: #0b1220; font: 16px/1.5 -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    #landing > div { max-width: 640px; margin: 0 auto; padding: 48px 16px; }
    #landing a { color: inherit; }
    @media (prefers-color-scheme: dark) { #landing { background: #040711; color: #e8eefc; } }
  </style>
  <div>
    <h1>Send packages, food and moves</h1>
    <p>${HOME_DESCRIPTION}</p>
    <h2>Send something</h2>
    <p>Choose what you want to move. We'll find you the best courier.</p>
    <ul>
      <li><strong>Package:</strong> send a parcel or documents.</li>
      <li><strong>Food:</strong> order or send a food delivery.</li>
      <li><strong>Move:</strong> move furniture or larger items.</li>
    </ul>
    <h2>How a delivery works</h2>
    <ol>
      <li>Say what you are sending, set the pickup point and the dropoff point, and add the details, such as the size: small fits in a bag, medium is a box or two, large is furniture or bulky items.</li>
      <li>Get quotes and choose one. Each option is either fulfilled by a Moovo courier or by an external delivery partner.</li>
      <li>Book it and follow the delivery: courier assigned, picked up, on its way and delivered. Pickup and dropoff codes cover the handoff at each end.</li>
    </ol>
    <p>There is no separate Moovo account: you sign in with your Oxy account to send something and to see your deliveries.</p>
    <h2>Couriers and fleets</h2>
    <p><a href="https://go.moovo.now/">Moovo Go</a> is the app couriers carry, with job offers, vehicles, pickup and dropoff. <a href="https://hub.moovo.now/">Moovo Hub</a> is where a fleet dispatches and watches its deliveries.</p>
    <footer>
      <p><a href="${MENTION_URL}">${MENTION_LABEL}</a> · <a href="${OXY_URL}">${OXY_LABEL}</a></p>
    </footer>
  </div>
</main>`;

/** The app shell as `url` should be served. Only `/` is a page a search engine should list. */
export function renderAppDocument(shell, url) {
  const headers = new Headers(shell.headers);
  // The asset server's validators describe `index.html`, not what is served here.
  for (const name of ['etag', 'last-modified', 'content-length']) headers.delete(name);

  const rewriter = new HTMLRewriter();
  if (url.pathname === '/') {
    rewriter
      .on('title', { element: (title) => title.setInnerContent(HOME_TITLE) })
      .on('meta[property="og:title"]', {
        element: (meta) => meta.setAttribute('content', HOME_TITLE),
      })
      .on('head', {
        element: (head) => head.append(HOME_HEAD + SEO_PRERENDER_HIDE, { html: true }),
      })
      .on('#root', { element: (root) => root.setInnerContent(HOME_BODY, { html: true }) });
  } else {
    headers.set('x-robots-tag', 'noindex');
    rewriter.on('head', {
      element: (head) => head.append('<meta name="robots" content="noindex" />', { html: true }),
    });
  }
  return rewriter.transform(new Response(shell.body, { status: shell.status, headers }));
}
