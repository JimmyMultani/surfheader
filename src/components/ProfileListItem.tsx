import type { Profile } from '@/lib/profiles/types';

export interface ProfileListItemProps {
  profile: Profile;
  selected: boolean;
  /** Why the profile applies nowhere right now, shown as a warning. */
  inactiveReason?: string | null;
  onSelect: () => void;
}

export default function ProfileListItem({
  profile,
  selected,
  inactiveReason,
  onSelect,
}: ProfileListItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={selected ? 'true' : undefined}
      // Room for the drag handle that the sortable list item shows on hover or focus.
      className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors group-focus-within:pr-6 group-hover:pr-6 focus-visible:outline-2 focus-visible:outline-sky-500 ${
        selected
          ? 'bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700'
          : 'hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
      }`}
    >
      <span
        aria-hidden
        className="flex size-6 shrink-0 items-center justify-center rounded-md text-[10px] font-bold text-white"
        // Profile colors are user data, so they can't be static Tailwind classes.
        style={{ backgroundColor: profile.color }}
      >
        {profile.shortTitle}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{profile.name || 'Untitled'}</span>
        {(profile.alwaysOn || inactiveReason) && (
          <span className="block truncate text-[10px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {profile.alwaysOn && 'Always on'}
            {profile.alwaysOn && inactiveReason && ' · '}
            {inactiveReason && (
              <span className="text-amber-700 dark:text-amber-400">{inactiveReason}</span>
            )}
          </span>
        )}
      </span>
    </button>
  );
}
