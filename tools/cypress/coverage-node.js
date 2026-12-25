// Optional per-spec source coverage recording, used for test-selection experiments.
// Inactive unless COVERAGE_RECORDER is the path of a module exporting
// registerCoverage(on, config, options). Output dir: COVERAGE_DIR.
// Optional hung-spec guard: active when SPEC_GUARD_TIMINGS points at a spec-timings.json.
const { existsSync } = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

/** Wraps an e2e config so its existing setupNodeEvents still runs first. */
function withCoverage(e2e) {
  const inner = e2e.setupNodeEvents;
  return {
    ...e2e,
    async setupNodeEvents(on, config) {
      let result = (inner ? await inner(on, config) : undefined) ?? config;
      const timings = process.env['SPEC_GUARD_TIMINGS'];
      if (timings && existsSync(timings)) {
        try {
          const { registerSpecGuard } = await import(pathToFileURL(path.join(__dirname, 'recorder', 'guard.js')).href);
          result = registerSpecGuard(on, result, { timingsFile: timings, multiplier: 3, minSec: 60 });
        } catch (err) {
          console.log(`[spec-guard] disabled: ${err.message}`);
        }
      }
      const recorder = process.env['COVERAGE_RECORDER'];
      if (!recorder) return result;
      const { registerCoverage } = await import(pathToFileURL(recorder).href);
      return registerCoverage(on, result, process.env['COVERAGE_DIR'] ? { outDir: process.env['COVERAGE_DIR'] } : {});
    },
  };
}

module.exports = { withCoverage };
