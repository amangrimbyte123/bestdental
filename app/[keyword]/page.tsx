import { getKeywordBySlug, getKeywords, getListingsByKeywordSlug, getBasicInfo, getServiceBySlug, getServiceLinks, getCityBySlug } from '@/app/lib/database';
import { getSiteUrl } from '@/app/lib/site';
import JsonLd, { breadcrumbList, itemList } from '@/app/components/JsonLd';
import ListingsWithFilters from '@/app/components/listings/ListingsWithFilters';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';

export const dynamicParams = true;
export const revalidate = false;

interface PageProps {
  params: Promise<{ keyword: string }>;
}

export async function generateStaticParams() {
  const keywords = await getKeywords(5000);
  return keywords.map((k) => ({ keyword: k.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { keyword } = await params;
  const kw = await getKeywordBySlug(keyword);
  if (!kw) return { title: 'Page Not Found' };
  return {
    title: kw.seoTitle,
    description: kw.seoDescription,
    alternates: { canonical: `/${kw.slug}` },
    openGraph: { title: kw.h1Title, description: kw.seoDescription },
  };
}

export default async function KeywordPage({ params }: PageProps) {
  const { keyword } = await params;
  const kw = await getKeywordBySlug(keyword);
  if (!kw) notFound();

  const basicInfo = await getBasicInfo();
  const listings = await getListingsByKeywordSlug(kw.slug, 500);
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';
  const siteUrl = await getSiteUrl();

  const service = kw.service ? await getServiceBySlug(kw.service) : null;
  const city = kw.citySlug ? await getCityBySlug(kw.citySlug) : null;
  const isCsvPage = Boolean(kw.listingSlugs);

  // CSV plan pages link sideways: the same city's other searches, and this service in other cities
  const related = isCsvPage
    ? []
    : (await getKeywords(5000))
      .filter((k) => k.topic === kw.topic && k.slug !== kw.slug)
      .slice(0, 8);
  const sameCity = isCsvPage && kw.citySlug
    ? (await getServiceLinks({ citySlug: kw.citySlug })).filter((l) => l.slug !== kw.slug).slice(0, 16)
    : [];
  const otherCities = isCsvPage
    ? (await getServiceLinks({ service: kw.service ?? null }))
      .filter((l) => l.slug !== kw.slug && l.citySlug !== kw.citySlug)
      .filter((l, i, arr) => arr.findIndex((x) => x.citySlug === l.citySlug) === i)
      .slice(0, 16)
    : [];

  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={breadcrumbList([
        { name: 'Home', url: `${siteUrl}/` },
        { name: kw.h1Title, url: `${siteUrl}/${kw.slug}` },
      ])} />
      <JsonLd data={itemList(kw.h1Title, listings.slice(0, 25).map((l) => `${siteUrl}/dentist/${l.slug}`))} />

      {/* Hero */}
      <section className="relative pt-[112px] pb-14 overflow-hidden" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc 60%, ${secondaryColor}cc)` }}>
        <div className="container mx-auto px-4">
          <div className="max-w-4xl">
            <p className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white/90 border border-white/30 mb-4">
              {kw.topic}
            </p>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-3">{kw.h1Title}</h1>
            <p className="text-lg text-white/90 max-w-2xl">{kw.introText}</p>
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
                {service && (
                  <>
                    <li><Link href={`/services/${service.slug}`} className="hover:text-black">{service.name}</Link></li>
                    <li>/</li>
                  </>
                )}
                {!service && city && (
                  <>
                    <li><Link href={`/cities/${city.slug}`} className="hover:text-black">{city.name}</Link></li>
                    <li>/</li>
                  </>
                )}
                <li className="text-black font-medium">{kw.h1Title}</li>
              </ol>
            </nav>

            {listings.length > 0 ? (
              <ListingsWithFilters listings={listings} primaryColor={primaryColor} cityName={kw.h1Title} />
            ) : (
              <div className="bg-gray-50 rounded-xl p-12 text-center">
                <h2 className="text-xl font-semibold text-black mb-2">We&apos;re Expanding Coverage for This Search</h2>
                <p className="text-gray-600">No practices are listed yet for &ldquo;{kw.rawKeyword}&rdquo;. Try a nearby city or a related treatment below.</p>
              </div>
            )}

            {related.length > 0 && (
              <div className="mt-16">
                <h2 className="text-2xl font-bold text-black mb-6">Related {kw.topic} Searches</h2>
                <div className="flex flex-wrap gap-3">
                  {related.map((k) => (
                    <Link key={k.slug} href={`/${k.slug}`} className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium hover:border-gray-400 transition-colors" style={{ color: primaryColor }}>
                      {k.name}
                      {k.listingCount > 0 && <span className="text-gray-400"> ({k.listingCount})</span>}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {sameCity.length > 0 && (
              <div className="mt-16">
                <h2 className="text-2xl font-bold text-black mb-6">More Dental Searches in {kw.targetCity}</h2>
                <div className="flex flex-wrap gap-3">
                  {sameCity.map((l) => (
                    <Link key={l.slug} href={`/${l.slug}`} className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium hover:border-gray-400 transition-colors" style={{ color: primaryColor }}>
                      {l.name}
                      {l.listingCount > 0 && <span className="text-gray-400"> ({l.listingCount})</span>}
                    </Link>
                  ))}
                </div>
                {city && (
                  <Link href={`/cities/${city.slug}`} className="inline-block mt-6 text-sm font-semibold hover:underline" style={{ color: primaryColor }}>
                    All dentists in {city.name} →
                  </Link>
                )}
              </div>
            )}

            {otherCities.length > 0 && (
              <div className="mt-16">
                <h2 className="text-2xl font-bold text-black mb-6">{service ? `${service.name} in Other California Cities` : 'Dentists in Other California Cities'}</h2>
                <div className="flex flex-wrap gap-3">
                  {otherCities.map((l) => (
                    <Link key={l.slug} href={`/${l.slug}`} className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium hover:border-gray-400 transition-colors" style={{ color: primaryColor }}>
                      {l.name}
                      {l.listingCount > 0 && <span className="text-gray-400"> ({l.listingCount})</span>}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
