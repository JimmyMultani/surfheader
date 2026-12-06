import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { X } from 'lucide-react';
import type { OpenTabsState } from '@/hooks/useOpenTabs';
import Chip from './Chip';
import IconButton from './IconButton';
import Switch from './Switch';

export interface TabFilterProps {
  /** Tabs the profile is limited to, or `null` for every tab. */
  value: number[] | null;
  openTabs: OpenTabsState;
  onChange: (value: number[] | null) => void;
}

const linkButtonClass =
  'rounded-md px-2 py-1 text-xs font-medium text-sky-700 hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-sky-500 data-[state=open]:bg-sky-100 dark:text-sky-400 dark:hover:bg-sky-500/10 dark:data-[state=open]:bg-sky-500/10';

/** Limits a profile to chosen open tabs. */
export default function TabFilter({ value, openTabs, onChange }: TabFilterProps) {
  const limited = value !== null;
  const tabs = openTabs.status === 'ready' ? openTabs.tabs : [];
  const activeTabId = openTabs.status === 'ready' ? openTabs.activeTabId : null;
  const titleOf = (id: number) => tabs.find((t) => t.id === id)?.title ?? `Tab ${id}`;

  const add = (id: number) => onChange([...(value ?? []), id]);
  const remove = (id: number) => onChange((value ?? []).filter((t) => t !== id));
  const others = tabs.filter((t) => !value?.includes(t.id) && t.id !== activeTabId);
  const canAddActive = activeTabId !== null && !value?.includes(activeTabId);

  return (
    <section aria-label="Tabs" className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">Tabs</h3>
        <Switch
          label="Only apply to chosen tabs"
          checked={limited}
          onChange={(on) => onChange(on ? (activeTabId !== null ? [activeTabId] : []) : null)}
        />
      </div>
      {!limited ? (
        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Applies in every tab. Turn this on to limit it to tabs you choose.
        </p>
      ) : value.length === 0 ? (
        <p className="text-xs leading-relaxed text-amber-700 dark:text-amber-400">
          No tabs chosen, so this profile doesn&apos;t apply anywhere. Closed tabs are removed
          automatically.
        </p>
      ) : (
        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Only applies in these tabs. Closed tabs are removed automatically.
        </p>
      )}

      {limited && (
        <>
          {value.length > 0 && (
            <ul className="space-y-1">
              {value.map((id) => (
                <li
                  key={id}
                  className="flex items-center gap-2 rounded-md border border-slate-200 py-0.5 pr-0.5 pl-2 dark:border-slate-800"
                >
                  <span className="min-w-0 flex-1 truncate text-xs">{titleOf(id)}</span>
                  {id === activeTabId && <Chip>This tab</Chip>}
                  <IconButton label="Remove tab" onClick={() => remove(id)}>
                    <X aria-hidden size={14} />
                  </IconButton>
                </li>
              ))}
            </ul>
          )}
          {openTabs.status === 'error' && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              Couldn&apos;t list tabs: {openTabs.error}
            </p>
          )}
          <div className="flex flex-wrap gap-1">
            {canAddActive && (
              <button type="button" onClick={() => add(activeTabId)} className={linkButtonClass}>
                + Add this tab
              </button>
            )}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger
                disabled={others.length === 0}
                className={`${linkButtonClass} disabled:cursor-default disabled:text-slate-400 disabled:hover:bg-transparent dark:disabled:text-slate-500`}
              >
                {openTabs.status === 'loading' ? 'Loading tabs…' : '+ Add another tab'}
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="start"
                  sideOffset={4}
                  className="z-50 max-h-64 max-w-80 min-w-48 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 text-sm text-slate-900 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {others.map((tab) => (
                    <DropdownMenu.Item
                      key={tab.id}
                      onSelect={() => add(tab.id)}
                      className="cursor-default truncate rounded-md px-2 py-1.5 text-xs outline-none select-none data-[highlighted]:bg-slate-100 dark:data-[highlighted]:bg-slate-800"
                    >
                      {tab.title}
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </>
      )}
    </section>
  );
}
