# lekankoku.com

My resume site, built with React and Vite and served by a Cloudflare Worker.

## How it works

- `App.tsx` and `constants.tsx` hold the page and its content.
- `worker/` handles `/go/*` links, which record a click and redirect, and `/stats`, a private page behind Cloudflare Access.
- An hourly cron job sends new clicks to Telegram.
- `migrations/` holds the schema for the D1 database that stores clicks.
- `infra/` holds the Terraform for the database and the access rules.

## Run locally

```sh
npm install
npm run dev
```

This serves the page at http://localhost:3000. The Worker routes are not available in this mode.

## Test and build

```sh
npm test
npm run build
```

Telegram notifications need the `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` secrets. Without them, no messages are sent.
