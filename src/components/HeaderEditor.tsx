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
import { useCallback, useState, type CSSProperties, type ReactNode } from 'react';
import { createHeaderRule } from '@/lib/profiles/factories';
import {
  addRow,
  duplicateRow,
  insertRow,
  moveRow,
  removeRow,
  reorderRow,
  updateRow,
} from '@/lib/profiles/rows';
import type { HeaderRule } from '@/lib/profiles/types';
import type { HeaderDirection } from '@/lib/rules/headers';
import { HEADER_SUGGESTIONS } from '@/lib/rules/suggestions';
import HeaderRow from './HeaderRow';
import UndoToast from './UndoToast';

export interface HeaderEditorProps {
  rules: HeaderRule[];
  direction: HeaderDirection;
  onEdit: (edit: (rules: HeaderRule[]) => HeaderRule[]) => void;
  /** Extra controls shown next to the add button. */
  actions?: ReactNode;
}

interface DeletedRow {
  rule: HeaderRule;
  index: number;
}

/** Name column width for an empty or short list, in characters. */
const NAME_MIN_CHARS = 18;

/**
 * One name column width for the whole list, fitting its longest name, so long names like
 * Access-Control-Allow-Origin stay readable and the value column still lines up. Names are
 * monospace, so `ch` tracks the text; one spare character absorbs rounding, plus padding and
 * border. In a narrow popup the column shrinks before values drop below their minimum width.
 */
function nameColumnStyle(rules: HeaderRule[]): CSSProperties {
  const chars = Math.max(NAME_MIN_CHARS, ...rules.map((r) => r.name.length + 1));
  // A custom property, since the width depends on the data and can't be a static class.
  return { '--header-name-width': `calc(${chars}ch + 1rem + 2px)` } as CSSProperties;
}

/** Editable list of one profile's request or response headers. */
export default function HeaderEditor({ rules, direction, onEdit, actions }: HeaderEditorProps) {
  const [focusRuleId, setFocusRuleId] = useState<string | null>(null);
  const [deleted, setDeleted] = useState<DeletedRow | null>(null);
  const dismissUndo = useCallback(() => setDeleted(null), []);
  const suggestionsId = `${direction}-header-suggestions`;
  const sensors = useSensors(
    // A small movement threshold keeps clicks on the handle from starting a drag.
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const drop = ({ active, over }: DragEndEvent) => {
    if (over) onEdit((list) => reorderRow(list, String(active.id), String(over.id)));
  };

  const add = () => {
    const rule = createHeaderRule();
    onEdit((list) => addRow(list, rule));
    setFocusRuleId(rule.id);
  };

  const remove = (rule: HeaderRule, index: number) => {
    onEdit((list) => removeRow(list, rule.id));
    setDeleted({ rule, index });
  };

  const undo = () => {
    if (!deleted) return;
    onEdit((list) => insertRow(list, deleted.rule, deleted.index));
    setDeleted(null);
  };

  return (
    <>
      <datalist id={suggestionsId}>
        {HEADER_SUGGESTIONS[direction].map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      {rules.length === 0 ? (
        <p className="py-8 text-center text-slate-500 dark:text-slate-400">
          No {direction} headers in this profile yet.
        </p>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={drop}>
          <SortableContext items={rules.map((r) => r.id)} strategy={verticalListSortingStrategy}>
            <ul className="space-y-1.5" style={nameColumnStyle(rules)}>
              {rules.map((rule, index) => (
                <HeaderRow
                  key={rule.id}
                  rule={rule}
                  direction={direction}
                  suggestionsId={suggestionsId}
                  canMoveUp={index > 0}
                  canMoveDown={index < rules.length - 1}
                  autoFocus={rule.id === focusRuleId}
                  onChange={(patch) => onEdit((list) => updateRow(list, rule.id, patch))}
                  onDuplicate={() => onEdit((list) => duplicateRow(list, rule.id))}
                  onMove={(offset) => onEdit((list) => moveRow(list, rule.id, offset))}
                  onRemove={() => remove(rule, index)}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}

      <div className="mt-2 flex flex-wrap gap-1">
        <button
          type="button"
          onClick={add}
          className="rounded-md px-2 py-1 text-xs font-medium text-sky-700 hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-sky-400 dark:hover:bg-sky-500/10"
        >
          + Add {direction} header
        </button>
        {actions}
      </div>

      {deleted && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
          <UndoToast
            key={deleted.rule.id}
            message={`Deleted ${deleted.rule.name.trim() || 'header'}`}
            onUndo={undo}
            onDismiss={dismissUndo}
          />
        </div>
      )}
    </>
  );
}
