import { readFileSync, writeFileSync } from 'node:fs';

const env = readFileSync(new URL('../.env', import.meta.url), 'utf8');
const key = env.match(/^POSTHOG_PERSONAL_API_KEY=(.*)$/m)?.[1]?.trim();
if (!key) throw new Error('POSTHOG_PERSONAL_API_KEY missing');

const project = '794340';
const host = 'https://us.posthog.com';
const rangeFrom = '2026-09-10';
const rangeTo = '2026-12-03';
const churnStart = '2026-11-20';

const headers = {
  Authorization: `Bearer ${key}`,
  'Content-Type': 'application/json',
};

async function api(path, body) {
  const response = await fetch(`${host}${path}`, {
    method: body ? 'POST' : 'GET',
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text.slice(0, 500) };
  }
  if (!response.ok) {
    const detail = json.detail || json.type || text.slice(0, 400);
    throw new Error(`${response.status} ${path} ${detail}`);
  }
  return json;
}

const demoFilter = [
  {
    key: 'data_source',
    value: ['simulated_demonstration'],
    operator: 'exact',
    type: 'event',
  },
];

const dateRange = { date_from: rangeFrom, date_to: rangeTo, explicitDate: true };
const breakdownFilter = {
  breakdowns: [{ property: 'ab_variant', type: 'event' }],
};

const comparison = {
  kind: 'InsightVizNode',
  source: {
    kind: 'TrendsQuery',
    series: [
      { kind: 'EventsNode', event: null, name: 'All events', math: 'dau', custom_name: 'Unique users' },
      { kind: 'EventsNode', event: 'page_view', name: 'page_view', math: 'unique_session', custom_name: 'Sessions' },
      { kind: 'EventsNode', event: 'add_to_cart', name: 'add_to_cart', math: 'dau', custom_name: 'Users who added to cart' },
    ],
    trendsFilter: {
      display: 'ActionsTable',
      formulas: ['A', 'B', 'C/A'],
    },
    breakdownFilter,
    properties: demoFilter,
    dateRange,
    filterTestAccounts: false,
    interval: 'day',
  },
};

const funnel = {
  kind: 'InsightVizNode',
  source: {
    kind: 'FunnelsQuery',
    series: ['page_view', 'view_item', 'add_to_cart', 'begin_checkout', 'purchase'].map((event) => ({
      kind: 'EventsNode',
      event,
      name: event,
    })),
    funnelsFilter: {
      funnelVizType: 'steps',
      funnelWindowInterval: 14,
      funnelWindowIntervalUnit: 'day',
      funnelOrderType: 'ordered',
    },
    breakdownFilter,
    properties: demoFilter,
    dateRange,
    filterTestAccounts: false,
  },
};

const retention = {
  kind: 'InsightVizNode',
  source: {
    kind: 'RetentionQuery',
    retentionFilter: {
      retentionType: 'retention_first_time',
      retentionReference: 'total',
      totalIntervals: 12,
      period: 'Week',
      targetEntity: { id: 'page_view', type: 'events' },
      returningEntity: { id: 'page_view', type: 'events' },
    },
    breakdownFilter,
    properties: demoFilter,
    dateRange,
    filterTestAccounts: false,
  },
};

const churnSql = `
SELECT
  ab_variant,
  count() AS users_with_an_event,
  countIf(last_seen < toDateTime('2026-11-20 00:00:00')) AS quiet_for_last_14_days,
  round(countIf(last_seen < toDateTime('2026-11-20 00:00:00')) / count(), 4) AS churn_share
FROM (
  SELECT
    distinct_id,
    any(properties.ab_variant) AS ab_variant,
    max(timestamp) AS last_seen
  FROM events
  WHERE properties.data_source = 'simulated_demonstration'
    AND timestamp >= toDateTime('2026-09-10 00:00:00')
    AND timestamp < toDateTime('2026-12-04 00:00:00')
  GROUP BY distinct_id
)
GROUP BY ab_variant
ORDER BY ab_variant
`.trim();

const churn = {
  kind: 'DataVisualizationNode',
  source: { kind: 'HogQLQuery', query: churnSql },
  display: 'ActionsTable',
};

