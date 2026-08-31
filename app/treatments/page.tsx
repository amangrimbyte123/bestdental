import { getKeywords, getTopics, getBasicInfo } from '@/app/lib/database';
import Link from 'next/link';
import type { Metadata } from 'next';

export const revalidate = false;

export async function generateMetadata(): Promise<Metadata> {
  const basicInfo = await getBasicInfo();
  return {
    title: `Dental Treatments & Searches | ${basicInfo?.siteName || 'Best Dental'}`,
    description: 'Browse every dental treatment and local search on Best Dental — same-day crowns, Invisalign, CEREC, emergency dentistry, implants and more across California.',
    alternates: { canonical: '/treatments' },
  };
}

export default async function TreatmentsPage() {
  const basicInfo = await getBasicInfo();
  const [topics, keywords] = await Promise.all([getTopics(), getKeywords(5000)]);
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';

  const byTopic = new Map<string, typeof keywords>();
  for (const k of keywords) {
    const arr = byTopic.get(k.topic) || [];
    arr.push(k);
    byTopic.set(k.topic, arr);
  }

  return (
    <div className="min-h-screen bg-white">
      <section className="pt-[112px] pb-12 text-white" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)` }}>
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-5xl font-extrabold mb-3">Dental Treatments &amp; Searches</h1>
          <p className="text-white/90 max-w-2xl">{keywords.length.toLocaleString()} local California searches across {topics.length} treatment {topics.length === 1 ? 'category' : 'categories'}.</p>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4 max-w-5xl space-y-12">
          {topics.map((t) => (
            <div key={t.slug}>
              <h2 className="text-2xl font-bold text-black mb-4">{t.topic}</h2>
              <div className="flex flex-wrap gap-2">
                {(byTopic.get(t.topic) || []).slice(0, 60).map((k) => (
                  <Link key={k.slug} href={`/${k.slug}`} className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm hover:border-gray-400 transition-colors" style={{ color: primaryColor }}>
                    {k.name} <span className="text-gray-400">({k.listingCount})</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
