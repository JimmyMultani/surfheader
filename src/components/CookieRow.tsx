import { X } from 'lucide-react';
import type { RowPatch } from '@/lib/profiles/rows';
import type { CookieRule } from '@/lib/profiles/types';
import { getCookieProblem } from '@/lib/rules/cookies';
import IconButton from './IconButton';
import Switch from './Switch';

export interface CookieRowProps {
  cookie: CookieRule;
  autoFocus?: boolean;
  onChange: (patch: RowPatch<CookieRule>) => void;
  onRemove: () => void;
}

const inputClass =
  'min-w-0 rounded-md border bg-transparent px-2 py-1 font-mono text-xs focus-visible:outline-2 focus-visible:outline-sky-500 aria-invalid:border-amber-500 border-slate-300 dark:border-slate-700 dark:aria-invalid:border-amber-500';

export default function CookieRow({ cookie, autoFocus, onChange, onRemove }: CookieRowProps) {
  const problem = getCookieProblem(cookie);
  const problemId = problem ? `${cookie.id}-problem` : undefined;

  return (
    <li className="space-y-1">
      <div className={`flex items-center gap-1.5 ${cookie.enabled ? '' : 'opacity-50'}`}>
        <Switch
          label={`Enable cookie ${cookie.name || '(empty)'}`}
          checked={cookie.enabled}
          onChange={(enabled) => onChange({ enabled })}
        />
        <input
          aria-label="Cookie name"
          aria-invalid={problem?.field === 'name'}
          aria-describedby={problem?.field === 'name' ? problemId : undefined}
          autoFocus={autoFocus}
          spellCheck={false}
          value={cookie.name}
          placeholder="session_id"
          onChange={(e) => onChange({ name: e.target.value })}
          className={`${inputClass} w-2/5`}
        />
        <span aria-hidden className="font-mono text-xs text-slate-400">
          =
        </span>
        <input
          aria-label="Cookie value"
          aria-invalid={problem?.field === 'value'}
          aria-describedby={problem?.field === 'value' ? problemId : undefined}
          spellCheck={false}
          value={cookie.value}
          placeholder="abc123"
          onChange={(e) => onChange({ value: e.target.value })}
          className={`${inputClass} flex-1`}
        />
        <IconButton label="Remove cookie" onClick={onRemove}>
          <X aria-hidden size={14} />
        </IconButton>
      </div>
      {problem && (
        <p id={problemId} className="pl-[42px] text-[11px] text-amber-700 dark:text-amber-400">
          {problem.message}
        </p>
      )}
    </li>
  );
}
