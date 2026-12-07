import { Copy, X } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ProfilePatch } from '@/lib/profiles/operations';
import type { Profile } from '@/lib/profiles/types';
import ColorPicker from './ColorPicker';
import DeleteProfileConfirm from './DeleteProfileConfirm';
import IconButton from './IconButton';
import Switch from './Switch';

export interface ProfileSettingsProps {
  profile: Profile;
  canDelete: boolean;
  onChange: (patch: ProfilePatch) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

const inputClass =
  'rounded-md border border-slate-300 bg-white px-2 py-1 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30 dark:border-slate-700 dark:bg-slate-900';

export default function ProfileSettings({
  profile,
  canDelete,
  onChange,
  onDuplicate,
  onDelete,
}: ProfileSettingsProps) {
  // Keyed by profile, so switching profiles drops a pending confirmation.
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const confirming = confirmingId === profile.id;

  const cancel = () => {
    setConfirmingId(null);
    // Return focus to the button that opened the confirmation once it's back.
    requestAnimationFrame(() => deleteRef.current?.focus());
  };

  return (
    <section
      aria-label="Profile settings"
      className="space-y-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800"
    >
      <div className="flex items-end gap-2">
        <label className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Name</span>
          <input
            value={profile.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="Untitled"
            className={`${inputClass} font-semibold`}
          />
        </label>
        <label className="flex w-16 flex-col gap-1">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Badge</span>
          <input
            value={profile.shortTitle}
            onChange={(e) => onChange({ shortTitle: e.target.value })}
            maxLength={3}
            className={`${inputClass} text-center`}
          />
        </label>
      </div>
      {confirming ? (
        <DeleteProfileConfirm
          name={profile.name}
          onCancel={cancel}
          onConfirm={() => {
            setConfirmingId(null);
            onDelete();
          }}
        />
      ) : (
        <div className="flex items-center justify-between gap-3">
          <ColorPicker value={profile.color} onChange={(color) => onChange({ color })} />
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-medium whitespace-nowrap text-slate-600 dark:text-slate-300">
              <Switch
                checked={profile.alwaysOn}
                onChange={(alwaysOn) => onChange({ alwaysOn })}
                label="Always on"
              />
              Always on
            </label>
            <div className="flex items-center gap-0.5">
              <IconButton label="Duplicate profile" onClick={onDuplicate}>
                <Copy aria-hidden size={15} />
              </IconButton>
              <IconButton
                ref={deleteRef}
                label={canDelete ? 'Delete profile' : "Can't delete the last profile"}
                disabled={!canDelete}
                onClick={() => setConfirmingId(profile.id)}
                className="hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
              >
                <X aria-hidden size={16} />
              </IconButton>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
