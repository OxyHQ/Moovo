import { describe, it, expect } from 'vitest';
import express from 'express';
import type { Server } from 'node:http';
import robotsRouter from '../robots.js';

/** Drive the router over a real ephemeral listener, as `health-ready.test.ts` does. */
async function getRobots(): Promise<{ status: number; headers: Headers; text: string }> {
  const app = express();
  app.use(robotsRouter);
  const server: Server = await new Promise((resolve) => {
    const listener = app.listen(0, () => resolve(listener));
  });
  try {
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('no port');
    const response = await fetch(`http://127.0.0.1:${address.port}/robots.txt`);
    return { status: response.status, headers: response.headers, text: await response.text() };
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

/** The rules of the group naming `agent`; comments and blank lines dropped. */
function rulesFor(robots: string, agent: string): string[] | undefined {
  const group = robots
    .split('\n\n')
    .map((block) => block.split('\n').filter((line) => line && !line.startsWith('#')))
    .find((lines) => lines.includes(`User-agent: ${agent}`));
  return group?.filter((line) => !line.startsWith('User-agent:'));
}

describe('GET /robots.txt', () => {
  it('answers 200 text/plain', async () => {
    const response = await getRobots();
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('text/plain; charset=utf-8');
    expect(response.headers.get('cache-control')).toBe('public, max-age=3600');
  });

  it('keeps the API open to search and closed to training crawlers', async () => {
    const { text: robots } = await getRobots();
    expect(rulesFor(robots, '*')).toEqual([
      'Content-Signal: search=yes,ai-train=no,use=reference',
      'Allow: /',
    ]);
    expect(rulesFor(robots, 'Google-Extended')).toEqual(['Allow: /']);
    for (const agent of ['GPTBot', 'ClaudeBot', 'CCBot']) {
      expect(rulesFor(robots, agent)).toEqual(['Disallow: /']);
    }
    expect(rulesFor(robots, 'Baiduspider')).toBeUndefined();
    expect(rulesFor(robots, 'PetalBot')).toBeUndefined();
  });
});
