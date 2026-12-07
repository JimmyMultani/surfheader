import { fakeBrowser } from 'wxt/testing/fake-browser';

// WXT's storage reads the global extension API, so install the fake before anything else loads.
const target = globalThis as unknown as Record<string, unknown>;
target.browser = fakeBrowser;
target.chrome = fakeBrowser;

export const browser = fakeBrowser;
