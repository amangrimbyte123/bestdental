'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import type { BasicInfo, ExampleSearch } from '../lib/database';
import SearchSuggest from './SearchSuggest';
import {
  subscribeRecentSearches,
  getRecentSearchesSnapshot,
  getRecentSearchesServerSnapshot,
  clearRecentSearches,
} from '../lib/recent-searches';

interface Props {
  basicInfo: Partial<BasicInfo>;
  examples: ExampleSearch[];
}

function ClockIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
    </svg>
  );
}

export default function RecentSearches({ basicInfo, examples }: Props) {
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';

  const recent = useSyncExternalStore(
    subscribeRecentSearches,
    getRecentSearchesSnapshot,
    getRecentSearchesServerSnapshot,
  );

  const hasRecent = recent.length > 0;
  const usedHrefs = new Set(recent.map((r) => r.href));
  const filler = examples.filter((e) => !usedHrefs.has(e.href)).slice(0, hasRecent ? 8 : 12);

  return (
    <section className="py-12 md:py-14 bg-gray-50 border-y border-gray-200">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-black">
              {hasRecent ? 'Recent Searches' : 'Popular Searches'}
            </h2>
            <p className="text-gray-600 text-sm mt-1">
              {hasRecent
                ? 'Search for anything below, pick up where you left off, or try a popular search.'
                : 'Search any treatment, city or practice — or jump straight to one of the most searched pages.'}
            </p>
          </div>
          {hasRecent && (
            <button
              type="button"
              onClick={() => clearRecentSearches()}
              className="text-sm font-medium text-gray-500 hover:text-black transition-colors"
            >
              Clear history
            </button>
          )}
        </div>

        <SearchSuggest
          primaryColor={primaryColor}
          secondaryColor={secondaryColor}
          treatmentHint={examples[0]?.topic}
          cityHint={examples.find((e) => e.city)?.city || undefined}
        />

        {hasRecent && (
          <div className="flex flex-wrap gap-3 mb-5">
            {recent.map((r) => (
              <Link
                key={r.href}
                href={r.href}
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold border transition-all hover:-translate-y-0.5 hover:shadow-md"
                style={{ color: primaryColor, borderColor: `${primaryColor}40`, backgroundColor: `${primaryColor}12` }}
              >
                <ClockIcon />
                <span>{r.label}</span>
              </Link>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          {filler.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              className="group inline-flex items-center gap-2 rounded-full bg-white border border-gray-200 px-4 py-2 text-sm font-medium transition-all hover:-translate-y-0.5 hover:shadow-md hover:border-gray-300"
            >
              <span className="text-gray-400 transition-colors group-hover:text-gray-600">
                <SearchIcon />
              </span>
              <span className="text-black">{e.label}</span>
              {e.listingCount > 0 && (
                <span className="text-gray-400">· {e.listingCount.toLocaleString()} {e.listingCount === 1 ? 'dentist' : 'dentists'}</span>
              )}
            </Link>
          ))}
        </div>

        <div className="mt-8">
          <Link href="/treatments" className="inline-flex items-center gap-1.5 text-sm font-bold" style={{ color: primaryColor }}>
            Browse every treatment
            <span aria-hidden style={{ color: secondaryColor }}>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
