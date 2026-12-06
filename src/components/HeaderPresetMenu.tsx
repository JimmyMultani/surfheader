import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Check } from 'lucide-react';
import type { HeaderPreset } from '@/lib/rules/presets';

export interface HeaderPresetMenuProps {
  presets: HeaderPreset[];
  /** Whether a preset's rows are already in the list, so it can't be added again. */
  isApplied: (preset: HeaderPreset) => boolean;
  onApply: (preset: HeaderPreset) => void;
}

/** A menu of presets that add common header rows. */
export default function HeaderPresetMenu({ presets, isApplied, onApply }: HeaderPresetMenuProps) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="rounded-md px-2 py-1 text-xs font-medium text-sky-700 hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-sky-500 data-[state=open]:bg-sky-100 dark:text-sky-400 dark:hover:bg-sky-500/10 dark:data-[state=open]:bg-sky-500/10">
        Presets
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={4}
          className="z-50 w-72 rounded-lg border border-slate-200 bg-white p-1 text-sm text-slate-900 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          {presets.map((preset) => {
            const applied = isApplied(preset);
            return (
              <DropdownMenu.Item
                key={preset.id}
                disabled={applied}
                onSelect={() => onApply(preset)}
                className="cursor-default rounded-md px-2 py-1.5 outline-none select-none data-[disabled]:opacity-60 data-[highlighted]:bg-slate-100 dark:data-[highlighted]:bg-slate-800"
              >
                <span className="flex items-center gap-1.5 text-xs font-medium">
                  {preset.label}
                  {applied && (
                    <span className="flex items-center gap-0.5 text-[11px] font-normal text-emerald-700 dark:text-emerald-400">
                      <Check aria-hidden size={12} /> Added
                    </span>
                  )}
                </span>
                <span className="block text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                  {preset.description}
                </span>
              </DropdownMenu.Item>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
