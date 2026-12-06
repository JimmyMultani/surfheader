import { describe, expect, it } from 'vitest';
import { formatRemaining, fromLocalInputValue, toLocalInputValue } from './timeLimit';

describe('formatRemaining', () => {
  it('rounds to the nearest minute and switches to hours', () => {
    expect(formatRemaining(30_000)).toBe('in under a minute');
    expect(formatRemaining(61_000)).toBe('in 1 min');
    expect(formatRemaining(90_000)).toBe('in 2 min');
    expect(formatRemaining(60 * 60_000)).toBe('in 1 h');
    expect(formatRemaining(130 * 60_000)).toBe('in 2 h 10 min');
  });
});

describe('datetime-local conversion', () => {
  it('round-trips a timestamp to the minute in local time', () => {
    const timestamp = new Date(2026, 11, 6, 9, 5).getTime();
    expect(toLocalInputValue(timestamp)).toBe('2026-12-06T09:05');
    expect(fromLocalInputValue('2026-12-06T09:05')).toBe(timestamp);
  });

  it('rejects empty or invalid values', () => {
    expect(fromLocalInputValue('')).toBeNull();
    expect(fromLocalInputValue('not a date')).toBeNull();
  });
});
