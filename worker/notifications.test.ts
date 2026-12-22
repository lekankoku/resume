import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { beforeEach, describe, it, mock } from 'node:test';
import type { Env } from './env.ts';
import worker from './index.ts';

const migrationsUrl = new URL('../migrations/', import.meta.url);
const migrationFiles = readdirSync(migrationsUrl).sort();

let database: DatabaseSync;
let env: Env;

function applyMigration(fileName: string) {
  database.exec(readFileSync(new URL(fileName, migrationsUrl), 'utf8'));
}

function prepare(query: string, values: SQLInputValue[] = []): ReturnType<Env['DB']['prepare']> {
  return {
    bind: (...boundValues) => prepare(query, boundValues as SQLInputValue[]),
    run: async () => database.prepare(query).run(...values),
    all: async <Row>() => ({ results: database.prepare(query).all(...values) as Row[] }),
  };
}

function addClick(campaign: string | null, network: string | null, isBot = 0) {
  database
    .prepare(
      `INSERT INTO clicks (clicked_at, link, campaign, source, country, network, is_bot)
       VALUES ('2026-12-22 08:48:47', 'linkedin', ?, 'cv', 'AE', ?, ?)`
    )
    .run(campaign, network, isBot);
}

function mockTelegram(status: number) {
  return mock.method(globalThis, 'fetch', async () => new Response(null, { status })).mock;
}

function sentText(telegram: ReturnType<typeof mockTelegram>, callIndex: number): string {
  const [, init] = telegram.calls[callIndex].arguments as unknown as [string, RequestInit];
  return JSON.parse(init.body as string).text;
}

beforeEach(() => {
  mock.restoreAll();
  database = new DatabaseSync(':memory:');
  migrationFiles.forEach(applyMigration);
  env = {
    DB: { prepare },
    ACCESS_TEAM_URL: '',
    ACCESS_AUDIENCE: '',
    TELEGRAM_BOT_TOKEN: 'bot-token',
    TELEGRAM_CHAT_ID: 'chat-id',
  };
});

describe('click notifications', () => {
  it('describes each new click in one message and sends it once', async () => {
    // Given two new clicks
    const telegram = mockTelegram(200);
    addClick('emirates', 'Emirates Group');
    addClick(null, null);

    // When the schedule runs twice
    await worker.scheduled(null, env);
    await worker.scheduled(null, env);

    // Then one message covers both clicks
    assert.equal(telegram.callCount(), 1);
    const [url, init] = telegram.calls[0].arguments as unknown as [string, RequestInit];
    assert.equal(url, 'https://api.telegram.org/botbot-token/sendMessage');
    assert.equal(JSON.parse(init.body as string).chat_id, 'chat-id');
    assert.equal(
      sentText(telegram, 0),
      'emirates: opened linkedin in your CV\nNetwork: Emirates Group (AE)\n22 Dec, 09:48\n\n' +
        'untagged: opened linkedin in your CV\nNetwork: unknown (AE)\n22 Dec, 09:48'
    );
  });

  it('keeps clicks for the next run when Telegram fails', async () => {
    // Given a new click and an unavailable Telegram
    addClick('emirates', 'Emirates Group');
    mockTelegram(500);
    await assert.rejects(worker.scheduled(null, env), /Telegram responded with 500/);
    mock.restoreAll();

    // When Telegram is back
    const telegram = mockTelegram(200);
    await worker.scheduled(null, env);

    // Then the click is still reported
    assert.match(sentText(telegram, 0), /^emirates/);
  });

  it('sends the remaining clicks on the next run when there are too many for one message', async () => {
    // Given more clicks than fit in one message
    const telegram = mockTelegram(200);
    for (let clickNumber = 1; clickNumber <= 31; clickNumber++) addClick(`company-${clickNumber}`, null);

    // When the schedule runs twice
    await worker.scheduled(null, env);
    await worker.scheduled(null, env);

    // Then the last click arrives in the second message
    assert.equal(sentText(telegram, 0).split('\n\n').length, 30);
    assert.match(sentText(telegram, 1), /^company-31:/);
  });

  it('stays silent for bots and clicks made before notifications existed', async () => {
    // Given a click from before the migration and a bot click after it
    const telegram = mockTelegram(200);
    database = new DatabaseSync(':memory:');
    applyMigration(migrationFiles[0]);
    database.exec("INSERT INTO clicks (link, source, is_bot) VALUES ('github', 'cv', 0)");
    applyMigration(migrationFiles[1]);
    addClick('emirates', 'Scanner', 1);

    // When the schedule runs
    await worker.scheduled(null, env);

    // Then nothing is sent
    assert.equal(telegram.callCount(), 0);
  });

  it('sends nothing until the bot is configured', async () => {
    // Given a new click and no bot token
    const telegram = mockTelegram(200);
    addClick('emirates', null);

    // When the schedule runs
    await worker.scheduled(null, { ...env, TELEGRAM_BOT_TOKEN: undefined });

    // Then nothing is sent
    assert.equal(telegram.callCount(), 0);
  });
});
