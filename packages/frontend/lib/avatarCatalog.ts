import { createVectorAssetLoader } from '@oxy.so/bloom/agent-avatar/catalog';
import eyesOval from '@oxy.so/bloom/agent-avatar/catalog/eyes-oval';
import shapeCircle from '@oxy.so/bloom/agent-avatar/catalog/shape-circle';
import shapeRoundedCube from '@oxy.so/bloom/agent-avatar/catalog/shape-rounded_cube';
import shapeSixLobedFlower from '@oxy.so/bloom/agent-avatar/catalog/shape-six_lobed_flower';

/**
 * The agent-avatar assets the Moovo web app ships: the ones Gemies draws.
 *
 * The "Ask Gemies" button draws Alia (`ALIA_AVATAR` in `@gemies/sdk`: the six-lobed flower with
 * oval eyes), and the chat draws her again. Bloom renders a character only from the assets its
 * catalog lists; a character whose assets are missing fails to load and shows "Avatar unavailable"
 * in place of the face. The shared empty catalog (`@moovo/app-shell/lib/avatarCatalog`) therefore
 * cannot serve this app.
 *
 * - `six_lobed_flower` and `oval`: Alia.
 * - `circle`: the shape Bloom fits every eye set against.
 * - `rounded_cube`: the neutral look Gemies draws for an agent whose own is not known.
 *
 * Add an asset here when Gemies draws a character that uses it. Bloom's full 70-asset catalog stays
 * out of the bundle (`withoutAvatarCatalog` in `metro.config.js`).
 */
export const avatarCatalog = createVectorAssetLoader({
  shape: {
    circle: shapeCircle,
    rounded_cube: shapeRoundedCube,
    six_lobed_flower: shapeSixLobedFlower,
  },
  eyes: { oval: eyesOval },
});
