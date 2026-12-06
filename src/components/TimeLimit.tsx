import { useNow } from '@/hooks/useNow';
import {
  DEFAULT_TIME_LIMIT_MS,
  TIME_LIMIT_PRESETS,
  formatRemaining,
  fromLocalInputValue,
  toLocalInputValue,
} from '@/lib/profiles/timeLimit';
import Switch from './Switch';

export interface TimeLimitProps {
  /** When the profile turns off (epoch ms), or `null` for no limit. */
  value: number | null;
  onChange: (value: number | null) => void;
}

const presetClass =
  'rounded-full border border-slate-300 px-2.5 py-0.5 text-xs font-medium text-slate-600 hover:border-slate-400 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-sky-500 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:text-slate-100';

const formatTime = (timestamp: number) =>
  new Date(timestamp).toLocaleString(undefined, {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });

/** An auto-off timer for a profile. */
export default function TimeLimit({ value, onChange }: TimeLimitProps) {
  const now = useNow(15_000, value !== null);
  const expired = value !== null && value <= now;

  return (
    <section aria-label="Time limit" className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">Time limit</h3>
        <Switch
          label="Turn off after a set time"
          checked={value !== null}
          onChange={(on) => onChange(on ? Date.now() + DEFAULT_TIME_LIMIT_MS : null)}
        />
      </div>
      {value === null ? (
        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Stays on until you turn it off. Set a limit to have it switch itself off.
        </p>
      ) : expired ? (
        <p className="text-xs leading-relaxed text-amber-700 dark:text-amber-400">
          Turned off at {formatTime(value)}, so this profile doesn&apos;t apply anywhere. Pick a new
          time to turn it back on.
        </p>
      ) : (
        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          On until {formatTime(value)} ({formatRemaining(value - now)}).
        </p>
      )}

      {value !== null && (
        <div className="flex flex-wrap items-center gap-1.5">
          {TIME_LIMIT_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onChange(Date.now() + preset.ms)}
              className={presetClass}
            >
              {preset.label}
            </button>
          ))}
          <input
            type="datetime-local"
            aria-label="Turn off at"
            value={toLocalInputValue(value)}
            onChange={(e) => {
              const next = fromLocalInputValue(e.target.value);
              if (next !== null) onChange(next);
            }}
            className="rounded-md border border-slate-300 bg-transparent px-1.5 py-0.5 text-xs dark:border-slate-700"
          />
        </div>
      )}
    </section>
  );
}
