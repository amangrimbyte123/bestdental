import Link from 'next/link';
import type { BasicInfo, City } from '../lib/database';

export default function PopularCities({ basicInfo, cities }: { basicInfo: Partial<BasicInfo>; cities: City[] }) {
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';
  if (!cities.length) return null;

  return (
    <section className="py-16 md:py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-black mb-3">Popular Cities</h2>
          <div className="w-20 h-1 mx-auto" style={{ backgroundColor: secondaryColor }} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto">
          {cities.map((c) => (
            <Link key={c.slug} href={`/cities/${c.slug}`} className="group flex items-center justify-between bg-white border border-gray-200 rounded-xl p-5 hover:shadow-lg hover:-translate-y-1 transition-all">
              <div>
                <h3 className="font-bold text-black group-hover:underline">{c.name}</h3>
                <p className="text-sm text-gray-500">
                  {c.listingCount > 0
                    ? `${c.listingCount.toLocaleString()} ${c.listingCount === 1 ? 'dentist' : 'dentists'}`
                    : 'Coverage expanding'}
                </p>
              </div>
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" style={{ color: primaryColor }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link href="/cities" className="inline-block px-8 py-3 rounded-full text-white font-bold" style={{ backgroundColor: primaryColor }}>All cities</Link>
        </div>
      </div>
    </section>
  );
}
