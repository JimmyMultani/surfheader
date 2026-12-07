import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { ReactNode } from 'react';
import { useNow } from '@/hooks/useNow';
import { getInactiveReason } from '@/lib/profiles/status';
import type { Profile } from '@/lib/profiles/types';
import ProfileListItem from './ProfileListItem';
import SortableProfileItem from './SortableProfileItem';

export interface ProfileSidebarProps {
  profiles: Profile[];
  selectedProfileId: string;
  onSelect: (id: string) => void;
  onAdd: () => void;
  /** Moves the dragged profile `activeId` to the position of `overId`. */
  onReorder: (activeId: string, overId: string) => void;
  /** Extra actions rendered side by side below "New profile" (typically icon buttons). */
  footer?: ReactNode;
}

export default function ProfileSidebar({
  profiles,
  selectedProfileId,
  onSelect,
  onAdd,
  onReorder,
  footer,
}: ProfileSidebarProps) {
  const sensors = useSensors(
    // A small movement threshold keeps clicks on the handle from starting a drag.
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const drop = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) onReorder(String(active.id), String(over.id));
  };

  // Tick only while a time limit could run out, so "Expired" appears on time.
  const now = useNow(
    15_000,
    profiles.some((p) => p.activeUntil !== null),
  );

  return (
    <nav
      aria-label="Profiles"
      className="flex w-44 shrink-0 flex-col border-r border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
    >
      <h2 className="px-3 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        Profiles
      </h2>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={drop}>
        <SortableContext items={profiles.map((p) => p.id)} strategy={verticalListSortingStrategy}>
          <ul className="flex-1 space-y-0.5 overflow-y-auto px-2">
            {profiles.map((profile) => (
              <SortableProfileItem
                key={profile.id}
                id={profile.id}
                name={profile.name || 'Untitled'}
              >
                <ProfileListItem
                  profile={profile}
                  selected={profile.id === selectedProfileId}
                  inactiveReason={getInactiveReason(profile, now)}
                  onSelect={() => onSelect(profile.id)}
                />
              </SortableProfileItem>
            ))}
          </ul>
        </SortableContext>
      </DndContext>
      <div className="space-y-1 border-t border-slate-200 p-2 dark:border-slate-800">
        <button
          type="button"
          onClick={onAdd}
          className="w-full rounded-lg px-2 py-1.5 text-left font-medium text-sky-700 hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-sky-400 dark:hover:bg-sky-500/10"
        >
          + New profile
        </button>
        {footer && <div className="flex items-center gap-1 px-1">{footer}</div>}
      </div>
    </nav>
  );
}
