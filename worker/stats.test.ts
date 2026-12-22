import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { before, beforeEach, describe, it, mock } from 'node:test';
import type { Env } from './env.ts';
import worker from './index.ts';

const TEAM_URL = 'https://team.example';
const AUDIENCE = crypto.randomUUID();
const KEY_ID = crypto.randomUUID();
const SIGNING_ALGORITHM = {
  name: 'RSASSA-PKCS1-v1_5',
  hash: 'SHA-256',
  modulusLength: 2048,
  publicExponent: new Uint8Array([1, 0, 1]),
};

let trustedKeys: CryptoKeyPair;
let clicksDatabase: DatabaseSync;

before(async () => {
  trustedKeys = await generateKeys();
  const publicKey = await crypto.subtle.exportKey('jwk', trustedKeys.publicKey);
  mock.method(globalThis, 'fetch', async (url: string) => {
    assert.equal(url, `${TEAM_URL}/cdn-cgi/access/certs`);
    return Response.json({ keys: [{ ...publicKey, kid: KEY_ID }] });
  });
  mock.method(console, 'error', () => {});
});

beforeEach(() => {
  clicksDatabase = new DatabaseSync(':memory:');
  clicksDatabase.exec(
    readFileSync(new URL('../migrations/0001_create_clicks.sql', import.meta.url), 'utf8')
  );
});

describe('stats access', () => {
  it('refuses visitors without a valid login', async () => {
    const untrustedKeys = await generateKeys();
    const rejectedTokens = {
      missing: undefined,
      malformed: 'not-a-token',
      'signed by someone else': await createToken({}, {}, untrustedKeys),
      'from another team': await createToken({ iss: 'https://other.example' }),
      'for another application': await createToken({ aud: [crypto.randomUUID()] }),
      expired: await createToken({ exp: Date.now() / 1000 - 60 }),
      'with an unknown key': await createToken({}, { kid: crypto.randomUUID() }),
      unsigned: await createToken({}, { alg: 'none' }),
    };
    for (const [reason, accessToken] of Object.entries(rejectedTokens)) {
      // Given a visitor whose token is not valid
      // When they open the stats page
      const response = await openStats(accessToken);

      // Then they are refused
      assert.equal(response.status, 403, reason);
      assert.equal(await response.text(), 'Forbidden', reason);
    }
  });

  it('refuses everyone until access is configured', async () => {
    // Given a valid token but no access settings
    const accessToken = await createToken();

    // When the stats page is opened
    const response = await openStats(accessToken, { ACCESS_TEAM_URL: '', ACCESS_AUDIENCE: '' });

    // Then it is refused
    assert.equal(response.status, 403);
  });
});

describe('stats page', () => {
  it('counts clicks per application without bots', async () => {
    // Given two real clicks and one bot click
    addClick({ campaign: 'emirates', isBot: 0 });
    addClick({ campaign: 'emirates', isBot: 0 });
    addClick({ campaign: 'scanned', isBot: 1 });

    // When the owner opens the page
    const page = await (await openStats(await createToken())).text();

    // Then only real clicks are counted
    const applicationSection = page.split('<h2>By link')[0];
    assert.match(applicationSection, /<td>emirates<\/td><td>2<\/td>/);
    assert.doesNotMatch(applicationSection, /scanned/);
    assert.match(page.split('<h2>Latest 50 clicks')[1], /<td>scanned<\/td>.*<td>yes<\/td>/);
  });

  it('escapes stored values and prevents caching', async () => {
    // Given a stored referrer containing markup
    addClick({ campaign: null, isBot: 0, referrerHost: '<script>alert(1)</script>' });

    // When the owner opens the page
    const response = await openStats(await createToken());

    // Then the markup is inert and the response is not cached
    const page = await response.text();
    assert.ok(!page.includes('<script>'));
    assert.ok(page.includes('&lt;script&gt;'));
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
  });

  it('shows an empty state before the first click', async () => {
    // Given no clicks
    // When the owner opens the page
    const page = await (await openStats(await createToken())).text();

    // Then it says so
    assert.match(page, /No clicks yet\./);
  });
});

async function openStats(accessToken?: string, settings: Partial<Env> = {}): Promise<Response> {
  const env = {
    DB: { prepare: (query: string) => ({ all: async () => ({ results: clicksDatabase.prepare(query).all() }) }) },
    ACCESS_TEAM_URL: TEAM_URL,
    ACCESS_AUDIENCE: AUDIENCE,
    ...settings,
  } as unknown as Env;
  const headers: HeadersInit = accessToken ? { 'Cf-Access-Jwt-Assertion': accessToken } : {};
  return worker.fetch(new Request('https://lekankoku.com/stats', { headers }), env, {
    waitUntil: () => {},
  });
}

function addClick(click: { campaign: string | null; isBot: number; referrerHost?: string }) {
  clicksDatabase
    .prepare('INSERT INTO clicks (link, campaign, source, referrer_host, is_bot) VALUES (?, ?, ?, ?, ?)')
    .run('linkedin', click.campaign, 'cv', click.referrerHost ?? null, click.isBot);
}

async function generateKeys(): Promise<CryptoKeyPair> {
  return (await crypto.subtle.generateKey(SIGNING_ALGORITHM, true, ['sign', 'verify'])) as CryptoKeyPair;
}

async function createToken(claims = {}, header = {}, signingKeys = trustedKeys): Promise<string> {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const encodedHeader = encode({ alg: 'RS256', kid: KEY_ID, ...header });
  const encodedClaims = encode({ iss: TEAM_URL, aud: [AUDIENCE], exp: Date.now() / 1000 + 60, ...claims });
  const signature = await crypto.subtle.sign(
    SIGNING_ALGORITHM.name,
    signingKeys.privateKey,
    Buffer.from(`${encodedHeader}.${encodedClaims}`)
  );
  return `${encodedHeader}.${encodedClaims}.${Buffer.from(signature).toString('base64url')}`;
}
