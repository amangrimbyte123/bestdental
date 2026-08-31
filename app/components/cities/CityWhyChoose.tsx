import type { City } from '@/app/lib/database';

export default function CityWhyChoose({ city, primaryColor }: { city: City; primaryColor: string }) {
  const reasons = [
    { icon: '⭐', title: 'Top-rated first', text: `Practices in ${city.name} are sorted by Google rating so the best-reviewed offices are easy to find.` },
    { icon: '🕒', title: 'Hours upfront', text: 'See opening hours before you call — including which offices open evenings or weekends.' },
    { icon: '🦷', title: 'Every specialty', text: 'General dentists, orthodontists, cosmetic and emergency dental services all in one list.' },
    { icon: '📞', title: 'Contact direct', text: 'Phone numbers and websites link straight to the practice. No booking fees, no sign-up.' },
  ];
  return (
    <section className="mb-12">
      <h2 className="text-2xl font-bold text-black mb-6">Why Search {city.name} Dentists on Best Dental</h2>
      <div className="grid sm:grid-cols-2 gap-5">
        {reasons.map((r) => (
          <div key={r.title} className="p-5 rounded-xl border border-gray-100 bg-white">
            <div className="text-2xl mb-2">{r.icon}</div>
            <h3 className="font-bold text-black mb-1" style={{ color: primaryColor }}>{r.title}</h3>
            <p className="text-sm text-gray-600 leading-relaxed">{r.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
