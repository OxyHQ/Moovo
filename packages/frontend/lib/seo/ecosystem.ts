/**
 * The ecosystem links in the footer. Shared by the hydrated footer and the
 * Pages worker that serves the same page before the app mounts, so the two
 * never differ. They are plain, followable links: no `rel="nofollow"`.
 * Keep it free of imports: the worker bundles it.
 */
export const MENTION_URL = 'https://mention.org/';
export const MENTION_LABEL = 'Mention';

export const OXY_URL = 'https://oxy.so/';
/** English label for the served HTML; the app footer translates it (`footer.builtByOxy`). */
export const OXY_LABEL = 'Built by Oxy';
