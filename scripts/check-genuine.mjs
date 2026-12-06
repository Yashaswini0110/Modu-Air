import { readFileSync } from 'node:fs';

const env = readFileSync(new URL('../.env', import.meta.url), 'utf8');
const key = env.match(/^POSTHOG_PERSONAL_API_KEY=(.*)$/m)[1].trim();
const headers = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
const project = 'https://us.posthog.com/api/projects/794340';

async function hog(query) {
  const response = await fetch(`${project}/query/`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query: { kind: 'HogQLQuery', query } }),
  });
  const json = await response.json();
  if (!response.ok) throw new Error(JSON.stringify(json).slice(0, 400));
  return json.results;
}

const genuine = await hog(`
SELECT properties.ab_variant AS variant, event, count() AS n
FROM events
WHERE properties.data_source = 'genuine'
  AND timestamp > now() - INTERVAL 1 DAY
GROUP BY variant, event
ORDER BY variant, event
`);
console.log('genuine', JSON.stringify(genuine));

const person = await hog(`
SELECT person.properties.demo_label, person.properties.ab_variant, person.properties.ab_experiment, person.properties.data_source
FROM events
WHERE distinct_id = 'sim_premium_001'
LIMIT 1
`);
console.log('person', JSON.stringify(person));

const dash = await fetch(`${project}/dashboards/2463614/`, { headers }).then((response) => response.json());
console.log('dashboard', dash.name, 'tiles', dash.tiles?.length);
for (const tile of dash.tiles || []) {
  const insight = tile.insight;
  const source = insight?.query?.source || {};
  const text = JSON.stringify(insight?.query || {});
  console.log(insight?.name, 'filtered', text.includes('simulated_demonstration'));
  if (insight?.name === 'Purchase funnel') {
    console.log('funnel breakdown', JSON.stringify(source.breakdownFilter));
  }
}
