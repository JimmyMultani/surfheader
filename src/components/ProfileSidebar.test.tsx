// @vitest-environment happy-dom
import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createProfile } from '@/lib/profiles/factories';
import type { Profile } from '@/lib/profiles/types';
import ProfileSidebar from './ProfileSidebar';

function renderSidebar(profiles: Profile[]) {
  render(
    <ProfileSidebar
      profiles={profiles}
      selectedProfileId={profiles[0]!.id}
      onSelect={() => {}}
      onAdd={() => {}}
      onReorder={() => {}}
    />,
  );
  const list = within(screen.getByRole('navigation', { name: 'Profiles' })).getByRole('list');
  return () =>
    within(list)
      .getAllByRole('button')
      .filter((b) => !b.getAttribute('aria-label')?.startsWith('Reorder '))
      .map((b) => b.textContent);
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('ProfileSidebar', () => {
  it('flags profiles that apply nowhere', () => {
    const labels = renderSidebar([
      createProfile(0, { name: 'Fine', activeUntil: Date.now() + 60_000 }),
      createProfile(1, { name: 'Old', activeUntil: Date.now() - 1 }),
      createProfile(2, { name: 'Tabless', tabIds: [] }),
      createProfile(3, { name: 'Both', alwaysOn: true, activeUntil: Date.now() - 1 }),
    ]);
    expect(labels()).toEqual([
      '1Fine',
      '2OldExpired',
      '3TablessNo tabs',
      '4BothAlways on · Expired',
    ]);
  });

  it('marks a profile expired once its time limit passes', () => {
    vi.useFakeTimers();
    const labels = renderSidebar([
      createProfile(0, { name: 'Soon', activeUntil: Date.now() + 10_000 }),
    ]);
    expect(labels()).toEqual(['1Soon']);

    act(() => vi.advanceTimersByTime(15_000));
    expect(labels()).toEqual(['1SoonExpired']);
  });

  it('gives each profile a labelled drag handle', () => {
    renderSidebar([createProfile(0, { name: 'A' }), createProfile(1, { name: '' })]);
    expect(screen.getByRole('button', { name: 'Reorder A' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Reorder Untitled' })).toBeTruthy();
  });
});
