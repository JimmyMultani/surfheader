import { RESOURCE_TYPES, type ResourceType } from '@/lib/profiles/resourceTypes';

export interface ResourceTypeFilterProps {
  /** The chosen types; empty means every type. */
  value: ResourceType[];
  onChange: (value: ResourceType[]) => void;
}

/** Toggle chips that limit a profile to certain request types. */
export default function ResourceTypeFilter({ value, onChange }: ResourceTypeFilterProps) {
  const toggle = (type: ResourceType) =>
    onChange(value.includes(type) ? value.filter((t) => t !== type) : [...value, type]);

  return (
    <section aria-label="Request types" className="space-y-1.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">Request types</h3>
        {value.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="rounded-md px-2 py-0.5 text-xs font-medium text-sky-700 hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-sky-400 dark:hover:bg-sky-500/10"
          >
            Clear
          </button>
        )}
      </div>
      <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        {value.length === 0
          ? 'Applies to every type of request. Pick types to limit it.'
          : 'Only applies to the selected types of request.'}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {RESOURCE_TYPES.map(({ value: type, label }) => {
          const pressed = value.includes(type);
          return (
            <button
              key={type}
              type="button"
              aria-pressed={pressed}
              onClick={() => toggle(type)}
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sky-500 ${
                pressed
                  ? 'border-sky-500 bg-sky-500 text-white dark:border-sky-400 dark:bg-sky-500/80'
                  : 'border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:text-slate-100'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
