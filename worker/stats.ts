import { hasValidAccessToken } from './access.ts';
import type { Env } from './env.ts';

type StatsRow = Record<string, string | number | null>;

const STATS_QUERIES = {
  'By application': `
    SELECT COALESCE(campaign, 'untagged') AS Application, COUNT(*) AS Clicks, MAX(clicked_at) AS "Last click"
    FROM clicks WHERE is_bot = 0 GROUP BY campaign ORDER BY MAX(clicked_at) DESC`,
  'By link': `
    SELECT COALESCE(campaign, 'untagged') AS Application, link AS Link, source AS Source, COUNT(*) AS Clicks
    FROM clicks WHERE is_bot = 0 GROUP BY campaign, link, source ORDER BY COUNT(*) DESC`,
  'Last 30 days': `
    SELECT date(clicked_at) AS Day, COUNT(*) AS Clicks
    FROM clicks WHERE is_bot = 0 AND clicked_at >= datetime('now', '-30 days')
    GROUP BY date(clicked_at) ORDER BY date(clicked_at) DESC`,
  'Latest 50 clicks': `
    SELECT clicked_at AS Time, COALESCE(campaign, 'untagged') AS Application, link AS Link, source AS Source,
      country AS Country, referrer_host AS Referrer, CASE is_bot WHEN 1 THEN 'yes' ELSE 'no' END AS "Likely bot"
    FROM clicks ORDER BY id DESC LIMIT 50`,
};

export async function showStats(request: Request, env: Env): Promise<Response> {
  if (!(await hasValidAccessToken(request, env))) {
    return new Response('Forbidden', { status: 403, headers: { 'Cache-Control': 'no-store' } });
  }
  const sections = await Promise.all(
    Object.entries(STATS_QUERIES).map(async ([title, query]) => {
      const { results } = await env.DB.prepare(query).all<StatsRow>();
      return renderSection(title, results);
    })
  );
  return new Response(renderPage(sections), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
      'X-Robots-Tag': 'noindex',
    },
  });
}

function renderPage(sections: string[]): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>CV link clicks</title>
<style>
body { font: 16px/1.5 Georgia, serif; max-width: 960px; margin: 0 auto; padding: 32px 24px; }
h1 { border-bottom: 4px solid #000; padding-bottom: 16px; }
h2 { margin-top: 48px; }
div { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; }
th, td { text-align: left; padding: 8px 16px 8px 0; border-bottom: 1px solid #ccc; white-space: nowrap; }
th { border-bottom-color: #000; }
</style>
</head>
<body>
<h1>CV link clicks</h1>
<p>Times are in UTC. Likely bots appear only in the latest clicks.</p>
${sections.join('\n')}
</body>
</html>`;
}

function renderSection(title: string, rows: StatsRow[]): string {
  if (rows.length === 0) return `<h2>${title}</h2><p>No clicks yet.</p>`;
  const headerCells = Object.keys(rows[0]).map((name) => `<th scope="col">${name}</th>`);
  const bodyRows = rows.map((row) => {
    const cells = Object.values(row).map((value) => `<td>${escapeHtml(String(value ?? '–'))}</td>`);
    return `<tr>${cells.join('')}</tr>`;
  });
  return `<h2>${title}</h2><div><table><thead><tr>${headerCells.join('')}</tr></thead><tbody>${bodyRows.join('')}</tbody></table></div>`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
