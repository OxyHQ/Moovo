/**
 * The app's own routes, read from `app/` by Expo Router's routes-manifest
 * builder, so no route list is kept by hand.
 *
 * BUILD TIME ONLY: import it `with { type: 'macro' }`. Bun runs it while bundling
 * (`build:edge`) or loading a test and inlines the result, so neither Node's `fs`
 * nor Expo Router reaches the Worker.
 */
import { join } from 'node:path';
import { createRoutesManifest } from '@expo/router-server/build/routes-manifest';
import requireContext from 'expo-router/build/testing-library/require-context-ponyfill';

/** One `RegExp` source per screen. Expo Router's own `/_sitemap` is not a screen of Moovo. */
export function readAppRoutePatterns() {
  const context = requireContext(join(import.meta.dir, '../app'), true, /\.[tj]sx?$/);
  const manifest = createRoutesManifest(context.keys(), {});
  if (!manifest) throw new Error('Expo Router found no routes under app/');
  return manifest.htmlRoutes
    .filter(({ page }) => page !== '/_sitemap')
    .map(({ namedRegex }) => namedRegex);
}
