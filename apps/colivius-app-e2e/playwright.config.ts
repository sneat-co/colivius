import { defineConfig, devices } from '@playwright/test';
import { nxE2EPreset } from '@nx/playwright/preset';
import { workspaceRoot } from '@nx/devkit';

// For CI, you may want to set BASE_URL to the deployed application.
// E2E_PORT lets a local worktree run on a non-default port (4200 is shared
// across every worktree on a dev machine and easily collides when several
// agents serve concurrently); CI leaves it unset and gets the usual 4200.
const e2ePort = process.env['E2E_PORT'] || '4200';
const baseURL = process.env['BASE_URL'] || `http://localhost:${e2ePort}`;
// Opt-in provider regression uses the real local HTTPS API and emulators.
// E2E_PROVIDER_ONLY=1 COLIVIUS_TEST_API=https://localhost:4311
// NODE_EXTRA_CA_CERTS=<local trusted CA> pnpm exec playwright test -c apps/colivius-app-e2e/playwright.config.ts
const providerOnly = process.env['E2E_PROVIDER_ONLY'] === '1';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// require('dotenv').config();

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  ...nxE2EPreset(__filename, { testDir: './src' }),
  testMatch: providerOnly ? '**/household-provider.spec.ts' : undefined,
  testIgnore: providerOnly ? undefined : '**/household-provider.spec.ts',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    baseURL,
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: providerOnly ? 'off' : 'on-first-retry',
  },
  /* Run your local dev server before starting the tests */
  webServer: providerOnly
    ? undefined
    : {
        command: `pnpm exec nx run colivius-app:serve --port=${e2ePort}`,
        url: baseURL,
        reuseExistingServer: true,
        cwd: workspaceRoot,
        // Cold CI builds the app on first request; allow generous startup time.
        timeout: 180_000,
      },
  projects: providerOnly
    ? [{ name: 'provider' }]
    : [
        {
          name: 'chromium',
          use: { ...devices['Desktop Chrome'] },
        },

        {
          name: 'firefox',
          use: { ...devices['Desktop Firefox'] },
        },

        {
          name: 'webkit',
          use: { ...devices['Desktop Safari'] },
        },

        // Uncomment for mobile browsers support
        /* {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    }, */

        // Uncomment for branded browsers
        /* {
      name: 'Microsoft Edge',
      use: { ...devices['Desktop Edge'], channel: 'msedge' },
    },
    {
      name: 'Google Chrome',
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    } */
      ],
});
