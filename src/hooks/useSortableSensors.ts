import { useSensor, useSensors } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { PopupKeyboardSensor, PopupPointerSensor } from '@/lib/dnd/sensors';

/** Pointer and keyboard sensors for a sortable list, safe to use in the extension popup. */
export function useSortableSensors() {
  return useSensors(
    // A small movement threshold keeps clicks on the handle from starting a drag.
    useSensor(PopupPointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(PopupKeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
}
