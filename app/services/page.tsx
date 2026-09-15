import { getServices, getServiceLinks, getBasicInfo } from '@/app/lib/database';
import Link from 'next/link';
import type { Metadata } from 'next';

export const revalidate = false;

export async function generateMetadata(): Promise<Metadata> {
  const basicInfo = await getBasicInfo();
  return {
    title: `Dental Services in California | ${basicInfo?.siteName || 'Best Dental'}`,
    description: 'Compare California dentists by service — dental implants, All-on-4, cosmetic dentistry, veneers, Invisalign, emergency care, dentures and smile makeovers.',
    alternates: { canonical: '/services' },
  };
}

export default async function ServicesPage() {
  const basicInfo = await getBasicInfo();
  const [services, links] = await Promise.all([getServices(), getServiceLinks()]);
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';

  const cities = new Map<string, { name: string; count: number }>();
  for (const l of links) {
    if (!l.citySlug || !l.targetCity) continue;
    const c = cities.get(l.citySlug) || { name: l.targetCity, count: 0 };
    c.count++;
    cities.set(l.citySlug, c);
  }

  return (
    <div className="min-h-screen bg-white">
      <section className="pt-[112px] pb-12 text-white" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc 60%, ${secondaryColor}cc)` }}>
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-5xl font-extrabold mb-3">Dental Services in California</h1>
          <p className="text-white/90 max-w-2xl">Compare dentists for {services.length} popular treatments across {cities.size} California cities.</p>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s) => (
              <Link key={s.slug} href={`/services/${s.slug}`} className="group rounded-xl border border-gray-200 p-6 hover:border-gray-400 hover:shadow-md transition-all">
                <h2 className="text-lg font-bold text-black mb-2 group-hover:underline">{s.name}</h2>
                <p className="text-sm text-gray-600 mb-4">{s.description}</p>
                <p className="text-sm font-semibold" style={{ color: primaryColor }}>
                  {s.listingCount > 0 ? `${s.listingCount} ${s.listingCount === 1 ? 'practice' : 'practices'}` : 'Coverage expanding'}
                </p>
              </Link>
            ))}
          </div>

          {cities.size > 0 && (
            <div className="mt-16">
              <h2 className="text-2xl font-bold text-black mb-6">Browse Services by City</h2>
              <div className="flex flex-wrap gap-3">
                {[...cities.entries()].map(([slug, c]) => (
                  <Link key={slug} href={`/cities/${slug}`} className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium hover:border-gray-400 transition-colors" style={{ color: primaryColor }}>
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
