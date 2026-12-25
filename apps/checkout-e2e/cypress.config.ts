const path = require('node:path');
const { nxE2EPreset } = require('@nx/cypress/plugins/cypress-preset');
const { defineConfig } = require('cypress');
const faults = require('../../faults.json');
const { withCoverage } = require('../../tools/cypress/coverage-node');

module.exports = defineConfig({
  reporter: 'junit',
  reporterOptions: {
    mochaFile: path.join(__dirname, '../../junit/checkout-e2e-[hash].xml'),
    toConsole: false,
    testsuitesTitle: 'checkout-e2e',
  },
  retries: { runMode: Number(process.env['CYPRESS_RUN_RETRIES'] ?? 0), openMode: 0 },
  video: false,
  screenshotOnRunFailure: false,
  e2e: withCoverage({
    ...nxE2EPreset(__filename, {
      cypressDir: 'src',
      bundler: 'vite',
      webServerCommands: {
        default: process.env['CI'] ? 'pnpm exec nx run checkout:preview' : 'pnpm exec nx run checkout:dev',
        production: 'pnpm exec nx run checkout:preview',
      },
      ciWebServerCommand: 'pnpm exec nx run checkout:preview',
      ciBaseUrl: 'http://localhost:4300',
    }),
    baseUrl: process.env['CI'] ? 'http://localhost:4300' : 'http://localhost:4200',
    expose: {
      PROJECT: 'checkout-e2e',
      FAULTS: faults,
      FAULTS_ENABLED: process.env['FAULTS_ENABLED'] !== 'false',
      WORKLOAD_SCALE: Number(process.env['WORKLOAD_SCALE'] ?? 1),
      FORCE_SLOW: process.env['FORCE_SLOW'] === 'true',
    },
  }),
});
