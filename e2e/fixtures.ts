import type { browser } from 'wxt/browser';
import { test as base, chromium, expect, type BrowserContext, type Worker } from '@playwright/test';
import path from 'node:path';
import { createProfile } from '../src/lib/profiles/factories';
import type { AppState, Profile } from '../src/lib/profiles/types';
import { compileRules } from '../src/lib/rules/compile';
import { startServer, type TestServer } from './server';

// The extension service worker's API. Only used inside `background.evaluate()`
// callbacks, which run in the worker; declared here, not globally, so src/ can't use it.
declare const chrome: typeof browser;

const EXTENSION_PATH = path.resolve(import.meta.dirname, '../.output/chrome-mv3');

/** Must match the `version` of `appState` in src/lib/profiles/storage.ts, or migrations rerun. */
const APP_STATE_VERSION = 6;

interface Fixtures {
  context: BrowserContext;
  background: Worker;
  server: TestServer;
  /** Saves profiles (the first is selected) and waits for the background to apply them. */
  applyProfiles: (profiles: Partial<Profile>[], options?: { paused?: boolean }) => Promise<void>;
}

export const test = base.extend<Fixtures>({
  // A fresh browser profile per test, with only the built extension loaded.
  // eslint-disable-next-line no-empty-pattern
  context: async ({}, use) => {
    const context = await chromium.launchPersistentContext('', {
      channel: 'chromium',
      args: [`--disable-extensions-except=${EXTENSION_PATH}`, `--load-extension=${EXTENSION_PATH}`],
    });
    await use(context);
    await context.close();
  },

  background: async ({ context }, use) => {
    const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker'));
    await use(worker);
  },

  // eslint-disable-next-line no-empty-pattern
  server: async ({}, use) => {
    const server = await startServer();
    await use(server);
    await server.close();
  },

  applyProfiles: async ({ background }, use) => {
    await use(async (overrides, { paused = false } = {}) => {
      const profiles = overrides.map((o, i) => createProfile(i, { requestHeaders: [], ...o }));
      const state: AppState = { profiles, selectedProfileId: profiles[0]!.id, paused };
      const expected = compileRules(state);

      await background.evaluate(
        async ({ state, version }) => {
          // Clear first so the wait below can't pass on the previous state's rules.
          const old = await chrome.declarativeNetRequest.getSessionRules();
          await chrome.declarativeNetRequest.updateSessionRules({
            removeRuleIds: old.map((r) => r.id),
          });
          await chrome.storage.local.set({ appState: state, appState$: { v: version } });
        },
        { state, version: APP_STATE_VERSION },
      );

      // If Chrome rejects the rules, the badge title carries the error.
      await expect
        .poll(
          async () => {
            const rules = await background.evaluate(() =>
              chrome.declarativeNetRequest.getSessionRules(),
            );
            if (rules.length === expected.length) return 'applied';
            return background.evaluate(() => chrome.action.getTitle({}));
          },
          { message: 'session rules were not applied' },
        )
        .toBe('applied');
    });
  },
});

export { expect };
