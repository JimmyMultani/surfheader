import { useEffect, useState } from 'react';
import type { OpenTabs, TabsApi } from '@/lib/tabs/tabsApi';

export type OpenTabsState =
  { status: 'loading' } | ({ status: 'ready' } & OpenTabs) | { status: 'error'; error: string };

/** The browser's open tabs, kept current as tabs open, close, and change. */
export function useOpenTabs(api: TabsApi): OpenTabsState {
  const [state, setState] = useState<OpenTabsState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    const load = () =>
      api.list().then(
        (tabs) => {
          if (active) setState({ status: 'ready', ...tabs });
        },
        (e: unknown) => {
          if (active)
            setState({ status: 'error', error: e instanceof Error ? e.message : String(e) });
        },
      );

    void load();
    const unwatch = api.watch(() => void load());
    return () => {
      active = false;
      unwatch();
    };
  }, [api]);

  return state;
}
