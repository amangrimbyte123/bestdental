'use client';

import { useState } from 'react';
import type { City } from '@/app/lib/database';

export default function CityFAQ({ city, primaryColor }: { city: City; primaryColor: string }) {
  const [open, setOpen] = useState<number | null>(0);
  const faqs = [
    { q: `How many dentists are listed in ${city.name}?`, a: city.listingCount > 0
      ? `Best Dental currently lists ${city.listingCount} dental ${city.listingCount === 1 ? 'practice' : 'practices'} in ${city.name}, ${city.state}. New listings are added as the directory is refreshed.`
      : `Best Dental is still building its list of dental practices in ${city.name}, ${city.state}. Check a nearby city or a treatment page while ${city.name} coverage is added.` },
    { q: `How do I book an appointment with a ${city.name} dentist?`, a: `Open a practice's page and use its phone number or website to book directly. Best Dental is a directory and does not schedule appointments.` },
    { q: `Are emergency dentists available in ${city.name}?`, a: `Some ${city.name} practices list emergency dental services and weekend hours. Check each listing's hours and services, or browse the Emergency Dentistry treatment page.` },
    { q: `Is the information on ${city.name} listings accurate?`, a: `Details are aggregated from public sources like Google Maps and can change. Always confirm hours, services and insurance with the practice before visiting.` },
  ];
  return (
    <section className="mb-12">
      <h2 className="text-2xl font-bold text-black mb-6">{city.name} Dentist FAQs</h2>
      <div className="space-y-3">
        {faqs.map((f, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <button onClick={() => setOpen(open === i ? null : i)} className="w-full px-5 py-4 text-left flex items-center justify-between hover:bg-gray-50">
              <span className="font-semibold text-black pr-6">{f.q}</span>
              <svg className="w-5 h-5 flex-shrink-0 transition-transform" style={{ color: primaryColor, transform: open === i ? 'rotate(180deg)' : 'none' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {open === i && <div className="px-5 pb-4 pt-3 text-gray-600 leading-relaxed border-t border-gray-100">{f.a}</div>}
          </div>
        ))}
      </div>
    </section>
  );
}
