import { getServiceBySlug, getServices, getServiceLinks, getListingsByServiceSlug, getBasicInfo } from '@/app/lib/database';
import { getSiteUrl } from '@/app/lib/site';
import JsonLd, { breadcrumbList, itemList } from '@/app/components/JsonLd';
import ListingsWithFilters from '@/app/components/listings/ListingsWithFilters';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';

export const dynamicParams = true;
export const revalidate = false;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: 'Service Not Found' };
  return {
    title: service.seoTitle,
    description: service.seoDescription,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: { title: service.h1Title, description: service.seoDescription },
  };
}

export default async function ServicePage({ params }: PageProps) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  const basicInfo = await getBasicInfo();
  const [listings, links, services] = await Promise.all([
    getListingsByServiceSlug(service.slug, 500),
    getServiceLinks({ service: service.slug }),
    getServices(),
  ]);
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';
  const siteUrl = await getSiteUrl();

  // group this service's keyword pages by city; statewide rows (no city) come first
  const groups = new Map<string, { name: string; citySlug: string | null; items: typeof links }>();
  for (const l of links) {
    const key = l.citySlug || 'california';
    const g = groups.get(key) || { name: l.targetCity || 'California', citySlug: l.citySlug, items: [] };
    g.items.push(l);
    groups.set(key, g);
  }
  const cityGroups = [...groups.values()].sort((a, b) => Number(!!a.citySlug) - Number(!!b.citySlug));

  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={breadcrumbList([
        { name: 'Home', url: `${siteUrl}/` },
        { name: 'Services', url: `${siteUrl}/services` },
        { name: service.name, url: `${siteUrl}/services/${service.slug}` },
      ])} />
      <JsonLd data={itemList(service.h1Title, listings.slice(0, 25).map((l) => `${siteUrl}/dentist/${l.slug}`))} />

      <section className="relative pt-[112px] pb-14 overflow-hidden" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc 60%, ${secondaryColor}cc)` }}>
        <div className="container mx-auto px-4">
          <div className="max-w-4xl">
            <p className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white/90 border border-white/30 mb-4">Dental Service</p>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-3">{service.h1Title}</h1>
            <p className="text-lg text-white/90 max-w-2xl">{service.introText}</p>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <nav className="mb-8 text-sm">
              <ol className="flex items-center gap-2 text-gray-600">
                <li><Link href="/" className="hover:text-black">Home</Link></li>
                <li>/</li>
                <li><Link href="/services" className="hover:text-black">Services</Link></li>
                <li>/</li>
                <li className="text-black font-medium">{service.name}</li>
              </ol>
            </nav>

            {cityGroups.length > 0 && (
              <div className="mb-14">
                <h2 className="text-2xl font-bold text-black mb-6">{service.name} by City</h2>
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {cityGroups.map((g) => (
                    <div key={g.citySlug || 'california'} className="rounded-xl border border-gray-200 p-5">
                      <h3 className="text-lg font-semibold text-black mb-3">
                        {g.citySlug ? <Link href={`/cities/${g.citySlug}`} className="hover:underline">{g.name}</Link> : 'All of California'}
                      </h3>
                      <ul className="space-y-2">
                        {g.items.map((l) => (
                          <li key={l.slug}>
                            <Link href={`/${l.slug}`} className="text-sm hover:underline" style={{ color: primaryColor }}>
                              {l.name}
                            </Link>
                            {l.listingCount > 0 && <span className="text-sm text-gray-400"> ({l.listingCount})</span>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <h2 className="text-2xl font-bold text-black mb-6">{service.name} Dentists in California</h2>
            {listings.length > 0 ? (
              <ListingsWithFilters listings={listings} primaryColor={primaryColor} cityName="California" />
            ) : (
              <div className="bg-gray-50 rounded-xl p-12 text-center">
                <h2 className="text-xl font-semibold text-black mb-2">We&apos;re Expanding Coverage for {service.name}</h2>
                <p className="text-gray-600">No practices are listed for {service.name.toLowerCase()} yet. Try a city page or another service below.</p>
              </div>
            )}

            <div className="mt-16">
              <h2 className="text-2xl font-bold text-black mb-6">Other Dental Services</h2>
              <div className="flex flex-wrap gap-3">
                {services.filter((s) => s.slug !== service.slug).map((s) => (
                  <Link key={s.slug} href={`/services/${s.slug}`} className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium hover:border-gray-400 transition-colors" style={{ color: primaryColor }}>
                    {s.name}
                    {s.listingCount > 0 && <span className="text-gray-400"> ({s.listingCount})</span>}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
