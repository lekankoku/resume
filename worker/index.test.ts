import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Env } from './env.ts';
import worker from './index.ts';

const ORIGIN = 'https://lekankoku.com';
const BROWSER_USER_AGENT = 'Mozilla/5.0 (Macintosh) Safari/605.1.15';

async function visit(path: string, init: RequestInit = {}, databaseError?: Error, cf?: object) {
  const loggedClicks: unknown[][] = [];
  const pendingTasks: Promise<unknown>[] = [];
  const env = {
    DB: {
      prepare: () => ({
        bind: (...values: unknown[]) => ({
          run: async () => {
            if (databaseError) throw databaseError;
            loggedClicks.push(values);
          },
        }),
      }),
    },
  } as unknown as Env;
  const request = new Request(ORIGIN + path, {
    ...init,
    headers: { 'User-Agent': BROWSER_USER_AGENT, ...init.headers },
  });
  Object.assign(request, { cf });
  const response = await worker.fetch(request, env, {
    waitUntil: (task) => pendingTasks.push(task),
  });
  await Promise.all(pendingTasks);
  return { response, loggedClicks };
}

describe('link redirects', () => {
  it('redirects a CV link and logs its campaign', async () => {
    // Given a link from a tagged CV
    // When it is opened
    const { response, loggedClicks } = await visit('/go/linkedin?c=Emirates');

    // Then the visitor reaches LinkedIn and the click is logged
    assert.equal(response.status, 302);
    assert.equal(response.headers.get('Location'), 'https://www.linkedin.com/in/lekankoku/');
    assert.deepEqual(loggedClicks, [['linkedin', 'emirates', 'cv', null, null, null, 0]]);
  });

  it('carries the campaign to the site when home is opened', async () => {
    // Given a home link from a tagged CV
    // When it is opened
    const { response } = await visit('/go/home?c=emirates');

    // Then the site opens with the campaign attached
    assert.equal(response.headers.get('Location'), `${ORIGIN}/?utm_source=cv&utm_campaign=emirates`);
  });

  it('keeps the referring site for visit statistics only when home is opened', async () => {
    // Given a link to the site and a link to another site
    // When they are opened
    const homeVisit = await visit('/go/home');
    const externalVisit = await visit('/go/linkedin');

    // Then only the site can see where the visitor came from
    assert.equal(homeVisit.response.headers.get('Referrer-Policy'), 'strict-origin-when-cross-origin');
    assert.equal(externalVisit.response.headers.get('Referrer-Policy'), 'no-referrer');
  });

  it('returns 404 without logging for unknown links', async () => {
    for (const path of ['/go/unknown', '/go/constructor', '/go/https://evil.example', '/other']) {
      // Given a path outside the link list
      // When it is opened
      const { response, loggedClicks } = await visit(path);

      // Then nothing is redirected or logged
      assert.equal(response.status, 404);
      assert.deepEqual(loggedClicks, []);
    }
  });

  it('still redirects when logging fails', async (context) => {
    // Given a database that rejects writes
    context.mock.method(console, 'error', () => {});

    // When a link is opened
    const { response } = await visit('/go/github', {}, new Error('unavailable'));

    // Then the visitor is still redirected
    assert.equal(response.headers.get('Location'), 'https://github.com/lekankoku');
  });
});

describe('click attribution', () => {
  it('uses the campaign of the site page the click came from', async () => {
    // Given a visitor who arrived on the site from a tagged CV
    const headers = { Referer: `${ORIGIN}/?utm_source=cv&utm_campaign=emirates` };

    // When they click a link on the site
    const { loggedClicks } = await visit('/go/n26?s=site', { headers });

    // Then the click belongs to that campaign
    assert.deepEqual(loggedClicks, [['n26', 'emirates', 'site', null, null, 'lekankoku.com', 0]]);
  });

  it('ignores campaigns from other sites and invalid campaign names', async () => {
    // Given a foreign referrer and a malformed campaign
    const headers = { Referer: 'https://example.com/?utm_campaign=foreign' };

    // When links are opened
    const foreignVisit = await visit('/go/n26', { headers });
    const malformedVisit = await visit('/go/n26?c=%3Cscript%3E');

    // Then no campaign is logged
    assert.deepEqual(foreignVisit.loggedClicks, [['n26', null, 'cv', null, null, 'example.com', 0]]);
    assert.deepEqual(malformedVisit.loggedClicks, [['n26', null, 'cv', null, null, null, 0]]);
  });

  it('logs the country and network of the visitor', async () => {
    // Given a visitor on a company network
    const cf = { country: 'AE', asOrganization: 'Emirates Group' };

    // When they open a link
    const { loggedClicks } = await visit('/go/github', {}, undefined, cf);

    // Then both are logged
    assert.deepEqual(loggedClicks, [['github', null, 'cv', 'AE', 'Emirates Group', null, 0]]);
  });

  it('flags automated clicks', async () => {
    // Given a link scanner and a HEAD probe
    // When they open a link
    const scannerVisit = await visit('/go/github', { headers: { 'User-Agent': 'LinkScanner/1.0' } });
    const probeVisit = await visit('/go/github', { method: 'HEAD' });

    // Then both clicks are marked as bots
    assert.equal(scannerVisit.loggedClicks[0].at(-1), 1);
    assert.equal(probeVisit.loggedClicks[0].at(-1), 1);
  });
});
