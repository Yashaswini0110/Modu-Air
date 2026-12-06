import { readFileSync } from 'node:fs';

const env = readFileSync(new URL('../.env', import.meta.url), 'utf8');
const key = env.match(/^POSTHOG_PERSONAL_API_KEY=(.*)$/m)[1].trim();
const headers = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
const project = 'https://us.posthog.com/api/projects/794340';
const dashboardId = 2463614;

const demoFilter = [{
  key: 'data_source',
  value: ['simulated_demonstration'],
  operator: 'exact',
  type: 'event',
}];
const dateRange = { date_from: '2026-09-10', date_to: '2026-12-03', explicitDate: true };
const breakdownFilter = {
  breakdown: 'ab_variant',
  breakdown_type: 'event',
  breakdowns: [{ property: 'ab_variant', type: 'event' }],
};

function trends({ event, math, display, interval, name }) {
  return {
    kind: 'InsightVizNode',
    source: {
      kind: 'TrendsQuery',
      series: [{
        kind: 'EventsNode',
        event,
        name: event || 'All events',
        math,
        custom_name: name,
      }],
      trendsFilter: { display, showLegend: true, showValuesOnSeries: true },
      breakdownFilter,
      properties: demoFilter,
      dateRange,
      filterTestAccounts: false,
      interval,
    },
  };
}

function barQuery(sql, x, y, label) {
  return {
    kind: 'DataVisualizationNode',
    display: 'ActionsBar',
    source: { kind: 'HogQLQuery', query: sql },
    chartSettings: {
      xAxis: { column: x },
      yAxis: [{ column: y, settings: { display: { label } } }],
    },
    tableSettings: {
      columns: [
        { column: x, settings: { display: { label: 'Variant' } } },
        { column: y, settings: { display: { label } } },
      ],
    },
  };
}

const where = `properties.data_source = 'simulated_demonstration'
  AND timestamp >= toDateTime('2026-09-10 00:00:00')
  AND timestamp < toDateTime('2026-12-04 00:00:00')`;

const rateSql = `SELECT
  properties.ab_variant AS variant,
  round(100 * count(DISTINCT if(event = 'add_to_cart', distinct_id, NULL)) / count(DISTINCT distinct_id), 1) AS add_to_cart_rate
FROM events
WHERE ${where}
GROUP BY variant
ORDER BY variant`;

const churnSql = `SELECT
  ab_variant AS variant,
  round(100 * countIf(last_seen < toDateTime('2026-11-20 00:00:00')) / count(), 1) AS churn_percent
FROM (
  SELECT distinct_id, any(properties.ab_variant) AS ab_variant, max(timestamp) AS last_seen
  FROM events
  WHERE ${where}
  GROUP BY distinct_id
)
GROUP BY variant
ORDER BY variant`;

const sessionSql = `SELECT
  properties.ab_variant AS variant,
  round(avg(toFloat(properties.session_duration_seconds)), 0) AS average_session_seconds
FROM events
WHERE event = 'page_view' AND ${where}
GROUP BY variant
ORDER BY variant`;

async function send(path, method, body) {
  const response = await fetch(`${project}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  const json = text ? JSON.parse(text) : {};
  if (!response.ok) throw new Error(`${method} ${path} ${response.status} ${text.slice(0, 500)}`);
  return json;
}

const updates = [
  [15103102, 'Weekly unique users', 'Two lines, control and premium, for each week from 10 Sep 2026 through 3 Dec 2026. data_source = simulated_demonstration.', trends({ event: null, math: 'dau', display: 'ActionsLineGraph', interval: 'week', name: 'Unique users' })],
  [15103116, 'Weekly events', 'Event count each week, split by variant. data_source = simulated_demonstration, 10 Sep 2026 through 3 Dec 2026.', trends({ event: null, math: 'total', display: 'ActionsAreaGraph', interval: 'week', name: 'Events' })],
  [15103115, 'Churn', 'Percent of demonstration users with an event, then none from 20 Nov 2026 through 3 Dec 2026.', barQuery(churnSql, 'variant', 'churn_percent', 'Churn %')],
];

for (const [id, name, description, query] of updates) {
  await send(`/insights/${id}/`, 'PATCH', { name, description, query });
  console.log('updated', id, name);
}

const created = [];
for (const item of [
  ['Unique users', 'Unique demonstration users, 10 Sep 2026 through 3 Dec 2026. One bar per variant.', trends({ event: null, math: 'dau', display: 'ActionsBarValue', interval: 'day', name: 'Unique users' })],
  ['Sessions', 'Sessions in the demonstration, 10 Sep 2026 through 3 Dec 2026. One bar per variant.', trends({ event: 'page_view', math: 'unique_session', display: 'ActionsBarValue', interval: 'day', name: 'Sessions' })],
  ['Add-to-cart rate', 'Percent of unique demonstration users who added to cart. 10 Sep 2026 through 3 Dec 2026.', barQuery(rateSql, 'variant', 'add_to_cart_rate', 'Add-to-cart rate %')],
  ['Average session length', 'Average session_duration_seconds on demonstration page views. 10 Sep 2026 through 3 Dec 2026.', barQuery(sessionSql, 'variant', 'average_session_seconds', 'Seconds')],
]) {
  const [name, description, query] = item;
  const insight = await send('/insights/', 'POST', { name, description, query, dashboards: [dashboardId] });
  created.push(insight);
  console.log('created', insight.id, name);
}

const dash = await send(`/dashboards/${dashboardId}/`, 'GET');
const byName = Object.fromEntries((dash.tiles || []).map((tile) => [tile.insight?.name, tile.id]));
const place = (name, x, y, w, h) => ({ id: byName[name], layouts: { sm: { x, y, w, h } } });
const tiles = [
  place('Weekly unique users', 0, 0, 12, 6),
  place('Unique users', 0, 6, 4, 5),
  place('Sessions', 4, 6, 4, 5),
  place('Add-to-cart rate', 8, 6, 4, 5),
  place('Weekly retention', 0, 11, 7, 7),
  place('Churn', 7, 11, 5, 6),
  place('Weekly events', 0, 18, 8, 5),
  place('Average session length', 8, 18, 4, 5),
].filter((tile) => tile.id);

const saved = await send(`/dashboards/${dashboardId}/`, 'PATCH', { tiles });
console.log('tiles now', (saved.tiles || []).map((tile) => `${tile.insight?.name} ${JSON.stringify(tile.layouts?.sm)}`).join(' | '));
