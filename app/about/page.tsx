import { getBasicInfo, getStats } from '../lib/database';
import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';

export const revalidate = false;

export async function generateMetadata(): Promise<Metadata> {
  const basicInfo = await getBasicInfo();
  return {
    title: `About | ${basicInfo?.siteName || 'BestDental'}`,
    description: 'BestDental is a free directory of dental practices across the United States — reviews, hours and services in one place.',
    alternates: { canonical: '/about' },
  };
}

export default async function AboutPage() {
  const [basicInfo, stats] = await Promise.all([getBasicInfo(), getStats()]);
  const siteName = basicInfo?.siteName || 'BestDental';
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';
  const aboutImage = basicInfo?.aboutImage || basicInfo?.bannerImage || '';

  const statCards = [
    { number: Number(stats.listingCount || 0).toLocaleString(), label: 'Dental practices' },
    { number: Number(stats.cityCount || 0).toLocaleString(), label: 'Cities covered' },
    { number: `${stats.stateCount || 0}`, label: 'States' },
    { number: `${stats.avgRating || '—'}★`, label: 'Average rating' },
  ];

  return (
    <div className="min-h-screen bg-white">
      <section className="relative overflow-hidden pt-[128px] pb-20 text-white text-center" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}dd 50%, ${secondaryColor})` }}>
        {aboutImage && (
          <>
            <Image src={aboutImage} alt="" fill sizes="100vw" className="object-cover" unoptimized />
            <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${primaryColor}f2, ${primaryColor}e0 50%, ${secondaryColor}e6)` }} />
          </>
        )}
        <div className="container mx-auto px-4 max-w-3xl relative z-10">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">About {siteName}</h1>
          <p className="text-xl text-white/90">A free, no-nonsense directory for finding a dentist in the United States.</p>
        </div>
      </section>

      <section className="py-14 -mt-10">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {statCards.map((s) => (
              <div key={s.label} className="text-center p-6 rounded-2xl bg-white shadow-lg border border-gray-100">
                <div className="text-2xl md:text-3xl font-bold mb-1" style={{ color: primaryColor }}>{s.number}</div>
                <div className="text-gray-600 text-sm">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 bg-gray-50">
        <div className="container mx-auto px-4 max-w-3xl prose prose-lg">
          <h2 className="text-3xl font-bold text-black mb-4">What we do</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            {siteName} collects publicly available information about dental practices — name, address, phone,
            website, Google rating and opening hours — and organizes it so you can find and compare dentists
            by treatment, city and state. Coverage is strongest in California and other large states, and grows
            each time the directory is refreshed.
          </p>
          <p className="text-gray-700 leading-relaxed mb-4">
            We are a directory, not a booking platform or a dental practice. We don&apos;t take appointments,
            charge patients, or accept payment from practices for placement. When you find a practice you like,
            you contact it directly.
          </p>
          <h2 className="text-3xl font-bold text-black mb-4 mt-10">Accuracy</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Listing data is aggregated from third-party sources and can be incomplete or out of date. Always
            confirm hours, services, insurance and availability with the practice before you visit. If you spot
            an error, email us and we&apos;ll review it.
          </p>
        </div>
      </section>

      <section className="py-16 text-center">
        <div className="container mx-auto px-4 max-w-2xl">
          <h2 className="text-3xl font-bold text-black mb-4">Find a dentist now</h2>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/cities" className="px-8 py-4 rounded-full font-semibold text-white" style={{ backgroundColor: primaryColor }}>Browse cities</Link>
            <Link href="/contact" className="px-8 py-4 rounded-full font-semibold text-white" style={{ backgroundColor: secondaryColor }}>Contact us</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
