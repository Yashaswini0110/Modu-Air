import { readFileSync } from 'node:fs';

const env = readFileSync(new URL('../.env', import.meta.url), 'utf8');
const key = env.match(/^POSTHOG_PERSONAL_API_KEY=(.*)$/m)[1].trim();
const headers = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
const project = 'https://us.posthog.com/api/projects/794340';

const dashboards = await fetch(`${project}/dashboards/?limit=50`, { headers }).then((response) => response.json());
for (const dash of dashboards.results || []) {
  console.log(`dash ${dash.id} ${dash.name} tiles=${dash.tiles?.length ?? 'list'}`);
}

const dash = await fetch(`${project}/dashboards/2463614/`, { headers }).then((response) => response.json());
console.log('board', dash.id, dash.name);
for (const tile of dash.tiles || []) {
  console.log('tile', tile.id, tile.insight?.id, tile.insight?.name);
}

const insight = await fetch(`${project}/insights/15103102/`, { headers }).then((response) => response.json());
console.log(JSON.stringify(insight.query, null, 2).slice(0, 2500));
