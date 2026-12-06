import { readFileSync } from 'node:fs';

const env = readFileSync(new URL('../.env', import.meta.url), 'utf8');
const key = env.match(/^POSTHOG_PERSONAL_API_KEY=(.*)$/m)?.[1]?.trim();
const headers = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
const project = 'https://us.posthog.com/api/projects/794340';

const comparisonQuery = `SELECT
  properties.ab_variant AS ab_variant,
  count(DISTINCT distinct_id) AS unique_users,
  count(DISTINCT properties.$session_id) AS sessions,
  round(count(DISTINCT if(event = 'add_to_cart', distinct_id, NULL)) / count(DISTINCT distinct_id), 4) AS add_to_cart_rate
FROM events
WHERE properties.data_source = 'simulated_demonstration'
  AND timestamp >= toDateTime('2026-09-10 00:00:00')
  AND timestamp < toDateTime('2026-12-04 00:00:00')
GROUP BY ab_variant
ORDER BY ab_variant`;

async function patch(id, body) {
  const response = await fetch(`${project}/insights/${id}/`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${id} ${response.status} ${text.slice(0, 400)}`);
  console.log(`patched ${id}`);
}

await patch(15103102, {
  description:
    'Demonstration only. data_source = simulated_demonstration, 10 Sep 2026 through 3 Dec 2026. One row per ab_variant. Add-to-cart rate is unique users who added to cart divided by unique users.',
  query: {
    kind: 'DataVisualizationNode',
    display: 'ActionsTable',
    source: { kind: 'HogQLQuery', query: comparisonQuery },
  },
});

const funnel = await fetch(`${project}/insights/15103112/`, { headers }).then((response) => response.json());
funnel.query.source.breakdownFilter = {
  breakdown: 'ab_variant',
  breakdown_type: 'event',
  breakdowns: [{ property: 'ab_variant', type: 'event' }],
};
await patch(15103112, { query: funnel.query });

const checked = await fetch(`${project}/query/`, {
  method: 'POST',
  headers,
  body: JSON.stringify({ query: { kind: 'HogQLQuery', query: comparisonQuery } }),
}).then((response) => response.json());
console.log(JSON.stringify(checked.results));
