'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { pushRecentSearch } from '../lib/recent-searches';
import {
  loadSearchIndex,
  searchIndex,
  type Indexed,
  type SearchEntry,
  type SearchGroup,
  type SearchResult,
} from '../lib/search';

interface Props {
  primaryColor: string;
  secondaryColor: string;
  /** real examples from the data, so the hints never name a treatment the site lacks */
  treatmentHint?: string;
  cityHint?: string;
}

const EMPTY_RESULT: SearchResult = { items: [], groups: [], total: 0 };

function SearchIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
    </svg>
  );
}

function KindIcon({ kind }: { kind: SearchEntry['kind'] }) {
  if (kind === 'c') {
    return (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    );
  }
  if (kind === 'd') {
    return (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 8v-3a1 1 0 011-1h2a1 1 0 011 1v3" />
      </svg>
    );
  }
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

/** Bolds the matched run so it is obvious why a suggestion came back. */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const at = text.toLowerCase().indexOf(q.toLowerCase());
  if (at === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark className="bg-transparent font-bold text-black">{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  );
}

function meta(entry: SearchEntry): string {
  if (entry.kind === 'd') return entry.count > 0 ? `★ ${entry.count.toFixed(1)}` : '';
  if (entry.count <= 0) return '';
  return `${entry.count.toLocaleString()} ${entry.count === 1 ? 'dentist' : 'dentists'}`;
}

export default function SearchSuggest({
  primaryColor,
  secondaryColor,
  treatmentHint = 'Invisalign',
  cityHint = 'Chicago',
}: Props) {
  const router = useRouter();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [entries, setEntries] = useState<Indexed[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const warm = useCallback(() => {
    if (entries || loading) return;
    setLoading(true);
    loadSearchIndex()
      .then((rows) => {
        setEntries(rows);
        setFailed(false);
      })
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, [entries, loading]);

  const result = useMemo(
    () => (entries ? searchIndex(entries, query) : EMPTY_RESULT),
    [entries, query],
  );

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  const go = useCallback(
    (entry: SearchEntry) => {
      pushRecentSearch({ label: entry.label, href: entry.href, sub: entry.sub });
      setOpen(false);
      setQuery('');
      inputRef.current?.blur();
      router.push(entry.href);
    },
    [router],
  );

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const items = result.items;
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!items.length) return;
      e.preventDefault();
      setOpen(true);
      setActive((cur) => {
        if (e.key === 'ArrowDown') return (cur + 1) % items.length;
        return cur <= 0 ? items.length - 1 : cur - 1;
      });
      return;
    }
    if (e.key === 'Enter') {
      // no highlight yet: Enter takes the top suggestion, which is what it means
      const entry = items[active] ?? items[0];
      if (entry) {
        e.preventDefault();
        go(entry);
      }
    }
  };

  const showPanel = open && query.trim().length >= 2;
  const hasResults = result.items.length > 0;
  // items are flattened in display order; map by href for keyboard highlighting
  const flatIndex = new Map(result.items.map((entry, i) => [entry.href, i]));

  return (
    <div ref={rootRef} className="relative mb-6">
      <label htmlFor={`${listId}-input`} className="sr-only">
        Search treatments, cities and dentists
      </label>
      <div
        className="flex items-center gap-3 rounded-2xl bg-white border-2 px-4 py-3 shadow-sm transition-shadow focus-within:shadow-md"
        style={{ borderColor: showPanel ? primaryColor : '#e5e7eb' }}
      >
        <span style={{ color: primaryColor }}>
          <SearchIcon />
        </span>
        <input
          id={`${listId}-input`}
          ref={inputRef}
          type="search"
          role="combobox"
          autoComplete="off"
          aria-expanded={showPanel && hasResults}
          aria-controls={listId}
          aria-activedescendant={active >= 0 ? `${listId}-opt-${active}` : undefined}
          value={query}
          placeholder={`Search a treatment, city or dentist — e.g. ${treatmentHint} ${cityHint}`}
          onFocus={() => {
            warm();
            setOpen(true);
          }}
          onChange={(e) => {
            warm();
            setQuery(e.target.value);
            // the suggestion list is about to change under it, so drop the highlight
            setActive(-1);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          className="flex-1 bg-transparent text-black placeholder:text-gray-400 focus:outline-none text-sm md:text-base [&::-webkit-search-cancel-button]:appearance-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className="text-gray-400 hover:text-black transition-colors text-sm font-medium"
            aria-label="Clear search"
          >
            &times;
          </button>
        )}
      </div>

      {showPanel && (
        <div
          id={listId}
          role="listbox"
          aria-label="Search suggestions"
          className="absolute z-30 mt-2 w-full max-h-[420px] overflow-y-auto rounded-2xl bg-white border border-gray-200 shadow-xl"
        >
          {loading && !entries && (
            <p className="px-4 py-4 text-sm text-gray-500">Loading suggestions…</p>
          )}

          {failed && (
            <p className="px-4 py-4 text-sm text-gray-500">
              Suggestions are unavailable right now — try the treatment and city lists below.
            </p>
          )}

          {entries && !hasResults && !failed && (
            <p className="px-4 py-4 text-sm text-gray-500">
              No matches for <span className="font-semibold text-black">{query}</span>. Try a treatment
              ({treatmentHint}), a city ({cityHint}) or a practice name.
            </p>
          )}

          {result.groups.map((group: SearchGroup) => (
            <div key={group.kind} className="py-1.5 border-b border-gray-100 last:border-b-0">
              <p className="px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                {group.label}
              </p>
              {group.items.map((entry) => {
                const i = flatIndex.get(entry.href) ?? -1;
                const isActive = i === active;
                return (
                  <button
                    key={entry.href}
                    id={`${listId}-opt-${i}`}
                    role="option"
                    aria-selected={isActive}
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(entry)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors"
                    style={{ backgroundColor: isActive ? `${primaryColor}12` : 'transparent' }}
                  >
                    <span className="flex-shrink-0" style={{ color: primaryColor }}>
                      <KindIcon kind={entry.kind} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-black">
                        <Highlight text={entry.label} query={query} />
                      </span>
                      {entry.sub && <span className="block truncate text-xs text-gray-500">{entry.sub}</span>}
                    </span>
                    {meta(entry) && (
                      <span className="flex-shrink-0 text-xs font-medium text-gray-400">{meta(entry)}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}

          {hasResults && result.total > result.items.length && (
            <p className="px-4 py-2.5 text-xs text-gray-400">
              Showing the closest {result.items.length} of {result.total.toLocaleString()} matches — keep typing to narrow it down.
              <span aria-hidden style={{ color: secondaryColor }}> ↵</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
