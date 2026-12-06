import { browser } from 'wxt/browser';
import { tabLabel, type TabsApi } from './tabsApi';

/** `TabsApi` backed by `browser.tabs`. Titles need site access, which SurfHeader already asks for. */
export const browserTabs: TabsApi = {
  async list() {
    const [all, own] = await Promise.all([
      browser.tabs.query({}),
      // The tab hosting this page in the full-page view; undefined in the popup.
      browser.tabs.getCurrent(),
    ]);
    const [active] = await browser.tabs.query({ active: true, currentWindow: true });

    const tabs = all
      .filter((tab) => tab.id !== undefined && tab.id !== own?.id)
      .map((tab) => ({ id: tab.id!, title: tabLabel({ ...tab, id: tab.id! }) }));
    const activeTabId = active?.id !== undefined && active.id !== own?.id ? active.id : null;
    return { tabs, activeTabId };
  },

  watch(onChange) {
    const onUpdated = (_id: number, change: { title?: string; url?: string }) => {
      if (change.title !== undefined || change.url !== undefined) onChange();
    };
    browser.tabs.onCreated.addListener(onChange);
    browser.tabs.onRemoved.addListener(onChange);
    browser.tabs.onActivated.addListener(onChange);
    browser.tabs.onUpdated.addListener(onUpdated);
    return () => {
      browser.tabs.onCreated.removeListener(onChange);
      browser.tabs.onRemoved.removeListener(onChange);
      browser.tabs.onActivated.removeListener(onChange);
      browser.tabs.onUpdated.removeListener(onUpdated);
    };
  },
};
