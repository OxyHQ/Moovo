import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import worker from './index';
import { isAppRoute } from './seo';

const publicFile = (name) => readFileSync(join(import.meta.dir, '../public', name), 'utf8');
const SHELL = publicFile('index.html');
const NOT_FOUND = publicFile('404.html');

/** Pages with a `404.html`: `/` is the shell, anything that is not a file is the 404 page. */
const env = {
  ASSETS: {
    fetch: async (request) => {
      const isRoot = new URL(request.url).pathname === '/';
      return new Response(isRoot ? SHELL : NOT_FOUND, {
        status: isRoot ? 200 : 404,
        headers: { 'content-type': 'text/html; charset=utf-8', etag: '"shell"' },
      });
    },
  },
};

async function get(path) {
  const response = await worker.fetch(new Request(`https://moovo.now${path}`), env);
  return { status: response.status, headers: response.headers, body: await response.text() };
}

describe('home', () => {
  test('is a complete, indexable document', async () => {
    const { status, headers, body } = await get('/');
    expect(status).toBe(200);
    expect(headers.get('x-robots-tag')).toBeNull();
    expect(body.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(body).toContain('<title>Moovo — Send packages, food and moves</title>');
    expect(body).toContain('<link rel="canonical" href="https://moovo.now/" />');
    expect(publicFile('sitemap.xml')).toContain('<loc>https://moovo.now/</loc>');
    for (const tag of [
      'name="description"',
      'property="og:title"',
      'property="og:description"',
      'property="og:url"',
      'property="og:image"',
      'name="twitter:card"',
      'name="twitter:title"',
      'name="twitter:description"',
      'name="twitter:image"',
    ]) {
      expect(body.split(tag)).toHaveLength(2);
    }

    const jsonLd = JSON.parse(
      body.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1],
    );
    expect(jsonLd['@graph'].map((node) => node['@type'])).toEqual([
      'Organization',
      'WebSite',
      'SoftwareApplication',
    ]);

    const visible = body
      .match(/<main[\s\S]*<\/main>/)[0]
      .replace(/<style>[\s\S]*?<\/style>/, '')
      .replace(/<[^>]+>/g, ' ');
    expect(visible.split(/\s+/).filter(Boolean).length).toBeGreaterThanOrEqual(150);
  });

  test('hides prerendered SEO markup for JS-enabled browsers, keeps it for no-JS', async () => {
    const { body } = await get('/');
    // The hide style must be present and appear before <body>
    const headIdx = body.indexOf('<head>');
    const bodyIdx = body.indexOf('<body');
    const styleIdx = body.indexOf('seo-prerender-hide');
    expect(styleIdx).toBeGreaterThan(headIdx);
    expect(styleIdx).toBeLessThan(bodyIdx);
    expect(body).toContain('seo-prerender-hide');
    expect(body).toContain('display:none!important');
    // noscript override keeps prerender visible without JS
    expect(body).toContain('<noscript>');
    expect(body).toContain('#landing{display:block!important}');
  });
});

describe('ecosystem links', () => {
  const anchors = (html) => [...html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map((match) => match[0]);
  const anchorTo = (html, href) =>
    anchors(html).filter((anchor) => anchor.includes(`href="${href}"`));

  test('the served home HTML has followable anchors to Mention and Oxy, each once', async () => {
    const { body } = await get('/');
    const mention = anchorTo(body, 'https://mention.org/');
    const oxy = anchorTo(body, 'https://oxy.so/');
    expect(mention).toEqual(['<a href="https://mention.org/">Mention</a>']);
    expect(oxy).toEqual(['<a href="https://oxy.so/">Built by Oxy</a>']);
    for (const anchor of [...mention, ...oxy]) expect(anchor).not.toMatch(/nofollow/i);
    expect(body).not.toMatch(/nofollow/i);
  });

  test('the anchors sit in the visible landing markup, not only the head', async () => {
    const { body } = await get('/');
    const landing = body.match(/<main id="landing">[\s\S]*<\/main>/)[0];
    expect(anchorTo(landing, 'https://mention.org/')).toHaveLength(1);
    expect(anchorTo(landing, 'https://oxy.so/')).toHaveLength(1);
  });

  test('the hydrated footer links the same URLs, with a label every locale translates', () => {
    const footer = readFileSync(join(import.meta.dir, '../components/shell/Footer.tsx'), 'utf8');
    expect(footer).toContain('href={MENTION_URL}');
    expect(footer).toContain('href={OXY_URL}');
    expect(footer).toContain("i18n.t('footer.builtByOxy')");
    expect(footer).not.toMatch(/nofollow/i);

    const locales = join(import.meta.dir, '../lib/i18n/locales');
    const en = JSON.parse(readFileSync(join(locales, 'en.json'), 'utf8'));
    const es = JSON.parse(readFileSync(join(locales, 'es.json'), 'utf8'));
    expect(en.footer.builtByOxy).toBe('Built by Oxy');
    expect(es.footer.builtByOxy).toBe('Creado por Oxy');
  });
});

describe('routes', () => {
  test.each([
    '/send',
    '/send/',
    '/orders',
    '/notifications',
    '/settings',
    '/settings/general',
    '/settings/feedback',
    '/jobs/abc',
    '/shipments/abc/quotes',
    '/(app)/orders',
  ])('%s serves the app, unlisted', async (path) => {
    const { status, headers, body } = await get(path);
    expect(status).toBe(200);
    expect(headers.get('x-robots-tag')).toBe('noindex');
    expect(headers.get('etag')).toBeNull();
    expect(body).toContain('<meta name="robots" content="noindex" />');
    expect(body).toContain('<div id="root"></div>');
  });

  test.each([
    '/nope',
    '/404',
    '/jobs',
    '/jobs/abc/nope',
    '/settings/nope',
    '/shipments/abc',
    '/_sitemap',
  ])('%s is the 404 page', async (path) => {
    const { status, body } = await get(path);
    expect(status).toBe(404);
    expect(body).toBe(NOT_FOUND);
  });

  test('a missing static file is a plain 404', async () => {
    const { status, body } = await get('/_expo/static/js/web/gone.js');
    expect(status).toBe(404);
    expect(body).toBe('Not Found');
  });

  test('no route swallows every one-segment path', () => {
    expect(isAppRoute('/anything-at-all')).toBe(false);
  });
});
