export interface DeleteProfileConfirmProps {
  name: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Inline confirmation that takes over the profile's settings row. Native
 * `confirm()` dialogs don't work in extension popups.
 */
export default function DeleteProfileConfirm({
  name,
  onConfirm,
  onCancel,
}: DeleteProfileConfirmProps) {
  return (
    <div
      role="group"
      aria-label="Confirm delete"
      onKeyDown={(e) => e.key === 'Escape' && onCancel()}
      className="flex min-h-7 items-center justify-between gap-3 text-xs"
    >
      <p className="min-w-0 truncate text-slate-700 dark:text-slate-200">
        Delete <span className="font-semibold">{name || 'Untitled'}</span>?
      </p>
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          // Start on the safe choice, so a stray Enter doesn't delete.
          autoFocus
          onClick={onCancel}
          className="rounded-md px-2 py-1 font-medium text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-md bg-red-600 px-2 py-1 font-medium text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
