import type { City, Listing } from '@/app/lib/database';

export default function CityStats({ city, listings, primaryColor, secondaryColor }: { city: City; listings: Listing[]; primaryColor: string; secondaryColor: string }) {
  const rated = listings.filter((l) => typeof l.rating === 'number');
  const avgRating = rated.length
    ? (rated.reduce((sum, l) => sum + (l.rating || 0), 0) / rated.length).toFixed(1)
    : '—';

  const stats = [
    { label: 'Practices listed', value: city.listingCount > 0 ? city.listingCount.toLocaleString() : '—', icon: '🦷' },
    { label: 'Average rating', value: `${avgRating}★`, icon: '⭐' },
  ];
  return (
    <section className="py-10 mb-12 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-100">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl font-bold text-black text-center mb-8">{city.name} at a Glance</h2>
        <div className="grid grid-cols-2 gap-6 max-w-lg mx-auto">
          {stats.map((s, i) => (
            <div key={s.label} className="text-center p-6 bg-white rounded-lg border-t-4" style={{ borderColor: i === 0 ? primaryColor : secondaryColor }}>
              <div className="text-3xl mb-2">{s.icon}</div>
              <div className="text-2xl font-bold" style={{ color: primaryColor }}>{s.value}</div>
              <div className="text-sm text-gray-600">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
