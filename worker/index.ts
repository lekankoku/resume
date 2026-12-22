import type { Env } from './env.ts';
import { LINK_TARGETS } from './links.ts';
import { sendClickNotifications } from './notifications.ts';
import { showStats } from './stats.ts';

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

const LINK_PATH_PREFIX = '/go/';
const CAMPAIGN_PATTERN = /^[a-z0-9-]{1,40}$/;
const BOT_PATTERN = /bot|crawl|spider|preview|scan|curl|python|headless/i;

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const requestUrl = new URL(request.url);
    if (requestUrl.pathname === '/stats') return showStats(request, env);

    const linkSlug = requestUrl.pathname.startsWith(LINK_PATH_PREFIX)
      ? requestUrl.pathname.slice(LINK_PATH_PREFIX.length)
      : '';
    if (!Object.hasOwn(LINK_TARGETS, linkSlug)) {
      return new Response('Not found', { status: 404 });
    }

    const referrerUrl = parseUrl(request.headers.get('Referer'));
    const campaign = findCampaign(requestUrl, referrerUrl);
    ctx.waitUntil(
      logClick(request, env, linkSlug, campaign, referrerUrl).catch((error) =>
        console.error('Click logging failed', error)
      )
    );

    return new Response(null, {
      status: 302,
      headers: {
        Location: buildTargetUrl(linkSlug, requestUrl, campaign),
        'Cache-Control': 'no-store',
        'Referrer-Policy': linkSlug === 'home' ? 'strict-origin-when-cross-origin' : 'no-referrer',
      },
    });
  },

  async scheduled(_controller: unknown, env: Env): Promise<void> {
    await sendClickNotifications(env);
  },
};

function parseUrl(value: string | null): URL | null {
  return value && URL.canParse(value) ? new URL(value) : null;
}

function findCampaign(requestUrl: URL, referrerUrl: URL | null): string | null {
  const referrerCampaign =
    referrerUrl?.host === requestUrl.host ? referrerUrl.searchParams.get('utm_campaign') : null;
  const campaign = (requestUrl.searchParams.get('c') ?? referrerCampaign ?? '').toLowerCase();
  return CAMPAIGN_PATTERN.test(campaign) ? campaign : null;
}

async function logClick(
  request: Request,
  env: Env,
  linkSlug: string,
  campaign: string | null,
  referrerUrl: URL | null
): Promise<void> {
  const source = new URL(request.url).searchParams.get('s') === 'site' ? 'site' : 'cv';
  const { cf } = request as Request & { cf?: { country?: string; asOrganization?: string } };
  await env.DB.prepare(
    'INSERT INTO clicks (link, campaign, source, country, network, referrer_host, is_bot) VALUES (?, ?, ?, ?, ?, ?, ?)'
  )
    .bind(
      linkSlug,
      campaign,
      source,
      cf?.country ?? null,
      cf?.asOrganization ?? null,
      referrerUrl?.host ?? null,
      isBot(request) ? 1 : 0
    )
    .run();
}

function isBot(request: Request): boolean {
  const userAgent = request.headers.get('User-Agent');
  return request.method === 'HEAD' || !userAgent || BOT_PATTERN.test(userAgent);
}

function buildTargetUrl(linkSlug: string, requestUrl: URL, campaign: string | null): string {
  const targetUrl = new URL(LINK_TARGETS[linkSlug], requestUrl.origin);
  if (linkSlug === 'home') {
    targetUrl.searchParams.set('utm_source', 'cv');
    if (campaign) targetUrl.searchParams.set('utm_campaign', campaign);
  }
  return targetUrl.toString();
}
