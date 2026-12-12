// Optional per-spec source coverage recording, used for test-selection experiments.
// Inactive unless COVERAGE_RECORDER is the path of a module exporting
// registerCoverage(on, config, options). Output dir: COVERAGE_DIR.
const { pathToFileURL } = require('node:url');

/** Wraps an e2e config so its existing setupNodeEvents still runs first. */
function withCoverage(e2e) {
  const inner = e2e.setupNodeEvents;
  return {
    ...e2e,
    async setupNodeEvents(on, config) {
      const result = (inner ? await inner(on, config) : undefined) ?? config;
      const recorder = process.env['COVERAGE_RECORDER'];
      if (!recorder) return result;
      const { registerCoverage } = await import(pathToFileURL(recorder).href);
      return registerCoverage(on, result, process.env['COVERAGE_DIR'] ? { outDir: process.env['COVERAGE_DIR'] } : {});
    },
  };
}

module.exports = { withCoverage };
