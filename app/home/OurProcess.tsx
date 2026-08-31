import type { BasicInfo } from '../lib/database';

export default function HowItWorks({ basicInfo }: { basicInfo: Partial<BasicInfo> }) {
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';

  const steps = [
    { n: '01', title: 'Search', text: 'Pick a treatment or your city. We show every listed practice that matches.' },
    { n: '02', title: 'Compare', text: 'Check Google ratings, review counts, opening hours and the services each practice offers.' },
    { n: '03', title: 'Contact', text: 'Call the office or visit its website to book — you deal with the practice directly, no middleman.' },
  ];

  return (
    <section className="py-16 md:py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-black mb-3">How Best Dental Works</h2>
          <div className="w-20 h-1 mx-auto" style={{ backgroundColor: secondaryColor }} />
        </div>
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {steps.map((s) => (
            <div key={s.n} className="text-center">
              <div className="text-5xl font-black mb-4" style={{ color: `${primaryColor}33` }}>{s.n}</div>
              <h3 className="text-xl font-bold text-black mb-2">{s.title}</h3>
              <p className="text-gray-600 leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
