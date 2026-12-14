import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import {
  ROBOTS_DEFAULT_GROUP,
  ROBOTS_LEGAL_NOTICE,
  ROBOTS_TRAINING_CRAWLER_GROUPS,
} from '../../shared-types/src/robots';

// Here because `build:edge` runs `bun test ./worker`, so this fails the app
// build of any pull request or deploy that lets a copy drift.
for (const app of ['frontend', 'courier-app', 'fleet-dashboard', 'tracker-app']) {
  test(`${app}: robots.txt carries the shared crawler policy`, () => {
    const robots = readFileSync(new URL(`../../${app}/public/robots.txt`, import.meta.url), 'utf8');
    expect(robots.startsWith(`${ROBOTS_LEGAL_NOTICE}\n\n`)).toBe(true);
    expect(robots).toContain(`\n\n${ROBOTS_DEFAULT_GROUP}\n`);
    expect(robots).toContain(`\n\n${ROBOTS_TRAINING_CRAWLER_GROUPS}\n\n`);

    // A second group for a crawler would merge with, or override, the policy.
    const agents = robots.split('\n').filter((line) => line.startsWith('User-agent:'));
    expect(agents).toEqual([...new Set(agents)]);
  });
}
