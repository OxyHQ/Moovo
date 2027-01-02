import { createVectorAssetLoader } from '@oxy.so/bloom/agent-avatar/catalog';

/**
 * The agent-avatar assets the Moovo apps ship: none. Every avatar here is a person's image or
 * initials, so Bloom's 70-asset default catalog is resolved out of the bundle in each app's
 * `metro.config.js` (`@moovo/app-shell/metro/withoutAvatarCatalog`). An app that does draw a
 * character, such as Alia in the web app, lists its assets in a catalog of its own
 * (`@oxy.so/bloom/agent-avatar/catalog/<kind>-<id>`, see `packages/frontend/lib/avatarCatalog.ts`):
 * a character whose assets are missing shows "Avatar unavailable".
 */
export const avatarCatalog = createVectorAssetLoader({});
