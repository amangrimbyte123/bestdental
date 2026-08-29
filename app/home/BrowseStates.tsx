import Link from 'next/link';
import type { BasicInfo, State } from '../lib/database';

export default function BrowseStates({ basicInfo, states }: { basicInfo: Partial<BasicInfo>; states: State[] }) {
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';
  if (!states.length) return null;

  return (
    <section className="py-16 md:py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-black mb-3">Browse by state</h2>
          <div className="w-20 h-1 mx-auto" style={{ backgroundColor: secondaryColor }} />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
          {states.map((s) => (
            <Link key={s.slug} href={`/states/${s.slug}`} className="px-4 py-3 rounded-lg text-center font-medium bg-white border border-gray-200 hover:border-gray-400 hover:shadow-md transition-all" style={{ color: primaryColor }}>
              {s.name}
            </Link>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link href="/states" className="inline-block px-8 py-3 rounded-full text-white font-bold" style={{ backgroundColor: primaryColor }}>All states</Link>
        </div>
      </div>
    </section>
  );
}
