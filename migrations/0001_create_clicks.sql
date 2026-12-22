CREATE TABLE clicks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clicked_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  link TEXT NOT NULL,
  campaign TEXT,
  source TEXT NOT NULL,
  country TEXT,
  referrer_host TEXT,
  is_bot INTEGER NOT NULL
);
