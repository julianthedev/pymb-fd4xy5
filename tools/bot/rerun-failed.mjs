// Re-runs some recent failed PR runs, like engineers clicking "Re-run failed jobs".
import { execFileSync } from 'node:child_process';

const gh = (args) => execFileSync('gh', args, { encoding: 'utf8' });
const runs = JSON.parse(
  gh(['run', 'list', '--workflow', 'pr.yml', '--limit', '40', '--json', 'databaseId,conclusion,attempt,createdAt']),
);
const cutoff = Date.now() - 12 * 3600_000;
const candidates = runs.filter((r) => r.conclusion === 'failure' && r.attempt < 3 && Date.parse(r.createdAt) > cutoff);

let n = 0;
for (const r of candidates) {
  if (n >= 3 || Math.random() > 0.7) continue; // humans don't re-run everything
  try {
    gh(['run', 'rerun', String(r.databaseId), '--failed']);
    console.log(`re-ran ${r.databaseId} (attempt ${r.attempt} -> ${r.attempt + 1})`);
    n++;
  } catch (err) {
    console.log(`could not re-run ${r.databaseId}: ${String(err).split('\n')[0]}`);
  }
}
console.log(`re-ran ${n} of ${candidates.length} recent failed runs`);
