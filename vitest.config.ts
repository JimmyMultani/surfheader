import { configDefaults, defineConfig } from 'vitest/config';
import { WxtVitest } from 'wxt/testing/vitest-plugin';

export default defineConfig({
  plugins: [WxtVitest()],
  test: {
    passWithNoTests: true,
    // Playwright runs e2e/ against a real browser (`pnpm test:chrome`).
    exclude: [...configDefaults.exclude, 'e2e/**'],
  },
});
