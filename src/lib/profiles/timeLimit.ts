const MINUTE = 60_000;

/** Quick durations offered for a profile's time limit. */
export const TIME_LIMIT_PRESETS: { label: string; ms: number }[] = [
  { label: '15 min', ms: 15 * MINUTE },
  { label: '1 hour', ms: 60 * MINUTE },
  { label: '4 hours', ms: 240 * MINUTE },
  { label: '8 hours', ms: 480 * MINUTE },
];

export const DEFAULT_TIME_LIMIT_MS = 60 * MINUTE;

/**
 * "in 5 min", "in 2 h 10 min", or "in under a minute". Rounds to the nearest
 * minute, since the UI clock only ticks every few seconds.
 */
export function formatRemaining(ms: number): string {
  const minutes = Math.round(ms / MINUTE);
  if (ms < MINUTE) return 'in under a minute';
  if (minutes < 60) return `in ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `in ${hours} h` : `in ${hours} h ${rest} min`;
}

/** A timestamp as the local `YYYY-MM-DDTHH:mm` a `datetime-local` input expects. */
export function toLocalInputValue(timestamp: number): string {
  const date = new Date(timestamp);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

/** Parses a `datetime-local` value as local time; `null` if it's empty or invalid. */
export function fromLocalInputValue(value: string): number | null {
  if (!value) return null;
  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? null : timestamp;
}
