// Usage: node tools/ci/shard-specs.mjs <project> <shard> <shards>
// Naive round-robin split by filename, like many real pipelines. It ignores spec
// duration on purpose, so shards are unbalanced (a problem worth measuring).
import { readdirSync } from 'node:fs';

const [project, shardArg, shardsArg] = process.argv.slice(2);
const shard = Number(shardArg ?? 1);
const shards = Number(shardsArg ?? 1);
const dir = `apps/${project}/src/e2e`;
const specs = readdirSync(dir).filter((f) => f.endsWith('.cy.ts')).sort();
const mine = specs.filter((_, i) => i % shards === shard - 1).map((f) => `${dir}/${f}`);
process.stdout.write(mine.join(','));
