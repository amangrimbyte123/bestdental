import Link from 'next/link';
import type { Metadata } from 'next';
import { getServices } from '@/app/lib/database';

export const revalidate = false;
export const metadata: Metadata = {
  title: 'Dental Services in California | Best Dental',
  description: 'Compare California dentists by service: dental implants, All-on-4, cosmetic dentistry, veneers, Invisalign, emergency care, dentures and smile makeovers.',
  alternates: { canonical: '/services' },
};

export default async function ServicesPage() {
  const services = await getServices();
  return (
    <div className="bd bd-page">
      <div className="w">
        <div className="crumb"><Link href="/">Home</Link> / Services</div>
        <h1>Dental services in California</h1>
        <p className="lede">Compare dentists for {services.length} common treatments.</p>
        <div className="stack">
          {services.map((s) => (
            <div className="box" key={s.slug}>
              <h2><Link href={`/services/${s.slug}`}>{s.name}</Link></h2>
              <p>{s.description}</p>
              <p className="kv"><b>{s.listingCount > 0 ? `${s.listingCount} ${s.listingCount === 1 ? 'practice' : 'practices'}` : 'Practices coming soon'}</b></p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
