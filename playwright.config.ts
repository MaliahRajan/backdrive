import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 4,
  reporter: [['list']],
  timeout: 40_000,
  use: { ...(process.env.CHROMIUM ? { launchOptions: { executablePath: process.env.CHROMIUM } } : { channel: 'chrome' as const }), baseURL: 'http://localhost:4329', contextOptions: { reducedMotion: 'reduce' },
    // Lessons that ask for sign-in are tested signed in; tests/e2e/signin.spec.ts clears this.
    storageState: { cookies: [], origins: [{ origin: 'http://localhost:4329', localStorage: [{ name: 'barebots.test-user', value: 'Test Reader' }] }] } },
  webServer: { command: 'npx astro preview --port 4329', env: { ASTRO_PREVIEW_BACKGROUND: '0' }, url: 'http://localhost:4329', reuseExistingServer: false },
});
