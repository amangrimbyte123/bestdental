import type { Listing, City } from '@/app/lib/database';
import ListingsWithFilters from '../listings/ListingsWithFilters';

export default function CityListings({ listings, city, primaryColor }: { listings: Listing[]; city: City; primaryColor: string }) {
  if (!listings || listings.length === 0) {
    return (
      <div className="bg-gray-50 rounded-xl p-10 text-center mb-12">
        <p className="text-gray-600">No practices are listed in {city.name} yet. Try a nearby city or browse {city.state}.</p>
      </div>
    );
  }
  return (
    <section className="mb-12">
      <ListingsWithFilters listings={listings} primaryColor={primaryColor} cityName={`${city.name}, ${city.state}`} citySlug={city.slug} />
    </section>
  );
}
