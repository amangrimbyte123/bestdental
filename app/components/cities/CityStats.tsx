import type { City } from '@/app/lib/database';

export default function CityStats({ city, primaryColor, secondaryColor }: { city: City; primaryColor: string; secondaryColor: string }) {
  const stats = [
    { label: 'Practices listed', value: city.listingCount.toLocaleString(), icon: '🦷' },
    { label: 'State', value: city.state, icon: '📍' },
  ];
  return (
    <section className="py-10 mb-12 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-100">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl font-bold text-black text-center mb-8">{city.name} at a glance</h2>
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
