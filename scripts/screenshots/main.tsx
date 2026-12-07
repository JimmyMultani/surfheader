// Must load first: installs the fake extension APIs that storage reads at import time.
import './browser';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './screenshots.css';
import App from '@/components/App';
import type { PermissionsApi } from '@/lib/permissions/hostAccess';
import { appState } from '@/lib/profiles/storage';
import { settings } from '@/lib/settings/storage';
import type { TabsApi } from '@/lib/tabs/tabsApi';
import { createDemoState, DEMO_TABS } from './fixtures';

// Query options: `?theme=dark`, `?layout=page`, `?access=missing`.
const params = new URLSearchParams(location.search);
const hasAccess = params.get('access') !== 'missing';

const noopEvent = { addListener() {}, removeListener() {} };
const permissions: PermissionsApi = {
  contains: async () => hasAccess,
  request: async () => true,
  onAdded: noopEvent,
  onRemoved: noopEvent,
};
const tabs: TabsApi = { list: async () => DEMO_TABS, watch: () => () => {} };

await appState.setValue(createDemoState());
await settings.setValue({ theme: params.get('theme') === 'dark' ? 'dark' : 'light' });

const root = document.getElementById('root');
if (!root) throw new Error('Screenshot root element is missing');

createRoot(root).render(
  <StrictMode>
    <App
      layout={params.get('layout') === 'page' ? 'page' : 'popup'}
      permissions={permissions}
      tabs={tabs}
      onOpenFullPage={() => {}}
    />
  </StrictMode>,
);
