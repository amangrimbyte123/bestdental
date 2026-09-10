import type { BasicInfo } from '../lib/database';

export default function WhyBestDental({ basicInfo }: { basicInfo: Partial<BasicInfo> }) {
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';
  const siteName = basicInfo?.siteName || 'Best Dental';

  const features = [
    { icon: '🔍', title: 'Every Practice in One Place', text: 'Dental practices from across the country, searchable by treatment and city.' },
    { icon: '⭐', title: 'Real Google Ratings', text: 'We show the rating and review count reported on Google Maps for each practice.' },
    { icon: '🕒', title: 'Hours and Services', text: 'See opening hours and the treatments a practice lists before you call.' },
    { icon: '🆓', title: 'Free and Direct', text: 'No sign-up, no booking fees. You contact the practice yourself.' },
  ];

  return (
    <section className="py-16 md:py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-black mb-3">Why Use {siteName}?</h2>
          <div className="w-20 h-1 mx-auto" style={{ backgroundColor: secondaryColor }} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {features.map((f) => (
            <div key={f.title} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
              <div className="text-4xl mb-3">{f.icon}</div>
              <h3 className="text-lg font-bold text-black mb-2" style={{ color: primaryColor }}>{f.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
