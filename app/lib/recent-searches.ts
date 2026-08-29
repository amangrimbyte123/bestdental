/**
 * Per-browser "recent searches" for the homepage strip.
 *
 * There is no backend, so history lives in localStorage only. The hero search
 * form calls `pushRecentSearch` on submit; `RecentSearches` subscribes with
 * `useSyncExternalStore` (see the snapshot/subscribe helpers below) and re-reads
 * on same-tab updates (a custom event) and other-tab updates (`storage`).
 */

export interface RecentSearch {
  label: string;
  href: string;
  sub?: string;
  at: number;
}

const KEY = 'bestdental:recent-searches';
const MAX = 8;
export const RECENT_SEARCH_EVENT = 'bestdental:recent-searches';

const EMPTY: readonly RecentSearch[] = Object.freeze([]);

function parse(raw: string | null): RecentSearch[] {
  if (!raw) return [];
  try {
    const arr: unknown = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter(
        (x): x is RecentSearch =>
          !!x && typeof x.label === 'string' && typeof x.href === 'string',
      )
      .slice(0, MAX);
  } catch {
    return [];
  }
}

export function readRecentSearches(): RecentSearch[] {
  if (typeof window === 'undefined') return [];
  try {
    return parse(window.localStorage.getItem(KEY));
  } catch {
    return [];
  }
}

// --- useSyncExternalStore plumbing -----------------------------------------
// getSnapshot must return a referentially stable value while the store is
// unchanged, so cache by the raw string.
let cacheRaw: string | null = null;
let cacheValue: RecentSearch[] = [];

export function subscribeRecentSearches(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(RECENT_SEARCH_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(RECENT_SEARCH_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

export function getRecentSearchesSnapshot(): readonly RecentSearch[] {
  if (typeof window === 'undefined') return EMPTY;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cacheRaw) return cacheValue;
  cacheRaw = raw;
  cacheValue = parse(raw);
  return cacheValue;
}

export function getRecentSearchesServerSnapshot(): readonly RecentSearch[] {
  return EMPTY;
}

// --- writers --------------------------------------------------------------
export function pushRecentSearch(entry: { label: string; href: string; sub?: string }): void {
  if (typeof window === 'undefined') return;
  if (!entry.label || !entry.href) return;
  const next: RecentSearch[] = [
    { ...entry, at: Date.now() },
    ...readRecentSearches().filter((x) => x.href !== entry.href),
  ].slice(0, MAX);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(RECENT_SEARCH_EVENT));
  } catch {
    /* private mode / quota — history is a nicety, ignore */
  }
}

export function clearRecentSearches(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(KEY);
    window.dispatchEvent(new Event(RECENT_SEARCH_EVENT));
  } catch {
    /* ignore */
  }
}
