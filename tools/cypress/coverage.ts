// Browser half of the optional coverage recorder (see coverage-node.js).
// Uses V8 precise coverage over CDP, so no build instrumentation is needed; the app
// only needs source maps. Does nothing unless the Node half enabled it.

const TASK = 'specCoverage:record';
const FLAG = 'SPEC_COVERAGE_RECORDER';

interface CdpScript {
  url: string;
  functions: { ranges: { startOffset: number; endOffset: number; count: number }[] }[];
}

const enabled = () => Cypress.expose(FLAG) === true && Cypress.browser.family === 'chromium';
const cdp = (command: string, params: Record<string, unknown> = {}) =>
  Promise.resolve(Cypress.automation('remote:debugger:protocol', { command, params }));
let startError: string | undefined;

async function take(testState: string | undefined) {
  const base = { spec: Cypress.spec.relative, browser: Cypress.browser.name, scripts: [] as { url: string; fns: number[] }[] };
  if (startError) return { ...base, error: startError };
  // A failed test may have stopped early: its coverage can be partial, so flag it.
  const failed = testState === 'failed' ? 'test failed: coverage may be partial' : undefined;
  try {
    const origin = new URL(Cypress.config('baseUrl') ?? '').origin;
    const res = (await cdp('Profiler.takePreciseCoverage')) as { result?: CdpScript[] } | null;
    for (const s of res?.result ?? []) {
      let u: URL;
      try { u = new URL(s.url); } catch { continue; }
      if (u.origin !== origin || u.pathname.startsWith('/__') || !/\.[cm]?js$/.test(u.pathname)) continue;
      // Flat [start, end, executed] per function. functions[0] is module top level: skipped.
      const fns: number[] = [];
      for (let i = 1; i < s.functions.length; i++) {
        const r = s.functions[i]?.ranges[0];
        if (r) fns.push(r.startOffset, r.endOffset, r.count > 0 ? 1 : 0);
      }
      base.scripts.push({ url: s.url, fns });
    }
    return failed ? { ...base, error: failed } : base;
  } catch (err) {
    return { ...base, error: String(err) };
  }
}

before(() => {
  if (!enabled()) return;
  startError = undefined;
  const start = cdp('Profiler.enable')
    .then(() => cdp('Profiler.startPreciseCoverage', { callCount: false, detailed: false }))
    .catch((err: unknown) => { startError = String(err); });
  cy.wrap(start, { log: false, timeout: 30_000 });
});

afterEach(function () {
  if (!enabled()) return;
  cy.wrap(take(this.currentTest?.state), { log: false, timeout: 30_000 }).then((payload) => cy.task(TASK, payload, { log: false, timeout: 120_000 }));
});