const engagement = {
  kind: 'InsightVizNode',
  source: {
    kind: 'TrendsQuery',
    series: [
      { kind: 'EventsNode', event: null, name: 'All events', math: 'dau', custom_name: 'Active users' },
      { kind: 'EventsNode', event: null, name: 'All events', math: 'total', custom_name: 'Event count' },
      { kind: 'EventsNode', event: 'page_view', name: 'page_view', math: 'unique_session', custom_name: 'Sessions' },
      {
        kind: 'EventsNode',
        event: 'page_view',
        name: 'page_view',
        math: 'avg',
        math_property: 'session_duration_seconds',
        custom_name: 'Average session seconds',
      },
    ],
    trendsFilter: { display: 'ActionsTable' },
    breakdownFilter,
    properties: demoFilter,
    dateRange,
    filterTestAccounts: false,
    interval: 'day',
  },
};

const insights = [
  {
    name: 'Unique users, sessions, and add-to-cart rate',
    description:
      'Demonstration only. data_source = simulated_demonstration, 10 Sep 2026 through 3 Dec 2026. Broken down by ab_variant. Add-to-cart rate is unique users who added to cart divided by unique users.',
    query: comparison,
  },
  {
    name: 'Purchase funnel',
    description:
      'Demonstration only. Ordered funnel: page_view, view_item, add_to_cart, begin_checkout, purchase. 14-day window. data_source = simulated_demonstration, 10 Sep 2026 through 3 Dec 2026. Broken down by ab_variant. Purchase steps do not call Razorpay.',
    query: funnel,
  },
  {
    name: 'Weekly retention',
    description:
      'Demonstration only. Weekly retention for the accepted weeks from 10 Sep 2026 through 3 Dec 2026. data_source = simulated_demonstration. Broken down by ab_variant.',
    query: retention,
  },
  {
    name: 'Churn in the last 14 days',
    description:
      'Demonstration only. Share of users with at least one event from 10 Sep 2026 through 3 Dec 2026 and no event from 20 Nov 2026 through 3 Dec 2026. The 14-day window is available. data_source = simulated_demonstration. Grouped by ab_variant.',
    query: churn,
  },
  {
    name: 'Engagement',
    description:
      'Demonstration only. Active users, event count, session count, and average session_duration_seconds. data_source = simulated_demonstration, 10 Sep 2026 through 3 Dec 2026. Broken down by ab_variant.',
    query: engagement,
  },
];

const existing = await api(`/api/projects/${project}/dashboards/?limit=50`);
const prior = (existing.results || []).find((item) => item.name === 'Simulated demonstration');
const dashboard = prior
  ? prior
  : await api(`/api/projects/${project}/dashboards/`, {
      name: 'Simulated demonstration',
      description:
        'Labeled demonstration only. Every insight filters data_source = simulated_demonstration. Accepted events run from 10 Sep 2026 through 3 Dec 2026 (9,245 events, 601 series identities, control and premium). Live shop events use data_source = genuine and are not included. No geography.',
      pinned: true,
    });
if (prior) {
  await fetch(`${host}/api/projects/${project}/dashboards/${prior.id}/`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({
      description:
        'Labeled demonstration only. Every insight filters data_source = simulated_demonstration. Accepted events run from 10 Sep 2026 through 3 Dec 2026 (9,245 events, 601 series identities, control and premium). Live shop events use data_source = genuine and are not included. No geography.',
      pinned: true,
    }),
  });
}

const listed = await api(`/api/projects/${project}/insights/?limit=100`);
const already = new Map((listed.results || []).map((item) => [item.name, item]));
const saved = [];
for (const insight of insights) {
  const existingInsight = already.get(insight.name);
  if (existingInsight) {
    saved.push({ id: existingInsight.id, short_id: existingInsight.short_id, name: existingInsight.name });
    console.log(`kept ${existingInsight.id} ${existingInsight.name}`);
    continue;
  }
  const created = await api(`/api/projects/${project}/insights/`, {
    name: insight.name,
    description: insight.description,
    query: insight.query,
    dashboards: [dashboard.id],
  });
  saved.push({ id: created.id, short_id: created.short_id, name: created.name });
  console.log(`saved ${created.id} ${created.name}`);
}

const url = `${host}/project/${project}/dashboard/${dashboard.id}`;
const summary = `Filtered to data_source = simulated_demonstration. Accepted events run from 10 Sep 2026 through 3 Dec 2026.`;
writeFileSync(
  new URL('./demo-dashboard.json', import.meta.url),
  JSON.stringify({ id: dashboard.id, url, insights: saved, rangeFrom, rangeTo, churnStart }, null, 2),
);
console.log(url);
