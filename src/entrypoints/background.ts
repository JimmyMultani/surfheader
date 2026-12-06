import { browser } from 'wxt/browser';
import { getBadge, getErrorBadge, type Badge } from '@/lib/background/badge';
import { createLatestRunner } from '@/lib/background/latestRunner';
import { replaceSessionRules, type SessionRulesApi } from '@/lib/background/sessionRules';
import { browserPermissions } from '@/lib/permissions/browserPermissions';
import { hasHostAccess, watchPermissions } from '@/lib/permissions/hostAccess';
import { appState, updateAppState } from '@/lib/profiles/storage';
import { pruneTabIds } from '@/lib/profiles/tabFilter';
import type { AppState } from '@/lib/profiles/types';
import { compileRules, getNextExpiry } from '@/lib/rules/compile';

const PAUSE_MENU_ID = 'toggle-pause';
const TOGGLE_PAUSE_COMMAND = 'toggle-pause';
const EXPIRY_ALARM = 'profile-expiry';

// The browser typings model rule fields as enums; our compiler emits the
// equivalent string values, so this cast only bridges the type declarations.
const sessionRules = browser.declarativeNetRequest as unknown as SessionRulesApi;

async function applyBadge({ text, color, title }: Badge): Promise<void> {
  await Promise.all([
    browser.action.setBadgeText({ text }),
    browser.action.setBadgeBackgroundColor({ color }),
    browser.action.setTitle({ title }),
  ]);
}

async function syncPauseMenu(paused: boolean): Promise<void> {
  try {
    await browser.contextMenus.update(PAUSE_MENU_ID, { checked: paused });
  } catch (error) {
    // The menu is created in onInstalled; on first install a sync can race it.
    console.warn('SurfHeader: could not update pause menu', error);
  }
}

/** Wakes the background when the next profile time limit runs out, so its rules come off. */
async function scheduleExpiryAlarm(state: AppState): Promise<void> {
  const when = getNextExpiry(state);
  if (when === null) await browser.alarms.clear(EXPIRY_ALARM);
  else await browser.alarms.create(EXPIRY_ALARM, { when });
}

async function sync(state: AppState): Promise<void> {
  try {
    await scheduleExpiryAlarm(state);
    // Rules are applied either way, so they take effect the moment site access is granted.
    await replaceSessionRules(sessionRules, compileRules(state));
    await applyBadge(getBadge(state, await hasHostAccess(browserPermissions)));
  } catch (error) {
    console.error('SurfHeader: failed to apply header changes', error);
    await applyBadge(getErrorBadge(error));
  }
  await syncPauseMenu(state.paused);
}

/** Removes tab ids that fail `keep` from tab-limited profiles, writing only if something changed. */
async function pruneTabs(keep: (tabId: number) => boolean): Promise<void> {
  const state = await appState.getValue();
  const next = pruneTabIds(state, keep);
  if (next !== state) await appState.setValue(next);
}

/** Tab ids don't survive a restart (and closes can be missed), so keep only open tabs. */
async function pruneClosedTabs(): Promise<void> {
  const open = new Set((await browser.tabs.query({})).map((tab) => tab.id));
  await pruneTabs((id) => open.has(id));
}

function setPaused(paused: boolean): Promise<AppState> {
  return updateAppState((state) => ({ ...state, paused }));
}

export default defineBackground(() => {
  const scheduleSync = createLatestRunner(sync);

  // Listeners are registered synchronously so events that wake the
  // background (shortcuts, menu clicks) are never missed.
  appState.watch((state) => void scheduleSync(state));
  // Granting or revoking site access (in the popup or browser settings) changes the badge.
  watchPermissions(browserPermissions, () => void appState.getValue().then(scheduleSync));

  browser.runtime.onInstalled.addListener(async () => {
    const { paused } = await appState.getValue();
    browser.contextMenus.create({
      id: PAUSE_MENU_ID,
      title: 'Pause header changes',
      type: 'checkbox',
      checked: paused,
      contexts: ['action'],
    });
  });

  browser.contextMenus.onClicked.addListener((info) => {
    if (info.menuItemId === PAUSE_MENU_ID) void setPaused(info.checked ?? false);
  });

  browser.commands.onCommand.addListener(async (command) => {
    if (command !== TOGGLE_PAUSE_COMMAND) return;
    const { paused } = await appState.getValue();
    await setPaused(!paused);
  });

  browser.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === EXPIRY_ALARM) void appState.getValue().then(scheduleSync);
  });

  browser.tabs.onRemoved.addListener((closedId) => void pruneTabs((id) => id !== closedId));

  // Session rules don't survive a browser restart, so re-apply on startup.
  void pruneClosedTabs().finally(() => void appState.getValue().then(scheduleSync));
});
