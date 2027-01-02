import { describe, expect, it } from 'bun:test';
import { avatarCatalog } from './avatarCatalog';

/**
 * Alia is drawn on the home screen's "Ask Gemies" button. Bloom draws a character only from the
 * assets the app's catalog lists, and shows "Avatar unavailable" when one is missing, so each asset
 * her look needs (shape, eyes, and the circle the eyes are fitted against) must resolve here.
 */
describe('frontend avatar catalog', () => {
  it('resolves every asset Alia is drawn from', async () => {
    await expect(avatarCatalog.shape('six_lobed_flower', ['idle'])).resolves.toBeDefined();
    await expect(avatarCatalog.eyes('oval', ['idle'])).resolves.toBeDefined();
    await expect(avatarCatalog.shape('circle', ['idle'])).resolves.toBeDefined();
  });

  it('resolves the neutral look Gemies uses for an unknown agent', async () => {
    await expect(avatarCatalog.shape('rounded_cube', ['idle'])).resolves.toBeDefined();
  });

  it('does not ship assets no Moovo screen draws', async () => {
    await expect(avatarCatalog.shape('star', ['idle'])).rejects.toThrow();
  });
});
