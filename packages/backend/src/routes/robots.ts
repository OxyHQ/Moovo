import { Router } from 'express';
import {
  ROBOTS_DEFAULT_GROUP,
  ROBOTS_LEGAL_NOTICE,
  ROBOTS_TRAINING_CRAWLER_GROUPS,
} from '@moovo/shared-types';

/**
 * robots.txt of api.moovo.now: the shared crawler policy, with no path rules.
 *
 * `*` is not disallowed: the web apps fetch from this host, and a search engine
 * rendering one of their pages honours this file for those requests.
 */
const API_ROBOTS_TXT = `${[
  ROBOTS_LEGAL_NOTICE,
  ROBOTS_DEFAULT_GROUP,
  ROBOTS_TRAINING_CRAWLER_GROUPS,
].join('\n\n')}\n`;

const router = Router();

router.get('/robots.txt', (_req, res) => {
  res.type('text/plain').set('Cache-Control', 'public, max-age=3600').send(API_ROBOTS_TXT);
});

export default router;
