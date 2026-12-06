import type { AppState } from './types';

/**
 * Drops tab ids that fail `keep` from every tab-limited profile. Returns the
 * same state object when nothing changed, so callers can skip the write.
 */
export function pruneTabIds(state: AppState, keep: (tabId: number) => boolean): AppState {
  let changed = false;
  const profiles = state.profiles.map((profile) => {
    if (profile.tabIds === null) return profile;
    const tabIds = profile.tabIds.filter(keep);
    if (tabIds.length === profile.tabIds.length) return profile;
    changed = true;
    return { ...profile, tabIds };
  });
  return changed ? { ...state, profiles } : state;
}
