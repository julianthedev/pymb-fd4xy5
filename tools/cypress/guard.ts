// Generated from the recorder package (Apache-2.0); do not edit by hand.
export const GUARD_TASK = "specGuard:budget";
export const GUARD_EXPOSE_KEY = "SPEC_GUARD";

export interface Budget {
  budgetMs: number;
  budgetSec: number;
  medianSec: number;
  multiplier: number;
}
// Hung-spec guard, browser side. Import FIRST in cypress/support/e2e.ts:
//   import '<this package>/guard-support';
// Does nothing unless registerSpecGuard() enabled it and the spec has a budget.
// When the budget runs out it throws from a timer; Cypress fails the running test or hook
// with that error, skips the spec's remaining tests, and moves on to the next spec.


interface Chainable {
  then(fn: (v: unknown) => unknown): Chainable;
}
declare const Cypress: {
  spec: { relative: string; absolute: string };
  expose?: (key: string) => unknown;
  env?: (key: string) => unknown;
};
declare const cy: { task(name: string, arg: unknown, opts?: { log?: boolean; timeout?: number }): Chainable };
declare function before(fn: () => void): void;
declare function after(fn: () => void): void;

const enabled = (): boolean => {
  try {
    return (typeof Cypress.expose === "function" ? Cypress.expose(GUARD_EXPOSE_KEY) : Cypress.env?.(GUARD_EXPOSE_KEY)) === true;
  } catch {
    return false;
  }
};

let timer: ReturnType<typeof setTimeout> | undefined;

before(() => {
  if (!enabled()) return;
  const started = Date.now();
  cy.task(GUARD_TASK, Cypress.spec.absolute, { log: false, timeout: 10_000 }).then((b) => {
    const budget = b as Budget | null;
    if (!budget || !(budget.budgetMs > 0)) return;
    const spec = Cypress.spec.relative;
    timer = setTimeout(
      () => {
        throw new Error(
          `[spec-timeout] ${spec} ran past its time budget of ${budget.budgetSec}s ` +
            `(${budget.multiplier}x its usual ${budget.medianSec}s). Stopped so the rest of the shard can run.`,
        );
      },
      Math.max(1000, budget.budgetMs - (Date.now() - started)),
    );
  });
});

after(() => {
  if (timer !== undefined) clearTimeout(timer);
  timer = undefined;
});
