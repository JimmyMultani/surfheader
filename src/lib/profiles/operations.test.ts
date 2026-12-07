import { describe, expect, it } from 'vitest';
import {
  createCookieRule,
  createHeaderRule,
  createProfile,
  createRedirectRule,
  createUrlFilter,
} from './factories';
import {
  addProfile,
  appendProfiles,
  duplicateProfile,
  getSelectedProfile,
  removeProfile,
  reorderProfiles,
  selectProfile,
  togglePaused,
  updateProfileList,
  updateProfile,
} from './operations';
import type { AppState } from './types';

function stateWith(count: number, selectedIndex = 0): AppState {
  const profiles = Array.from({ length: count }, (_, i) => createProfile(i));
  return { profiles, selectedProfileId: profiles[selectedIndex]!.id, paused: false };
}

describe('addProfile', () => {
  it('appends a numbered profile and selects it', () => {
    const next = addProfile(stateWith(2));
    expect(next.profiles).toHaveLength(3);
    expect(next.profiles[2]!.name).toBe('Profile 3');
    expect(next.selectedProfileId).toBe(next.profiles[2]!.id);
  });
});

describe('duplicateProfile', () => {
  it('inserts a copy after the original with fresh ids and selects it', () => {
    const original = createProfile(0, {
      name: 'API',
      alwaysOn: true,
      requestHeaders: [createHeaderRule({ name: 'X-A', value: '1' })],
      cookies: [createCookieRule({ name: 'c' })],
      urlFilters: [createUrlFilter('include', { pattern: 'a.test' })],
      redirects: [createRedirectRule({ from: 'https://a.test', to: 'http://b.test' })],
      tabIds: [4],
    });
    const other = createProfile(1);
    const state: AppState = {
      profiles: [original, other],
      selectedProfileId: other.id,
      paused: false,
    };

    const next = duplicateProfile(state, original.id);
    const copy = next.profiles[1]!;
    expect(next.profiles.map((p) => p.name)).toEqual(['API', 'API copy', 'Profile 2']);
    expect(next.selectedProfileId).toBe(copy.id);
    expect(copy).toMatchObject({
      alwaysOn: false,
      requestHeaders: [{ name: 'X-A', value: '1' }],
      cookies: [{ name: 'c' }],
      urlFilters: [{ pattern: 'a.test' }],
      redirects: [{ from: 'https://a.test' }],
      tabIds: [4],
    });

    const ids = (p: typeof copy) => [
      p.id,
      ...[p.requestHeaders, p.cookies, p.urlFilters, p.redirects].flat().map((r) => r.id),
    ];
    expect(ids(copy).some((id) => ids(original).includes(id))).toBe(false);
    expect(copy.tabIds).not.toBe(original.tabIds);
  });

  it('ignores unknown profiles', () => {
    const state = stateWith(1);
    expect(duplicateProfile(state, 'missing')).toBe(state);
  });
});

describe('reorderProfiles', () => {
  it('moves a profile to the drop position and keeps the selection', () => {
    const state = stateWith(3, 1);
    const [a, b, c] = state.profiles;
    const next = reorderProfiles(state, a!.id, c!.id);
    expect(next.profiles.map((p) => p.id)).toEqual([b!.id, c!.id, a!.id]);
    expect(next.selectedProfileId).toBe(b!.id);
  });

  it('leaves state unchanged for a no-op or unknown drop', () => {
    const state = stateWith(2);
    expect(reorderProfiles(state, state.profiles[0]!.id, state.profiles[0]!.id)).toBe(state);
    expect(reorderProfiles(state, 'x', state.profiles[0]!.id)).toBe(state);
  });
});

