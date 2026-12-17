'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadSearchIndex, searchIndex, type Indexed, type SearchEntry } from '@/app/lib/search';

export default function HomeSearch() {
  const router = useRouter();
  const idx = useRef<Indexed[] | null>(null);
  const [q, setQ] = useState('');
  const [items, setItems] = useState<SearchEntry[]>([]);

  async function onChange(v: string) {
    setQ(v);
    if (!idx.current) idx.current = await loadSearchIndex().catch(() => []);
    setItems(searchIndex(idx.current, v, { s: 4, c: 4, d: 4 }).items);
  }

  return (
    <form className="search" role="search" action="/cities" onSubmit={(e) => { if (items[0]) { e.preventDefault(); router.push(items[0].href); } }}>
      <label htmlFor="home-q" className="sr">Search by city, treatment or practice</label>
      <input id="home-q" value={q} onChange={(e) => onChange(e.target.value)} onFocus={(e) => onChange(e.target.value)} placeholder="Search a city, a treatment or a practice" autoComplete="off" />
      {items.length > 0 && (
        <div className="sugg">
          {items.map((it) => (
            <a key={it.href} href={it.href}>{it.label}<small>{it.sub}</small></a>
          ))}
        </div>
      )}
    </form>
  );
}
