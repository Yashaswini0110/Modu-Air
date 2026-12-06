import { readFileSync } from 'node:fs';

const env = readFileSync(new URL('../.env', import.meta.url), 'utf8');
const key = env.match(/^POSTHOG_PERSONAL_API_KEY=(.*)$/m)[1].trim();
const headers = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
const project = 'https://us.posthog.com/api/projects/794340';

const dash = await fetch(`${project}/dashboards/2463614/`, { headers }).then((r) => r.json());
console.log('name', dash.name, 'tiles', dash.tiles?.length);
for (const tile of dash.tiles || []) {
  console.log(JSON.stringify({
    tile: tile.id,
    insight: tile.insight?.id,
    name: tile.insight?.name,
    layouts: tile.layouts,
  }));
}
