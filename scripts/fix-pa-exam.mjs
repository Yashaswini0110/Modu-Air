import { readFileSync } from 'node:fs';

const env = readFileSync(new URL('../.env', import.meta.url), 'utf8');
const key = env.match(/^POSTHOG_PERSONAL_API_KEY=(.*)$/m)[1].trim();
const headers = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
const project = 'https://us.posthog.com/api/projects/794340';

async function send(path, method, body) {
  const response = await fetch(`${project}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let json = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text.slice(0, 300) };
  }
  if (!response.ok) {
    throw new Error(`${method} ${path} ${response.status} ${JSON.stringify(json).slice(0, 500)}`);
  }
  return json;
}

const comparisonQuery = `SELECT
  properties.ab_variant AS variant,
  count(DISTINCT distinct_id) AS unique_users,
  count(DISTINCT properties.$session_id) AS sessions,
  round(100 * count(DISTINCT if(event = 'add_to_cart', distinct_id, NULL)) / count(DISTINCT distinct_id), 1) AS add_to_cart_rate_percent
FROM events
WHERE properties.data_source = 'simulated_demonstration'
  AND timestamp >= toDateTime('2026-09-10 00:00:00')
  AND timestamp < toDateTime('2026-12-04 00:00:00')
GROUP BY variant
ORDER BY variant`;

const columns = (names) => ({
  columns: names.map(([column, label]) => ({
    column,
    settings: { display: { label } },
  })),
});

await send('/insights/15103102/', 'PATCH', {
  name: 'Unique users, sessions, and add-to-cart rate',
  description:
    'Demonstration only, 10 Sep 2026 through 3 Dec 2026. Two rows: control and premium. Add-to-cart rate is the percent of unique users who added to cart.',
  query: {
    kind: 'DataVisualizationNode',
    display: 'ActionsTable',
    source: { kind: 'HogQLQuery', query: comparisonQuery },
    tableSettings: columns([
      ['variant', 'Variant'],
      ['unique_users', 'Unique users'],
      ['sessions', 'Sessions'],
      ['add_to_cart_rate_percent', 'Add-to-cart rate (%)'],
    ]),
  },
});
console.log('updated unique users table');

const churn = await send('/insights/15103115/', 'GET');
await send('/insights/15103115/', 'PATCH', {
  query: {
    ...churn.query,
    display: 'ActionsTable',
    tableSettings: columns([
      ['ab_variant', 'Variant'],
      ['users_with_an_event', 'Users with an event'],
      ['quiet_for_last_14_days', 'No event in the last 14 days'],
      ['churn_share', 'Churn share'],
    ]),
  },
});
console.log('updated churn columns');

const removed = await send('/insights/15103112/', 'PATCH', { deleted: true, dashboards: [] });
console.log('removed purchase funnel', removed.deleted, removed.dashboards?.length ?? 0);

const live = await send('/dashboards/', 'POST', {
  name: 'Live shop',
  description:
    'Real visits only. Filter is data_source = genuine. Premium is https://pavitra-premium.vercel.app. Control is https://pavitra-control.vercel.app. This is separate from PA EXAM.',
  pinned: true,
});

const liveInsight = await send('/insights/', 'POST', {
  name: 'Live visitors by variant',
  description:
    'Real shop page views since the sites were connected. data_source = genuine. One row per ab_variant. Premium is the white shop. Control is the neon shop.',
  dashboards: [live.id],
  query: {
    kind: 'InsightVizNode',
    source: {
      kind: 'TrendsQuery',
      series: [
        { kind: 'EventsNode', event: 'page_view', name: 'page_view', math: 'dau', custom_name: 'Unique visitors' },
        { kind: 'EventsNode', event: 'page_view', name: 'page_view', math: 'total', custom_name: 'Page views' },
      ],
      trendsFilter: { display: 'ActionsTable' },
      breakdownFilter: {
        breakdown: 'ab_variant',
        breakdown_type: 'event',
        breakdowns: [{ property: 'ab_variant', type: 'event' }],
      },
      properties: [{ key: 'data_source', value: ['genuine'], operator: 'exact', type: 'event' }],
      dateRange: { date_from: '-30d' },
      filterTestAccounts: false,
      interval: 'day',
    },
  },
});

console.log(`live ${live.id} https://us.posthog.com/project/794340/dashboard/${live.id} insight ${liveInsight.id}`);
