# CI sandbox

A synthetic Nx monorepo for experimenting with CI tooling. It is shaped like a typical
enterprise frontend monorepo and has **labeled, injectable faults**, so tools can be scored
against ground truth.

## What's inside
- 4 React apps (`shop`, `checkout`, `admin`, `account`), each with a Cypress e2e project (50 specs)
- 3 shared libs (`ui`, `data-access`, `utils`) used by every app, so touching a lib marks every e2e project affected
- `PR checks` workflow: `nx affected` → e2e projects → PR labels → sharded reusable `E2E` workflow → JUnit artifacts
- `Traffic bot` (every 4 hours): pushes a synthetic change (occasionally a real regression), dispatches PR checks,
  and re-runs some failures like engineers do

## Fault injection (`faults.json`, `tools/cypress/faults.ts`)
| Fault | Label in output | Control |
|---|---|---|
| Flaky specs (fail at random, pass on retry) | `[injected-flaky]` | `faults.json` → `flaky` |
| Hung spec that trips the 10-minute job timeout | `[injected-slow]` | `faults.json` → `slow` |
| Runner setup failure before tests | `[injected-infra]` | repo variable `INFRA_FAIL_PCT` (default 3) |
| Real regression in shared code | commit message `bot: regression:*` | `tools/bot/make-change.mjs` |

Repo variables: `FAULTS_ENABLED` (default `true`), `CYPRESS_RUN_RETRIES` (default `0`),
`WORKLOAD_SCALE` (default `1`; simulated spec weight, `0` for fast local runs).

## Run locally
```bash
pnpm install
CI=true FAULTS_ENABLED=false WORKLOAD_SCALE=0 pnpm exec cypress run --project apps/shop-e2e
```
<!-- touch: 2026-12-20T23:39:57.769Z -->
