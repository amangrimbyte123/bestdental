'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

interface CityRow { name: string; slug: string; state: string; stateSlug: string; listingCount: number }

export default function CitiesPageClient({
  cities,
  primaryColor,
  secondaryColor,
}: {
  cities: CityRow[];
  primaryColor: string;
  secondaryColor: string;
}) {
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return cities;
    return cities.filter((c) => c.name.toLowerCase().includes(s));
  }, [q, cities]);

  return (
    <div className="min-h-screen bg-white">
      <div className="pt-[112px] pb-12 text-white" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)` }}>
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-5xl font-extrabold mb-3">Find a Dentist by City</h1>
          <p className="text-white/90 mb-6">{cities.length.toLocaleString()} California cities in the directory.</p>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search a city…"
            className="w-full max-w-md px-4 py-3 rounded-xl text-gray-800 bg-white border-2 border-white/40 focus:outline-none"
          />
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <p className="text-sm text-gray-500 mb-6">{filtered.length.toLocaleString()} {filtered.length === 1 ? 'city' : 'cities'}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.slice(0, 600).map((c) => (
            <Link key={c.slug} href={`/cities/${c.slug}`} className="group flex items-center justify-between border border-gray-200 rounded-xl p-4 hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div>
                <h2 className="font-semibold text-black group-hover:underline">{c.name}</h2>
                <p className="text-xs text-gray-500">
                  {c.listingCount > 0
                    ? `${c.listingCount} ${c.listingCount === 1 ? 'dentist' : 'dentists'}`
                    : 'Coverage expanding'}
                </p>
              </div>
              <svg className="w-4 h-4" style={{ color: secondaryColor }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          ))}
        </div>
        {filtered.length > 600 && (
          <p className="text-center text-gray-500 mt-8">Showing the first 600 — refine your search to see more.</p>
        )}
      </div>
    </div>
  );
}
