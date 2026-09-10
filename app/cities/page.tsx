import { getCities, getBasicInfo } from '../lib/database';
import type { Metadata } from 'next';
import CitiesPageClient from './CitiesPageClient';

export const revalidate = false;

export async function generateMetadata(): Promise<Metadata> {
  const basicInfo = await getBasicInfo();
  return {
    title: `Find a Dentist by City | ${basicInfo?.siteName || 'Best Dental'}`,
    description: 'Browse dentists by city across the United States. Compare ratings, hours and services for practices near you.',
    alternates: { canonical: '/cities' },
  };
}

export default async function CitiesPage() {
  const [cities, basicInfo] = await Promise.all([getCities(5000), getBasicInfo()]);
  return (
    <CitiesPageClient
      cities={cities.map((c) => ({ name: c.name, slug: c.slug, state: c.state, stateSlug: c.stateSlug, listingCount: c.listingCount }))}
      primaryColor={basicInfo?.primaryColor || '#0E7C7B'}
      secondaryColor={basicInfo?.secondaryColor || '#F4A259'}
    />
  );
}
