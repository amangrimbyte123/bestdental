import { getListingBySlug, getListingsByCityId, getBasicInfo, getListings } from '@/app/lib/database';
import { parseOpeningHours, openingHoursSchema, formatTypes } from '@/app/lib/format';
import { getSiteUrl } from '@/app/lib/site';
import JsonLd, { breadcrumbList } from '@/app/components/JsonLd';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';

export const dynamicParams = true;
export const revalidate = false;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  // Prerender the strongest listings; the long tail renders on demand (dynamicParams).
  const listings = await getListings(100000);
  return listings.filter((l) => l.featured).map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  const basicInfo = await getBasicInfo();
  if (!listing) return { title: 'Page Not Found' };

  const where = listing.city ? `${listing.city}, ${listing.state}` : listing.state || '';
  const title = `${listing.title}${where ? ` — ${where}` : ''}`;
  return {
    title: `${title} | ${basicInfo?.siteName || 'BestDental'}`,
    description: `${listing.title} is a ${formatTypes(listing.types)} ${where ? `in ${where}` : ''}. ${
      listing.rating ? `Rated ${listing.rating}/5 from ${listing.ratingCount || 0} reviews. ` : ''
    }See hours, services and contact details.`,
    alternates: { canonical: `/dentist/${listing.slug}` },
    openGraph: {
      title,
      description: listing.address || '',
      images: listing.thumbnail ? [listing.thumbnail] : [],
    },
  };
}

