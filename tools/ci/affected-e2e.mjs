// Usage: node tools/ci/affected-e2e.mjs <base-ref>
// Prints GitHub Actions outputs: matrix (project x shard), any, labels.
// Mirrors a common enterprise pattern: nx affected -> e2e projects -> PR labels -> dispatched jobs.
import { execFileSync } from 'node:child_process';

const base = process.argv[2] || 'origin/main';
const SHARDS = { 'checkout-e2e': 3, 'shop-e2e': 2, 'admin-e2e': 2, 'account-e2e': 2 };

const out = execFileSync(
  'pnpm',
  ['exec', 'nx', 'show', 'projects', '--affected', `--base=${base}`, '--head=HEAD', '--json'],
  { encoding: 'utf8', env: { ...process.env, NX_DAEMON: 'false', NX_NO_CLOUD: 'true' } },
);
const affected = JSON.parse(out).filter((p) => p.endsWith('-e2e')).sort();

const include = affected.flatMap((project) => {
  const shards = SHARDS[project] ?? 1;
  return Array.from({ length: shards }, (_, i) => ({ project, shard: i + 1, shards }));
});

console.error(`affected e2e projects (base ${base}): ${affected.join(', ') || 'none'}`);
console.log(`matrix=${JSON.stringify({ include })}`);
console.log(`any=${include.length > 0}`);
console.log(`labels=${affected.map((p) => `e2e:${p.replace(/-e2e$/, '')}`).join(' ')}`);
