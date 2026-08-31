import Link from 'next/link';
import type { BasicInfo } from '../lib/database';

export default function HomeCTA({ basicInfo }: { basicInfo: Partial<BasicInfo> }) {
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';

  return (
    <section className="py-16 md:py-20 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}dd 100%)` }}>
      <div className="container mx-auto px-4 relative z-10 text-center max-w-3xl">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Find Your Dentist?</h2>
        <p className="text-lg text-white/90 mb-8">Search by treatment or city and compare practices in seconds.</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/cities" className="px-8 py-4 bg-white rounded-full font-bold hover:scale-105 transition-transform" style={{ color: primaryColor }}>
            Browse cities
          </Link>
          <Link href="/treatments" className="px-8 py-4 rounded-full font-bold text-white border-2 border-white/70 hover:bg-white/10 transition-colors">
            Browse treatments
          </Link>
        </div>
      </div>
    </section>
  );
}
