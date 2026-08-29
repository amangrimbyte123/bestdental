import { getStateBySlug, getStates, getBasicInfo, getCitiesByStateId, getListingsByStateId } from '@/app/lib/database';
import { getSiteUrl } from '@/app/lib/site';
import JsonLd, { breadcrumbList, itemList } from '@/app/components/JsonLd';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';

export const dynamicParams = true;
export const revalidate = false;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const states = await getStates(100);
  return states.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const state = await getStateBySlug(slug);
  if (!state) return { title: 'State Not Found' };
  return {
    title: state.seoTitle,
    description: state.seoDescription,
    alternates: { canonical: `/states/${state.slug}` },
    openGraph: { title: state.h1Title, description: state.seoDescription },
  };
}

export default async function StatePage({ params }: PageProps) {
  const { slug } = await params;
  const state = await getStateBySlug(slug);
  if (!state) notFound();

  const basicInfo = await getBasicInfo();
  const [cities, topListings] = await Promise.all([
    getCitiesByStateId(state.slug, 5000),
    getListingsByStateId(state.slug, 12),
  ]);
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';
  const siteUrl = await getSiteUrl();

  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={breadcrumbList([
        { name: 'Home', url: `${siteUrl}/` },
        { name: 'States', url: `${siteUrl}/states` },
        { name: state.name, url: `${siteUrl}/states/${state.slug}` },
      ])} />
      <JsonLd data={itemList(state.h1Title, cities.slice(0, 25).map((c) => `${siteUrl}/cities/${c.slug}`))} />

      <section className="relative pt-[112px] pb-14 overflow-hidden" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)` }}>
        <div className="container mx-auto px-4">
          <div className="max-w-4xl">
            <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-3">{state.h1Title}</h1>
            <p className="text-lg text-white/90 max-w-2xl">{state.introText}</p>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="container mx-auto px-4 max-w-6xl">
          <nav className="mb-8 text-sm">
            <ol className="flex items-center gap-2 text-gray-600">
              <li><Link href="/" className="hover:text-black">Home</Link></li>
              <li>/</li>
              <li><Link href="/states" className="hover:text-black">States</Link></li>
              <li>/</li>
              <li className="text-black font-medium">{state.name}</li>
            </ol>
          </nav>

          <div className="bg-white rounded-xl shadow-md p-8 mb-12 border border-gray-100">
            <h2 className="text-2xl font-bold text-black mb-4">About dentists in {state.name}</h2>
            <p className="text-gray-700 text-lg leading-relaxed">{state.description}</p>
          </div>

          {topListings.length > 0 && (
            <div className="mb-12">
              <h2 className="text-2xl font-bold text-black mb-6">Top-rated practices in {state.name}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {topListings.map((l) => (
                  <Link key={l.slug} href={`/dentist/${l.slug}`} className="group border border-gray-200 rounded-xl p-5 hover:shadow-lg transition-all">
                    <h3 className="font-bold text-black group-hover:underline">{l.title}</h3>
                    <p className="text-sm text-gray-500">{l.city}{l.rating != null ? ` · ★ ${l.rating.toFixed(1)}` : ''}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {cities.length > 0 && (
            <div className="mb-12">
              <h2 className="text-2xl font-bold text-black mb-6">Cities in {state.name}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {cities.map((c) => (
                  <Link key={c.slug} href={`/cities/${c.slug}`} className="px-4 py-3 rounded-lg border border-gray-200 text-sm font-medium hover:border-gray-400 transition-colors" style={{ color: primaryColor }}>
                    {c.name} <span className="text-gray-400">({c.listingCount})</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl p-8 text-center text-white" style={{ backgroundColor: secondaryColor }}>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Search {state.name} dentists by treatment</h2>
            <Link href="/treatments" className="inline-block mt-2 px-8 py-3 bg-white rounded-full font-bold" style={{ color: secondaryColor }}>
              Browse treatments
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
