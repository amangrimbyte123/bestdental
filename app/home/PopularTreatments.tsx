import Link from 'next/link';
import type { BasicInfo, Topic } from '../lib/database';

const ICONS: Record<string, string> = {
  Invisalign: '😁',
  'Clear Aligners': '🦷',
  'Same-Day Crowns': '👑',
  'CEREC Crowns': '⚙️',
  'Emergency Dentistry': '🚑',
  'Dental Implants': '🦿',
  Veneers: '✨',
  'Teeth Whitening': '💎',
  Dentures: '🦷',
  Orthodontics: '📐',
  'General Dentistry': '🪥',
};

export default function PopularTreatments({ basicInfo, topics }: { basicInfo: Partial<BasicInfo>; topics: Topic[] }) {
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';

  return (
    <section className="py-16 md:py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-black mb-3">Browse Dentists by Treatment</h2>
          <div className="w-20 h-1 mx-auto" style={{ backgroundColor: secondaryColor }} />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 max-w-5xl mx-auto">
          {topics.map((t) => (
            <Link key={t.slug} href={`/${t.slug}`} className="group bg-white border border-gray-200 rounded-xl p-6 text-center hover:shadow-lg hover:-translate-y-1 transition-all">
              <div className="text-4xl mb-3">{ICONS[t.topic] || '🦷'}</div>
              <h3 className="font-bold text-black group-hover:underline" style={{ textDecorationColor: primaryColor }}>{t.topic}</h3>
              <p className="text-sm text-gray-500 mt-1">
                {t.listingCount > 0
                  ? `${t.listingCount.toLocaleString()} listings`
                  : `${t.keywordCount.toLocaleString()} local searches`}
              </p>
            </Link>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link href="/treatments" className="inline-block px-8 py-3 rounded-full text-white font-bold" style={{ backgroundColor: primaryColor }}>
            All treatments
          </Link>
        </div>
      </div>
    </section>
  );
}
