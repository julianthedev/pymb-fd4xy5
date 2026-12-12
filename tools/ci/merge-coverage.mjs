#!/usr/bin/env node
// Merges per-project coverage-map artifacts into one map and prints a Markdown summary.
// usage: merge-coverage.mjs <partsDir> <out.json>
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { mergeCoverageDirs } from '../cypress/recorder/map.js';

const [partsDir, out] = process.argv.slice(2);
if (!out) {
  console.error('usage: merge-coverage.mjs <partsDir> <out.json>');
  process.exit(2);
}
const dirs = readdirSync(partsDir)
  .map((d) => path.join(partsDir, d))
  .filter((d) => statSync(d).isDirectory());
const map = mergeCoverageDirs(dirs);
writeFileSync(out, `${JSON.stringify(map)}\n`);

const specs = Object.entries(map.specs);
const incomplete = specs.filter(([, s]) => !s.complete).map(([k]) => k);
const byProject = {};
for (const [k] of specs) byProject[k.split('/')[1]] = (byProject[k.split('/')[1]] ?? 0) + 1;
console.log(`### Coverage map
| | |
|---|---|
| Specs recorded | ${specs.length} |
| Complete | ${specs.length - incomplete.length} |
| App scripts | ${Object.keys(map.scripts).length} |
| Commit | \`${map.commits.join(', ') || 'unknown'}\` |
| Per project | ${Object.entries(byProject).map(([p, n]) => `${p}: ${n}`).join(', ') || '-'} |
${incomplete.length ? `\nIncomplete (always run by selection):\n${incomplete.map((s) => `- \`${s}\``).join('\n')}` : ''}`);
if (specs.length === 0) process.exit(1);
