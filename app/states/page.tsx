import { getStates, getBasicInfo } from '../lib/database';
import Link from 'next/link';
import type { Metadata } from 'next';

export const revalidate = false;

export async function generateMetadata(): Promise<Metadata> {
  const basicInfo = await getBasicInfo();
  return {
    title: `Find a Dentist by State | ${basicInfo?.siteName || 'BestDental'}`,
    description: 'Browse dentists by state across the United States. Compare practices, ratings and hours in every listed state.',
    alternates: { canonical: '/states' },
  };
}

export default async function StatesPage() {
  const [states, basicInfo] = await Promise.all([getStates(100), getBasicInfo()]);
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';

  return (
    <div className="min-h-screen bg-white">
      <div className="pt-[112px] pb-12 text-white" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)` }}>
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-5xl font-extrabold mb-3">Find a dentist by state</h1>
          <p className="text-white/90">{states.length} states with listed dental practices.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {states.map((s) => (
            <Link key={s.slug} href={`/states/${s.slug}`} className="group border border-gray-200 rounded-xl p-6 hover:shadow-lg hover:-translate-y-1 transition-all">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-bold text-black group-hover:underline">{s.name}</h2>
                {s.featured && <span className="text-xs font-bold px-2 py-1 rounded-full text-white" style={{ backgroundColor: primaryColor }}>Featured</span>}
              </div>
              <p className="text-sm text-gray-600 line-clamp-2">{s.description}</p>
              <p className="text-sm font-semibold mt-3" style={{ color: primaryColor }}>
                {s.listingCount.toLocaleString()} dentists · {s.cityCount} cities →
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
