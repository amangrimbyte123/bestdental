import { getCityBySlug, getCities, getBasicInfo, getListingsByCityId, getServices, getServiceLinks } from '@/app/lib/database';
import { getSiteUrl } from '@/app/lib/site';
import JsonLd, { breadcrumbList, itemList } from '@/app/components/JsonLd';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import CityHero from '@/app/components/cities/CityHero';
import Breadcrumb from '@/app/components/cities/Breadcrumb';
import CityAbout from '@/app/components/cities/CityAbout';
import CityStats from '@/app/components/cities/CityStats';
import CityListings from '@/app/components/cities/CityListings';
import CityWhyChoose from '@/app/components/cities/CityWhyChoose';
import CityFAQ from '@/app/components/cities/CityFAQ';
import CityCTA from '@/app/components/cities/CityCTA';
import CityServices from '@/app/components/cities/CityServices';

export const dynamicParams = true;
export const revalidate = false;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const cities = await getCities(5000);
  return cities.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const city = await getCityBySlug(slug);
  if (!city) return { title: 'City Not Found' };
  return {
    title: city.seoTitle,
    description: city.seoDescription,
    alternates: { canonical: `/cities/${city.slug}` },
    openGraph: { title: city.h1Title, description: city.seoDescription },
  };
}

export default async function CityPage({ params }: PageProps) {
  const { slug } = await params;
  const city = await getCityBySlug(slug);
  if (!city) notFound();

  const basicInfo = await getBasicInfo();
  // the larger metros carry 100+ practices; match the keyword
  // pages so the list never shows fewer than the count in the city header.
  const listings = await getListingsByCityId(city.slug, 500);
  const [services, serviceLinks] = await Promise.all([getServices(), getServiceLinks({ citySlug: city.slug })]);
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';
  const siteUrl = await getSiteUrl();

  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={breadcrumbList([
        { name: 'Home', url: `${siteUrl}/` },
        { name: 'Cities', url: `${siteUrl}/cities` },
        { name: city.name, url: `${siteUrl}/cities/${city.slug}` },
      ])} />
      <JsonLd data={itemList(city.h1Title, listings.slice(0, 25).map((l) => `${siteUrl}/dentist/${l.slug}`))} />

      <CityHero city={city} primaryColor={primaryColor} />

      <section className="py-14">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <Breadcrumb city={city} />
            <CityAbout city={city} />
            <CityListings listings={listings} city={city} primaryColor={primaryColor} />
            <CityServices city={city} services={services} links={serviceLinks} primaryColor={primaryColor} />
            <CityStats city={city} listings={listings} primaryColor={primaryColor} secondaryColor={secondaryColor} />
            <div className="my-12">
              <Link href="/cities" className="text-sm font-semibold hover:underline" style={{ color: primaryColor }}>
                ← All cities
              </Link>
            </div>
            <CityWhyChoose city={city} primaryColor={primaryColor} />
            <CityFAQ city={city} primaryColor={primaryColor} />
            <CityCTA secondaryColor={secondaryColor} />
          </div>
        </div>
      </section>
    </div>
  );
}
