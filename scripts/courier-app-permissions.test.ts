/**
 * Moovo Go (the courier app) shares the courier's position only while the app is
 * in use. It declares NO background location: not on Android
 * (`ACCESS_BACKGROUND_LOCATION`), not on iOS (`UIBackgroundModes: location`), and
 * `lib/hooks/use-location-pings.ts` only ever asks for foreground permission.
 * The Info.plist carries no `NSLocationAlways*` usage strings either: the expo-location
 * plugin writes generic defaults for them unless its options are set to `false`.
 * This was a legal decision, and a store-review one: a background declaration
 * needs its own justification and review in Google Play and App Store Connect.
 *
 * The test resolves the config the way a build does (`expo config --type
 * introspect`, which runs every config plugin) and not just app.json, because
 * the plugins are what add the manifest and Info.plist entries — expo-location
 * adds `ACCESS_BACKGROUND_LOCATION` when `isAndroidBackgroundLocationEnabled` is
 * set, and so could any other plugin added later. It also scans the app source
 * for the APIs that start background tracking.
 *
 * Run: `bun test scripts/courier-app-permissions.test.ts` (part of `bun run test`).
 */

import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const APP_DIR = join(import.meta.dir, '..', 'packages', 'courier-app');

interface ManifestPermission {
  $?: { 'android:name'?: string };
}

interface IntrospectedConfig {
  android?: { permissions?: string[] };
  _internal?: {
    modResults?: {
      android?: { manifest?: { manifest?: { 'uses-permission'?: ManifestPermission[] } } };
      ios?: { infoPlist?: Record<string, unknown> };
    };
  };
}

function introspect(): IntrospectedConfig {
  const result = Bun.spawnSync(['bun', 'x', 'expo', 'config', '--type', 'introspect', '--json'], {
    cwd: APP_DIR,
    env: { ...process.env, EXPO_NO_TELEMETRY: '1', CI: '1' },
  });
  if (result.exitCode !== 0) {
    throw new Error(`expo config --type introspect failed: ${result.stderr.toString()}`);
  }
  return JSON.parse(result.stdout.toString()) as IntrospectedConfig;
}

function sourceFiles(dir: string): string[] {
  const skip = new Set(['node_modules', 'dist', '.expo', 'android', 'ios']);
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...sourceFiles(path));
    else if (/\.(tsx?|jsx?|mjs|cjs)$/.test(entry.name)) files.push(path);
  }
  return files;
}

describe('Moovo Go declares no background location', () => {
  const config = introspect();
  const infoPlist = config._internal?.modResults?.ios?.infoPlist ?? {};
  const manifestPermissions = (
    config._internal?.modResults?.android?.manifest?.manifest?.['uses-permission'] ?? []
  ).map((permission) => permission.$?.['android:name']);

  test('the introspection really resolved the plugins', () => {
    // Guards against a vacuous pass on an empty result.
    expect(manifestPermissions).toContain('android.permission.ACCESS_FINE_LOCATION');
    expect(infoPlist.NSLocationWhenInUseUsageDescription).toBeString();
  });

  test('Android manifest has no ACCESS_BACKGROUND_LOCATION', () => {
    expect(manifestPermissions).not.toContain('android.permission.ACCESS_BACKGROUND_LOCATION');
    expect(config.android?.permissions ?? []).not.toContain(
      'android.permission.ACCESS_BACKGROUND_LOCATION',
    );
  });

  test('Android manifest has no location foreground service or boot receiver', () => {
    // expo-location adds these with isAndroidBackgroundLocationEnabled.
    expect(manifestPermissions).not.toContain('android.permission.FOREGROUND_SERVICE_LOCATION');
    expect(manifestPermissions).not.toContain('android.permission.RECEIVE_BOOT_COMPLETED');
  });

  test('iOS UIBackgroundModes does not include location', () => {
    expect(infoPlist.UIBackgroundModes ?? []).not.toContain('location');
  });

  test('iOS Info.plist declares no NSLocationAlways* usage strings', () => {
    // expo-location writes generic defaults for both keys unless the plugin option is `false`.
    expect(infoPlist).not.toHaveProperty('NSLocationAlwaysUsageDescription');
    expect(infoPlist).not.toHaveProperty('NSLocationAlwaysAndWhenInUseUsageDescription');
  });

  test('no background-location wording in the iOS usage strings', () => {
    for (const [key, value] of Object.entries(infoPlist)) {
      if (key.startsWith('NSLocation') && typeof value === 'string') {
        expect(value.toLowerCase(), key).not.toContain('background');
      }
    }
  });

  test('app source never requests background permission or starts background tracking', () => {
    const forbidden =
      /requestBackgroundPermissionsAsync|getBackgroundPermissionsAsync|startLocationUpdatesAsync|expo-task-manager|ACCESS_BACKGROUND_LOCATION/;
    const offenders = sourceFiles(APP_DIR)
      .filter((file) => forbidden.test(readFileSync(file, 'utf8')))
      .map((file) => file.slice(APP_DIR.length + 1));
    expect(offenders).toEqual([]);
  });
});
