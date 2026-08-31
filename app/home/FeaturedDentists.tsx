import Link from 'next/link';
import type { BasicInfo, Listing } from '../lib/database';
import { formatTypes } from '../lib/format';

export default function FeaturedDentists({ basicInfo, listings }: { basicInfo: Partial<BasicInfo>; listings: Listing[] }) {
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';
  if (!listings.length) return null;

  return (
    <section className="py-16 md:py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-black mb-3">Top-Rated Dental Practices</h2>
          <div className="w-20 h-1 mx-auto mb-4" style={{ backgroundColor: secondaryColor }} />
          <p className="text-gray-600 max-w-2xl mx-auto">Highly reviewed practices from across the directory.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {listings.map((l) => (
            <Link key={l.slug} href={`/dentist/${l.slug}`} className="group bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg hover:-translate-y-1 transition-all">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-bold text-black text-lg leading-snug group-hover:underline">{l.title}</h3>
                {l.rating != null && (
                  <span className="flex-shrink-0 text-sm font-bold text-white px-2 py-1 rounded-lg" style={{ backgroundColor: primaryColor }}>
                    ★ {l.rating.toFixed(1)}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500 mb-2">{formatTypes(l.types)}</p>
              {l.city && <p className="text-sm text-gray-600">{l.city}, {l.state}</p>}
              {l.ratingCount ? <p className="text-xs text-gray-400 mt-2">{l.ratingCount.toLocaleString()} Google reviews</p> : null}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