export default async function DentistPage({ params }: PageProps) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  const basicInfo = await getBasicInfo();
  if (!listing) notFound();

  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';
  const siteUrl = await getSiteUrl();

  const related = listing.citySlug
    ? (await getListingsByCityId(listing.citySlug, 7)).filter((l) => l.slug !== listing.slug).slice(0, 6)
    : [];

  const openingHours = parseOpeningHours(listing.openingHours);

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    name: listing.title,
    url: `${siteUrl}/dentist/${listing.slug}`,
    ...(listing.website ? { sameAs: listing.website } : {}),
    ...(listing.phone ? { telephone: listing.phone } : {}),
    ...(listing.thumbnail ? { image: listing.thumbnail } : {}),
    ...(listing.address
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: listing.address,
            addressLocality: listing.city || undefined,
            addressRegion: listing.state || undefined,
            postalCode: listing.zip || undefined,
            addressCountry: 'US',
          },
        }
      : {}),
    ...(listing.latitude != null && listing.longitude != null
      ? { geo: { '@type': 'GeoCoordinates', latitude: listing.latitude, longitude: listing.longitude } }
      : {}),
    ...(listing.rating && listing.ratingCount
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: listing.rating,
            reviewCount: listing.ratingCount,
          },
        }
      : {}),
    ...(openingHoursSchema(listing.openingHours) ? { openingHoursSpecification: openingHoursSchema(listing.openingHours) } : {}),
  };

  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={schema} />
      <JsonLd
        data={breadcrumbList([
          { name: 'Home', url: `${siteUrl}/` },
          ...(listing.state ? [{ name: listing.state, url: `${siteUrl}/states/${listing.stateSlug}` }] : []),
          ...(listing.citySlug ? [{ name: listing.city!, url: `${siteUrl}/cities/${listing.citySlug}` }] : []),
          { name: listing.title, url: `${siteUrl}/dentist/${listing.slug}` },
        ])}
      />

      {/* Hero */}
      <section className="relative h-64 overflow-hidden pt-[72px]" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)` }}>
        <div className="absolute inset-0 flex items-end">
          <div className="container mx-auto px-4 pb-6">
            <div className="max-w-4xl">
              <div className="flex items-center gap-2 mb-2">
                {listing.verified && (
                  <span className="px-3 py-1 bg-green-500 text-white text-sm font-semibold rounded-full">✓ Verified</span>
                )}
                {listing.featured && (
                  <span className="px-3 py-1 text-white text-sm font-semibold rounded-full" style={{ backgroundColor: secondaryColor }}>★ Top rated</span>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-1">{listing.title}</h1>
              <p className="text-lg text-white/90">{formatTypes(listing.types)}{listing.city ? ` · ${listing.city}, ${listing.state}` : ''}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            {/* Breadcrumb */}
            <nav className="mb-8 text-sm">
              <ol className="flex flex-wrap items-center gap-2 text-gray-600">
                <li><Link href="/" className="hover:text-black">Home</Link></li>
                <li>/</li>
                {listing.state && (
                  <>
                    <li><Link href={`/states/${listing.stateSlug}`} className="hover:text-black">{listing.state}</Link></li>
                    <li>/</li>
                  </>
                )}
                {listing.citySlug && (
                  <>
                    <li><Link href={`/cities/${listing.citySlug}`} className="hover:text-black">{listing.city}</Link></li>
                    <li>/</li>
                  </>
                )}
                <li className="text-black font-medium">{listing.title}</li>
              </ol>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                  <h2 className="text-2xl font-bold text-black mb-4">About this practice</h2>
                  {listing.description && <p className="text-gray-700 mb-4">{listing.description}</p>}
                  <div className="space-y-4">
                    {listing.address && (
                      <Field label="Address">
                        <a href={`https://maps.google.com/?q=${encodeURIComponent(listing.address)}`} target="_blank" rel="noopener noreferrer" className="text-gray-700 hover:text-black">
                          {listing.address}
                        </a>
                      </Field>
                    )}
                    {listing.phone && (
                      <Field label="Phone">
                        <a href={`tel:${listing.phone.replace(/[^\d+]/g, '')}`} className="text-gray-700 hover:text-black">{listing.phone}</a>
                      </Field>
                    )}
                    {listing.website && (
                      <Field label="Website">
                        <a href={listing.website} target="_blank" rel="noopener noreferrer" className="text-gray-700 hover:text-black break-all">{listing.website}</a>
                      </Field>
                    )}
                    {listing.rating != null && (
                      <Field label="Rating">
                        <span className="text-gray-700">
                          <span className="font-semibold text-black">{listing.rating.toFixed(1)}</span> / 5
                          {listing.ratingCount ? ` · ${listing.ratingCount} Google reviews` : ''}
                        </span>
                      </Field>
                    )}
                    {listing.types && <Field label="Services"><span className="text-gray-700">{listing.types}</span></Field>}
                  </div>
                </div>

                {openingHours && (
                  <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                    <h2 className="text-2xl font-bold text-black mb-4">Opening hours</h2>
                    <div className="space-y-2">
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                        <div key={day} className="flex justify-between py-2 border-b border-gray-100 last:border-0">
                          <span className="font-semibold text-black">{day}</span>
                          <span className="text-gray-600">{openingHours[day] || '—'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-1">
                <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 sticky top-24">
                  {listing.website && (
                    <a href={listing.website} target="_blank" rel="noopener noreferrer" className="w-full px-6 py-3 text-center rounded-lg text-white font-semibold block mb-3" style={{ backgroundColor: primaryColor }}>
                      Visit website
                    </a>
                  )}
                  {listing.phone && (
                    <a href={`tel:${listing.phone.replace(/[^\d+]/g, '')}`} className="w-full px-6 py-3 text-center rounded-lg border-2 font-semibold block" style={{ borderColor: primaryColor, color: primaryColor }}>
                      Call {listing.phone}
                    </a>
                  )}
                  <p className="text-xs text-gray-400 mt-4">
                    Listing details are aggregated from public sources. Contact the practice to confirm hours, services and insurance.
                  </p>
                </div>

                {related.length > 0 && (
                  <div className="mt-6 bg-white rounded-xl shadow-md p-6 border border-gray-100">
                    <h3 className="text-xl font-bold text-black mb-4">More dentists in {listing.city}</h3>
                    <div className="space-y-3">
                      {related.map((r) => (
                        <Link key={r.slug} href={`/dentist/${r.slug}`} className="block p-3 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
                          <p className="font-semibold text-black text-sm mb-1 line-clamp-1">{r.title}</p>
                          {r.rating != null && (
                            <span className="text-xs text-gray-600">★ {r.rating.toFixed(1)}{r.ratingCount ? ` (${r.ratingCount})` : ''}</span>
                          )}
                        </Link>
                      ))}
                    </div>
                    {listing.citySlug && (
                      <Link href={`/cities/${listing.citySlug}`} className="mt-4 block text-center text-sm font-semibold hover:underline" style={{ color: primaryColor }}>
                        All dentists in {listing.city} →
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-sm font-semibold text-gray-500 mb-1">{label}</p>
      {children}
    </div>
  );
}
