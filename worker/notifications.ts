import type { Env } from './env.ts';

interface PendingClick {
  id: number;
  clicked_at: string;
  link: string;
  campaign: string | null;
  source: string;
  country: string | null;
  network: string | null;
}

const PENDING_CLICKS_QUERY = `
  SELECT id, clicked_at, link, campaign, source, country, network
  FROM clicks WHERE is_bot = 0 AND notified_at IS NULL ORDER BY id LIMIT 30`;

const berlinTimeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Berlin',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

export async function sendClickNotifications(env: Env): Promise<void> {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;

  const { results: pendingClicks } = await env.DB.prepare(PENDING_CLICKS_QUERY).all<PendingClick>();
  if (pendingClicks.length === 0) return;

  await sendTelegramMessage(env, pendingClicks.map(describeClick).join('\n\n'));
  await env.DB.prepare(
    'UPDATE clicks SET notified_at = CURRENT_TIMESTAMP WHERE notified_at IS NULL AND id <= ?'
  )
    .bind(pendingClicks[pendingClicks.length - 1].id)
    .run();
}

function describeClick(click: PendingClick): string {
  const clickedAt = berlinTimeFormat.format(new Date(`${click.clicked_at.replace(' ', 'T')}Z`));
  const origin = click.source === 'site' ? 'on your site' : 'in your CV';
  return [
    `${click.campaign ?? 'untagged'}: opened ${click.link} ${origin}`,
    `Network: ${click.network ?? 'unknown'} (${click.country ?? 'unknown country'})`,
    clickedAt,
  ].join('\n');
}

async function sendTelegramMessage(env: Env, text: string): Promise<void> {
  const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text }),
  });
  if (!response.ok) throw new Error(`Telegram responded with ${response.status}`);
}
