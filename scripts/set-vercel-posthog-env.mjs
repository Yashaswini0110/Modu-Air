import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const envText = readFileSync(new URL('../.env', import.meta.url), 'utf8');
const values = Object.fromEntries(
  envText
    .split(/\r?\n/)
    .filter((line) => line.includes('=') && !line.trim().startsWith('#'))
    .map((line) => {
      const index = line.indexOf('=');
      return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
    }),
);

const scope = 'team_1ll9NHPrNfFkuaEkle1O1YJJ';
const skip = new Set(['POSTHOG_PERSONAL_API_KEY', 'VITE_AB_VARIANT']);

function add(project, name, value) {
  if (!value) {
    console.log(`skip empty ${project} ${name}`);
    return;
  }
  const result = spawnSync(
    'npx',
    [
      'vercel',
      'env',
      'add',
      name,
      '--environment',
      'production,preview,development',
      '--value',
      value,
      '--yes',
      '--no-sensitive',
      '--force',
      '--project',
      project,
      '--scope',
      scope,
    ],
    { encoding: 'utf8', shell: true },
  );
  const output = `${result.stdout || ''}\n${result.stderr || ''}`.replaceAll(value, '[set]');
  console.log(`${project} ${name} status=${result.status}`);
  console.log(output.slice(0, 400));
}

for (const name of ['VITE_POSTHOG_KEY', 'VITE_POSTHOG_HOST']) {
  add('pavitra-premium', name, values[name]);
}

const created = spawnSync(
  'npx',
  ['vercel', 'project', 'add', 'pavitra-control', '--scope', scope],
  { encoding: 'utf8', shell: true },
);
console.log(`create control status=${created.status}`);
console.log(`${created.stdout || ''}\n${created.stderr || ''}`.slice(0, 500));

for (const [name, value] of Object.entries(values)) {
  if (skip.has(name) || !name.startsWith('VITE_')) continue;
  add('pavitra-control', name, value);
}