describe('appendProfiles', () => {
  it('adds imported profiles after existing ones and selects the first', () => {
    const state = stateWith(1);
    const imported = [createProfile(0, { name: 'A' }), createProfile(1, { name: 'B' })];
    const next = appendProfiles(state, imported);

    expect(next.profiles.map((p) => p.name)).toEqual(['Profile 1', 'A', 'B']);
    expect(next.selectedProfileId).toBe(imported[0]!.id);
  });

  it('leaves state unchanged when nothing is imported', () => {
    const state = stateWith(1);
    expect(appendProfiles(state, [])).toBe(state);
  });
});

describe('removeProfile', () => {
  it('never removes the last profile', () => {
    const state = stateWith(1);
    expect(removeProfile(state, state.profiles[0]!.id)).toBe(state);
  });

  it('ignores unknown ids', () => {
    const state = stateWith(2);
    expect(removeProfile(state, 'missing')).toBe(state);
  });

  it('keeps the selection when removing an unselected profile', () => {
    const state = stateWith(3, 0);
    const next = removeProfile(state, state.profiles[1]!.id);
    expect(next.profiles.map((p) => p.id)).toEqual([state.profiles[0]!.id, state.profiles[2]!.id]);
    expect(next.selectedProfileId).toBe(state.profiles[0]!.id);
  });

  it('selects the next profile when removing the selected one', () => {
    const state = stateWith(3, 1);
    expect(removeProfile(state, state.profiles[1]!.id).selectedProfileId).toBe(
      state.profiles[2]!.id,
    );
  });

  it('selects the previous profile when removing the selected last one', () => {
    const state = stateWith(3, 2);
    expect(removeProfile(state, state.profiles[2]!.id).selectedProfileId).toBe(
      state.profiles[1]!.id,
    );
  });
});

describe('updateProfile', () => {
  it('patches only the matching profile', () => {
    const state = stateWith(2);
    const next = updateProfile(state, state.profiles[1]!.id, { name: 'Staging', alwaysOn: true });
    expect(next.profiles[1]).toMatchObject({ name: 'Staging', alwaysOn: true });
    expect(next.profiles[0]).toBe(state.profiles[0]);
  });
});

describe('selectProfile', () => {
  it('selects an existing profile', () => {
    const state = stateWith(2);
    expect(selectProfile(state, state.profiles[1]!.id).selectedProfileId).toBe(
      state.profiles[1]!.id,
    );
  });

  it('ignores unknown ids', () => {
    const state = stateWith(2);
    expect(selectProfile(state, 'missing')).toBe(state);
  });
});

describe('togglePaused', () => {
  it('flips the paused flag', () => {
    const state = stateWith(1);
    expect(togglePaused(state).paused).toBe(true);
    expect(togglePaused(togglePaused(state)).paused).toBe(false);
  });
});

describe('getSelectedProfile', () => {
  it('returns the selected profile', () => {
    const state = stateWith(3, 2);
    expect(getSelectedProfile(state)).toBe(state.profiles[2]);
  });
});

describe('updateProfileList', () => {
  it('edits only the given list of the given profile', () => {
    const state = stateWith(2);
    const id = state.profiles[1]!.id;
    const next = updateProfileList(state, id, 'responseHeaders', (rules) => [
      ...rules,
      { ...state.profiles[0]!.requestHeaders[0]!, name: 'X-Added' },
    ]);

    expect(next.profiles[1]!.responseHeaders.map((r) => r.name)).toEqual(['X-Added']);
    expect(next.profiles[1]!.requestHeaders).toBe(state.profiles[1]!.requestHeaders);
    expect(next.profiles[0]).toBe(state.profiles[0]);
  });

  it('composes successive edits from the latest state', () => {
    const state = stateWith(1);
    const id = state.profiles[0]!.id;
    const append = (name: string) => (s: AppState) =>
      updateProfileList(s, id, 'requestHeaders', (rules) => [...rules, { ...rules[0]!, name }]);

    const next = append('B')(append('A')(state));
    expect(next.profiles[0]!.requestHeaders.map((r) => r.name)).toEqual(['', 'A', 'B']);
  });
});
