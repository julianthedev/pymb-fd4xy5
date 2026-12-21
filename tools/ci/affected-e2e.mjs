// Usage: node tools/ci/affected-e2e.mjs <base-ref>
// Prints GitHub Actions outputs: matrix (project x shard), any, labels.
// Mirrors a common enterprise pattern: nx affected -> e2e projects -> PR labels -> dispatched jobs.
//
// Optional duration-balanced sharding: if $SHARD_PLANNER points at a planner script, specs are
// split by recorded duration (matrix entries then carry an explicit `specs` list). Any problem
// with the planner falls back to the static round-robin split below.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, writeFileSync } from 'node:fs';

const base = process.argv[2] || 'origin/main';
const SHARDS = { 'checkout-e2e': 3, 'shop-e2e': 2, 'admin-e2e': 2, 'account-e2e': 2 };

const out = execFileSync(
  'pnpm',
  ['exec', 'nx', 'show', 'projects', '--affected', `--base=${base}`, '--head=HEAD', '--json'],
  { encoding: 'utf8', env: { ...process.env, NX_DAEMON: 'false', NX_NO_CLOUD: 'true' } },
);
const affected = JSON.parse(out).filter((p) => p.endsWith('-e2e')).sort();

const specsOf = (project) =>
  readdirSync(`apps/${project}/src/e2e`)
    .filter((f) => f.endsWith('.cy.ts'))
    .sort()
    .map((f) => `apps/${project}/src/e2e/${f}`);

function planned() {
  const planner = process.env.SHARD_PLANNER;
  const timings = process.env.SHARD_TIMINGS;
  if (!planner || affected.length === 0) return null;
  if (!timings || !existsSync(timings)) {
    console.error('no spec timings yet, using static shards');
    return null;
  }
  try {
    // SHARD_MODE=fixed: keep today's shard counts, only balance which specs go where.
    const fixed = process.env.SHARD_MODE === 'fixed';
    const groups = affected.map((name) => ({ name, specs: specsOf(name), ...(fixed ? { shards: SHARDS[name] ?? 1 } : {}) }));
    writeFileSync('.shard-groups.json', JSON.stringify({ groups }));
    const args = (process.env.SHARD_ARGS || '').split(/\s+/).filter(Boolean);
    const raw = execFileSync('bash', [planner, 'plan', '.shard-groups.json', timings, ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
      timeout: 120_000,
    });
    const include = JSON.parse(raw).include.map((e) => ({ project: e.group, shard: e.shard, shards: e.shards, specs: e.specs }));
    // Sanity: every affected spec exactly once, nothing else.
    const want = affected.flatMap(specsOf).sort().join('\n');
    const got = include.flatMap((e) => e.specs.split(',')).sort().join('\n');
    if (want !== got) throw new Error('plan does not cover the affected specs exactly once');
    return include;
  } catch (err) {
    console.error(`balanced sharding unavailable, using static shards (${String(err.message ?? err).split('\n')[0].slice(0, 120)})`);
    return null;
  }
}

const include =
  planned() ??
  affected.flatMap((project) => {
    const shards = SHARDS[project] ?? 1;
    return Array.from({ length: shards }, (_, i) => ({ project, shard: i + 1, shards, specs: '' }));
  });

console.error(`affected e2e projects (base ${base}): ${affected.join(', ') || 'none'}`);
console.log(`matrix=${JSON.stringify({ include })}`);
console.log(`any=${include.length > 0}`);
console.log(`labels=${affected.map((p) => `e2e:${p.replace(/-e2e$/, '')}`).join(' ')}`);
