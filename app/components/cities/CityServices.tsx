import Link from 'next/link';
import type { City, Service, ServiceLink } from '@/app/lib/database';

/** Service + general keyword pages from the CSV plan that target this city. */
export default function CityServices({ city, services, links, primaryColor }: { city: City; services: Service[]; links: ServiceLink[]; primaryColor: string }) {
  if (!links.length) return null;

  const groups = [
    ...services.map((s) => ({ key: s.slug, title: s.name, href: `/services/${s.slug}`, items: links.filter((l) => l.service === s.slug) })),
    { key: 'general', title: 'Find a Dentist', href: null, items: links.filter((l) => !l.service) },
  ].filter((g) => g.items.length);

  return (
    <section className="mb-12">
      <h2 className="text-2xl font-bold text-black mb-2">Dental Services in {city.name}</h2>
      <p className="text-gray-600 mb-6">Browse {city.name} dentists by treatment, availability and payment options.</p>
      <div className="grid gap-6 md:grid-cols-2">
        {groups.map((g) => (
          <div key={g.key} className="rounded-xl border border-gray-200 p-5">
            <h3 className="text-lg font-semibold text-black mb-3">
              {g.href ? <Link href={g.href} className="hover:underline">{g.title}</Link> : g.title}
            </h3>
            <div className="flex flex-wrap gap-2">
              {g.items.map((l) => (
                <Link key={l.slug} href={`/${l.slug}`} className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm hover:border-gray-400 transition-colors" style={{ color: primaryColor }}>
                  {l.name}
                  {l.listingCount > 0 && <span className="text-gray-400"> ({l.listingCount})</span>}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
