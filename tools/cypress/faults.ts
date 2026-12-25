// Fault injection for CI experiments. Every injected failure message starts with
// [injected-flaky] or [injected-slow], which is the ground truth used to score tools.

interface FaultConfig {
  baseWaitMs?: number;
  weights?: Record<string, number>;
  flaky?: Record<string, number>;
  slow?: Record<string, { probability: number; extraMs: number }>;
}

const cfg: FaultConfig = Cypress.expose('FAULTS') ?? {};
const enabled = String(Cypress.expose('FAULTS_ENABLED')) !== 'false';
const key = `${Cypress.expose('PROJECT')}/${Cypress.spec.relative}`;
let flakeNow = false;
let slowNow = false;

// Ground truth for scoring: if the hung-spec guard stops a spec we deliberately hung,
// label the failure as injected (a real hang would keep the plain [spec-timeout] label).
Cypress.on('fail', (err) => {
  if (slowNow && err.message.includes('[spec-timeout]')) err.message = `[injected-slow] ${err.message}`;
  throw err;
});

before(() => {
  // Simulated workload: real enterprise specs are much heavier than these toy apps.
  const weight = cfg.weights?.[key] ?? 1;
  const scale = Number(Cypress.expose('WORKLOAD_SCALE') ?? 1);
  if (cfg.baseWaitMs && scale > 0) cy.wait(weight * cfg.baseWaitMs * scale, { log: false });
  if (!enabled) return;
  flakeNow = Math.random() < (cfg.flaky?.[key] ?? 0);
  const slow = cfg.slow?.[key];
  slowNow = false;
  if (slow && Math.random() < Number(Cypress.expose('FORCE_SLOW') ? 1 : slow.probability)) {
    slowNow = true;
    cy.log('[injected-slow] simulating a hung spec');
    cy.wait(slow.extraMs, { log: false });
  }
});

beforeEach(() => {
  if (flakeNow) {
    flakeNow = false; // a retry of the same test passes, like a real flake
    throw new Error(`[injected-flaky] simulated intermittent failure in ${key}`);
  }
});
