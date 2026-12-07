import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { ReactNode } from 'react';
import DragHandle from './DragHandle';

export interface SortableProfileItemProps {
  id: string;
  /** Names the profile for the drag handle, e.g. "Reorder Staging". */
  name: string;
  children: ReactNode;
}

/** A sidebar list item that can be dragged to reorder, with a handle shown on hover or focus. */
export default function SortableProfileItem({ id, name, children }: SortableProfileItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  return (
    <li
      ref={setNodeRef}
      // Drag offsets are computed per frame, so they can't be static classes.
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`group relative ${
        isDragging ? 'z-10 rounded-lg shadow-lg ring-2 ring-sky-500/40' : ''
      }`}
    >
      {children}
      <DragHandle
        ref={setActivatorNodeRef}
        label={`Reorder ${name}`}
        className="absolute top-1/2 right-1 -translate-y-1/2 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 focus-visible:opacity-100"
        {...attributes}
        {...listeners}
      />
    </li>
  );
}
