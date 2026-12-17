import Link from 'next/link';
import type { Metadata } from 'next';
import { getCities } from '../lib/database';

export const revalidate = false;
export const metadata: Metadata = {
  title: 'Find a Dentist by City | Best Dental',
  description: 'Browse dentists by city across California. Compare ratings, hours and services for practices near you.',
  alternates: { canonical: '/cities' },
};

export default async function CitiesPage() {
  const cities = await getCities(5000);
  const withList = cities.filter((c) => c.listingCount > 0).sort((a, b) => b.listingCount - a.listingCount || a.name.localeCompare(b.name));
  const rest = cities.filter((c) => c.listingCount === 0).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className="bd bd-page">
      <div className="w">
        <div className="crumb"><Link href="/">Home</Link> / Cities</div>
        <h1>Find a dentist by city</h1>
        <p className="lede">{withList.length} California {withList.length === 1 ? 'city has' : 'cities have'} practices listed so far, and we are adding more.</p>
        <section className="sec">
          <h2>Cities with practices</h2>
          <div className="idx">
            {withList.map((c) => <Link key={c.slug} href={`/cities/${c.slug}`}>{c.name}<span>{c.listingCount} {c.listingCount === 1 ? 'practice' : 'practices'}</span></Link>)}
          </div>
        </section>
        {rest.length > 0 && (
          <section className="sec">
            <h2>More California cities</h2>
            <p className="fine">Practices in these cities are coming soon.</p>
            <div className="pills">{rest.map((c) => <Link key={c.slug} href={`/cities/${c.slug}`}>{c.name}</Link>)}</div>
          </section>
        )}
      </div>
    </div>
  );
}
