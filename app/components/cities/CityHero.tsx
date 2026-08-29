import type { City } from '@/app/lib/database';

export default function CityHero({ city, primaryColor }: { city: City; primaryColor: string }) {
  return (
    <section className="relative pt-[112px] pb-14 overflow-hidden" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)` }}>
      <div className="container mx-auto px-4">
        <div className="max-w-4xl">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-3">{city.h1Title}</h1>
          <p className="text-lg text-white/90 max-w-2xl">{city.introText}</p>
        </div>
      </div>
    </section>
  );
}
