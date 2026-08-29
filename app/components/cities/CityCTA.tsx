import Link from 'next/link';
import type { City } from '@/app/lib/database';

export default function CityCTA({ city, secondaryColor }: { city: City; secondaryColor: string }) {
  return (
    <section className="rounded-xl p-8 text-center text-white" style={{ backgroundColor: secondaryColor }}>
      <h2 className="text-2xl md:text-3xl font-bold mb-3">Looking for a dentist elsewhere?</h2>
      <p className="text-lg mb-6 opacity-90">Browse every city in {city.state}, or search by treatment.</p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link href={`/states/${city.stateSlug}`} className="px-8 py-3 bg-white rounded-full font-bold" style={{ color: secondaryColor }}>
          All of {city.state}
        </Link>
        <Link href="/treatments" className="px-8 py-3 bg-transparent border-2 border-white rounded-full font-bold hover:bg-white/10 transition-colors">
          Browse treatments
        </Link>
      </div>
    </section>
  );
}
