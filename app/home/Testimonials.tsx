'use client';

import type { BasicInfo } from '../lib/database';

export default function Testimonials({ basicInfo }: { basicInfo: Partial<BasicInfo> }) {
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';

  const testimonials = [
    { name: 'Jordan M.', location: 'San Diego, CA', text: 'Found an Invisalign provider two blocks from my office and booked the same week. The hours and reviews were exactly right.', avatar: '🧑' },
    { name: 'Priya S.', location: 'Austin, TX', text: 'Cracked a molar on a Friday night. The emergency dentistry page had three practices open Saturday — huge relief.', avatar: '👩' },
    { name: 'Marcus T.', location: 'Chicago, IL', text: 'Compared five same-day crown practices in minutes instead of calling around all afternoon.', avatar: '🧔' },
  ];

  return (
    <section className="py-16 md:py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-black mb-3">What people say</h2>
          <div className="w-20 h-1 mx-auto" style={{ backgroundColor: secondaryColor }} />
        </div>
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {testimonials.map((t) => (
            <div key={t.name} className="bg-gray-50 rounded-xl p-6 border border-gray-100">
              <div className="flex gap-1 mb-3" style={{ color: secondaryColor }}>{'★★★★★'}</div>
              <p className="text-gray-700 leading-relaxed mb-4">&ldquo;{t.text}&rdquo;</p>
              <div className="flex items-center gap-3">
                <span className="text-2xl">{t.avatar}</span>
                <div>
                  <p className="font-semibold text-black" style={{ color: primaryColor }}>{t.name}</p>
                  <p className="text-sm text-gray-500">{t.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
