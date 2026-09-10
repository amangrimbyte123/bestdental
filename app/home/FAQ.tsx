'use client';

import { useState } from 'react';
import type { BasicInfo } from '../lib/database';

interface Coverage {
  cityCount?: number;
  stateCount?: number;
  topCities?: string[];
}

export default function DentalFAQ({ basicInfo, coverage }: { basicInfo: Partial<BasicInfo>; coverage?: Coverage }) {
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';
  const siteName = basicInfo?.siteName || 'Best Dental';
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const where = coverage?.stateCount
    ? `${coverage.stateCount} states, with directory pages for ${coverage.cityCount?.toLocaleString() || 'hundreds of'} cities`
    : 'cities across the United States';
  const busiest = coverage?.topCities?.length
    ? ` Coverage is deepest in ${coverage.topCities.join(' · ')}.`
    : '';

  const faqs = [
    { q: `Is ${siteName} Free to Use?`, a: 'Yes. Searching and browsing the directory is completely free. You contact each practice directly.' },
    { q: 'Where Does the Listing Information Come From?', a: 'Practice names, addresses, phone numbers, ratings and hours are aggregated from public sources such as Google Maps. Always confirm details with the practice before your visit.' },
    { q: `Does ${siteName} Book Appointments for Me?`, a: 'No. We are a directory, not a booking service. Use the phone number or website on a practice’s page to schedule.' },
    { q: 'Which Areas Do You Cover?', a: `${where}.${busiest} Coverage grows with every refresh — use the city pages to see what’s available near you.` },
    { q: 'How Are Practices Rated?', a: 'The star rating and review count shown are the values reported on Google Maps at the time the data was collected.' },
    { q: 'A Listing Is Wrong or Out of Date — What Should I Do?', a: 'Email us using the address in the footer and we’ll review it. Listings are refreshed periodically.' },
  ];

  return (
    <section className="py-16 md:py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-black mb-3">Frequently Asked Questions</h2>
            <div className="w-20 h-1 mx-auto" style={{ backgroundColor: secondaryColor }} />
          </div>
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <button onClick={() => setOpenIndex(openIndex === i ? null : i)} className="w-full px-6 py-5 text-left flex items-center justify-between hover:bg-gray-50">
                  <span className="font-semibold text-black pr-6">{f.q}</span>
                  <svg className="w-5 h-5 flex-shrink-0 transition-transform" style={{ color: primaryColor, transform: openIndex === i ? 'rotate(180deg)' : 'none' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {openIndex === i && (
                  <div className="px-6 pb-5 text-gray-600 leading-relaxed border-t border-gray-100 pt-4">{f.a}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
