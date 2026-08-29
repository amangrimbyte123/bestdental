'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import type { BasicInfo } from '../lib/database';
import { pushRecentSearch } from '../lib/recent-searches';

interface HeroCity { name: string; slug: string; state: string }
interface HeroTopic { topic: string; slug: string }

interface HeroSectionProps {
  basicInfo: Partial<BasicInfo>;
  cities: HeroCity[];
  topics: HeroTopic[];
  stats?: { listingCount?: number; cityCount?: number; stateCount?: number };
}

export default function HeroSection({ basicInfo, cities, topics, stats }: HeroSectionProps) {
  const router = useRouter();
  const primaryColor = basicInfo.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo.secondaryColor || '#F4A259';
  const siteName = basicInfo.siteName || 'BestDental';
  const tagline = basicInfo.tagline || 'Find a trusted dentist near you';
  const defaultState = basicInfo.defaultState || 'California';
  const bannerImage = basicInfo.bannerImage || '';
  const bannerAlt = basicInfo.bannerAlt || `${siteName} — ${tagline}`;

  const [treatment, setTreatment] = useState(topics[0]?.slug || '');
  const [city, setCity] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedCity = cities.find((c) => c.slug === city);
    const selectedTopic = topics.find((t) => t.slug === treatment);

    if (city && selectedCity) {
      // The city page lists every practice in the city; label it for what it shows.
      pushRecentSearch({
        label: `Dentists in ${selectedCity.name}, ${selectedCity.state}`,
        href: `/cities/${city}`,
      });
      router.push(`/cities/${city}`);
    } else if (treatment && selectedTopic) {
      pushRecentSearch({ label: selectedTopic.topic, href: `/${treatment}` });
      router.push(`/${treatment}`);
    } else {
      router.push('/cities');
    }
  };

  return (
    <section
      className="relative min-h-[560px] md:min-h-[620px] flex items-center overflow-hidden pt-[72px]"
      style={{ background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}dd 45%, ${secondaryColor}dd 100%)` }}
    >
      {bannerImage && (
        <div className="absolute inset-0">
          <Image src={bannerImage} alt={bannerAlt} fill priority sizes="100vw" className="object-cover" unoptimized />
          <div
            className="absolute inset-0"
            style={{ background: `linear-gradient(135deg, ${primaryColor}f2 0%, ${primaryColor}e6 45%, ${secondaryColor}e6 100%)` }}
          />
        </div>
      )}

      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-white/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10 py-12">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div className="text-center md:text-left space-y-6">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md border border-white/30 text-xs font-bold text-white" style={{ backgroundColor: `${secondaryColor}44` }}>
              Trusted dentist directory · {defaultState} &amp; nationwide
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-tight">{siteName}</h1>
            <p className="text-lg md:text-xl text-white/95 font-medium max-w-lg md:max-w-none">{tagline}</p>
            <p className="text-base text-white/90 max-w-lg md:max-w-none">
              Compare {stats?.listingCount?.toLocaleString() || 'thousands of'} dental practices across {stats?.stateCount || 30}+ states — reviews, hours, services and direct contact.
            </p>
            <div className="flex flex-wrap gap-6 pt-4 border-t border-white/20 justify-center md:justify-start">
              <Stat value={stats?.listingCount?.toLocaleString() || '—'} label="Practices listed" />
              <Stat value={stats?.cityCount?.toLocaleString() || '—'} label="Cities covered" />
              <Stat value={`${stats?.stateCount || '—'}`} label="States" />
            </div>
          </div>

          <div className="w-full">
            <form onSubmit={submit} className="bg-white rounded-3xl shadow-2xl p-8 md:p-10 border border-gray-100">
              <h2 className="text-2xl font-bold mb-6" style={{ color: primaryColor }}>Find a dentist now</h2>
              <div className="space-y-4">
                <div>
                  <label htmlFor="treatment" className="block text-sm font-semibold mb-2" style={{ color: primaryColor }}>Treatment</label>
                  <select id="treatment" value={treatment} onChange={(e) => setTreatment(e.target.value)} className="w-full px-4 py-3.5 rounded-xl text-gray-800 bg-gray-50 border-2 border-gray-200 focus:outline-none focus:border-gray-400 font-medium">
                    {topics.map((t) => (
                      <option key={t.slug} value={t.slug}>{t.topic}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="city" className="block text-sm font-semibold mb-2" style={{ color: primaryColor }}>City (optional)</label>
                  <select id="city" value={city} onChange={(e) => setCity(e.target.value)} className="w-full px-4 py-3.5 rounded-xl text-gray-800 bg-gray-50 border-2 border-gray-200 focus:outline-none focus:border-gray-400 font-medium">
                    <option value="">Anywhere in the US</option>
                    {cities.map((c) => (
                      <option key={c.slug} value={c.slug}>{c.name}, {c.state}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="w-full py-4 rounded-xl font-bold text-white shadow-xl hover:shadow-2xl transform hover:scale-[1.02] transition-all" style={{ backgroundColor: secondaryColor }}>
                  Search dentists
                </button>
              </div>
              <p className="mt-5 text-center text-xs text-gray-500">Free to use · Aggregated from public sources</p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center md:text-left">
      <div className="text-2xl md:text-3xl font-black text-white">{value}</div>
      <div className="text-xs text-white/80 font-medium uppercase tracking-wider">{label}</div>
    </div>
  );
}
