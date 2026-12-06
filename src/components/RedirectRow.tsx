import { ArrowRight, X } from 'lucide-react';
import type { RowPatch } from '@/lib/profiles/rows';
import type { RedirectRule } from '@/lib/profiles/types';
import { getRedirectProblem } from '@/lib/rules/redirects';
import IconButton from './IconButton';
import Switch from './Switch';
import WithTooltip from './WithTooltip';

export interface RedirectRowProps {
  redirect: RedirectRule;
  autoFocus?: boolean;
  onChange: (patch: RowPatch<RedirectRule>) => void;
  onRemove: () => void;
}

const inputClass =
  'min-w-0 flex-1 rounded-md border bg-transparent px-2 py-1 font-mono text-xs focus-visible:outline-2 focus-visible:outline-sky-500 aria-invalid:border-amber-500 border-slate-300 dark:border-slate-700 dark:aria-invalid:border-amber-500';

export default function RedirectRow({ redirect, autoFocus, onChange, onRemove }: RedirectRowProps) {
  const problem = getRedirectProblem(redirect);
  const describedBy = problem ? `${redirect.id}-problem` : undefined;

  return (
    <li className="space-y-1">
      <div className={`flex items-center gap-1.5 ${redirect.enabled ? '' : 'opacity-50'}`}>
        <Switch
          label={`Enable redirect ${redirect.from || '(empty)'}`}
          checked={redirect.enabled}
          onChange={(enabled) => onChange({ enabled })}
        />
        <input
          aria-label="Redirect from"
          aria-invalid={problem?.field === 'from'}
          aria-describedby={problem?.field === 'from' ? describedBy : undefined}
          autoFocus={autoFocus}
          spellCheck={false}
          value={redirect.from}
          placeholder={
            redirect.regex ? '^https://api\\.example\\.com/(.*)' : 'https://api.example.com'
          }
          onChange={(e) => onChange({ from: e.target.value })}
          className={inputClass}
        />
        <ArrowRight aria-hidden size={14} className="shrink-0 text-slate-400" />
        <input
          aria-label="Redirect to"
          aria-invalid={problem?.field === 'to'}
          aria-describedby={problem?.field === 'to' ? describedBy : undefined}
          spellCheck={false}
          value={redirect.to}
          placeholder={redirect.regex ? 'http://localhost:3000/$1' : 'http://localhost:3000'}
          onChange={(e) => onChange({ to: e.target.value })}
          className={inputClass}
        />
        <WithTooltip label={redirect.regex ? 'Using a regex' : 'Use a regex instead of a prefix'}>
          <button
            type="button"
            aria-label="Regex"
            aria-pressed={redirect.regex}
            onClick={() => onChange({ regex: !redirect.regex })}
            className="shrink-0 rounded-md px-1.5 py-1 font-mono text-[11px] text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-sky-500 aria-pressed:bg-sky-100 aria-pressed:text-sky-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:aria-pressed:bg-sky-500/15 dark:aria-pressed:text-sky-300"
          >
            .*
          </button>
        </WithTooltip>
        <IconButton label="Remove redirect" onClick={onRemove}>
          <X aria-hidden size={14} />
        </IconButton>
      </div>
      {problem && (
        <p id={describedBy} className="pl-[42px] text-[11px] text-amber-700 dark:text-amber-400">
          {problem.message}
        </p>
      )}
    </li>
  );
}
