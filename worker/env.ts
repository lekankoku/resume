interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  run(): Promise<unknown>;
  all<Row>(): Promise<{ results: Row[] }>;
}

export interface Env {
  DB: { prepare(query: string): D1Statement };
  ACCESS_TEAM_URL: string;
  ACCESS_AUDIENCE: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
}
