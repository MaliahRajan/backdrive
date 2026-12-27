import { defineConfig } from '@playwright/test';

/** The real Worker and database, run locally. */
export default defineConfig({
  testDir: 'tests/server', workers: 1, reporter: [['list']], timeout: 60_000,
  use: { channel: 'chrome', baseURL: 'http://localhost:8799' },
  webServer: [
    { command: 'node tests/server/razorpay.mjs', port: 8798, reuseExistingServer: false },
    { command: 'sh tests/server/start.sh', env: { WRANGLER_SEND_METRICS: 'false' }, url: 'http://localhost:8799/api/config', reuseExistingServer: false, timeout: 90_000 },
  ],
});
