import { readFileSync } from 'node:fs';

const env = readFileSync(new URL('../.env', import.meta.url), 'utf8');
const key = env.match(/^POSTHOG_PERSONAL_API_KEY=(.*)$/m)[1].trim();
const headers = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
const project = 'https://us.posthog.com/api/projects/794340';

const dash = await fetch(`${project}/dashboards/2463614/`, { headers }).then((response) => response.json());
console.log('PA EXAM tiles:');
for (const tile of dash.tiles || []) console.log('-', tile.insight?.name || tile.insight?.id);

const insight = await fetch(`${project}/insights/15103102/`, { headers }).then((response) => response.json());
console.log('columns', JSON.stringify(insight.query.tableSettings));

const ran = await fetch(`${project}/query/`, {
  method: 'POST',
  headers,
  body: JSON.stringify({ query: insight.query.source }),
}).then((response) => response.json());
console.log('rows', JSON.stringify(ran.results));

const live = await fetch(`${project}/insights/15103382/`, { headers }).then((response) => response.json());
const liveRan = await fetch(`${project}/query/`, {
  method: 'POST',
  headers,
  body: JSON.stringify({ query: live.query.source }),
}).then((response) => response.json());
const preview = (liveRan.results || []).map((row) => ({
  label: row.custom_name || row.label,
  variant: row.breakdown_value,
  value: row.aggregated_value,
}));
console.log('live', JSON.stringify(preview));
