import Link from 'next/link';
import type { Metadata } from 'next';
import { getKeywords, getTopics } from '@/app/lib/database';
import ShowMore from '@/app/components/bd/ShowMore';

export const revalidate = false;
export const metadata: Metadata = {
  title: 'Dental Treatments and Searches | Best Dental',
  description: 'Browse every dental treatment and local search on Best Dental: same-day crowns, Invisalign, emergency dentistry, implants and more, across California.',
  alternates: { canonical: '/treatments' },
};

export default async function TreatmentsPage() {
  const [topics, keywords] = await Promise.all([getTopics(), getKeywords(5000)]);
  const byTopic = new Map<string, typeof keywords>();
  for (const k of keywords) {
    const arr = byTopic.get(k.topic);
    if (arr) arr.push(k); else byTopic.set(k.topic, [k]);
  }
  return (
    <div className="bd bd-page">
      <div className="w">
        <div className="crumb"><Link href="/">Home</Link> / Treatments</div>
        <h1>Dental treatments and searches</h1>
        <p className="lede">{keywords.length.toLocaleString('en-US')} local searches across {topics.length} treatment {topics.length === 1 ? 'category' : 'categories'}. Numbers in brackets show how many practices each page lists.</p>
        {topics.map((t) => {
          const list = (byTopic.get(t.topic) || []).slice().sort((a, b) => b.listingCount - a.listingCount || a.name.localeCompare(b.name));
          return (
            <section className="sec" key={t.slug}>
              <h2>{t.topic}</h2>
              <p className="fine">{list.length.toLocaleString('en-US')} {list.length === 1 ? 'search' : 'searches'}</p>
              <ShowMore as="links" className="links" step={12} more={96} label="Load more searches" items={list.map((k) => <Link key={k.slug} href={`/${k.slug}`}>{k.name}{k.listingCount > 0 ? ` (${k.listingCount})` : ''}</Link>)} />
            </section>
          );
        })}
      </div>
    </div>
  );
}
