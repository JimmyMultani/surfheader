import { defineConfig } from '@playwright/test';

/**
 * Chrome smoke tests: load the built `chrome-mv3` extension into Playwright's
 * Chromium and check its rules take effect against a local test server.
 * Run `pnpm build` first, or use `pnpm test:chrome`, which does both.
 */
export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
});
