import { getCities } from '@/app/lib/database';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'For practices: update your listing | Best Dental',
  description: 'Practice owners and decision-makers can find their listing and confirm their details, free.',
  alternates: { canonical: '/update-listing' },
};

export default async function UpdateIndex() {
  const cities = (await getCities(5000)).filter((c) => c.listingCount > 0).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className="bd bd-page">
      <div className="w n">
        <div className="crumb"><Link href="/">Home</Link> / For practices</div>
        <h1>Update your practice listing, free</h1>
        <p className="lede">We encourage practice owners and decision makers to confirm their details. Open your city, find your practice and choose &quot;Claim this listing&quot;.</p>
        <div className="box">
          <h2>Find your city</h2>
          <div className="links">{cities.map((c) => <Link key={c.slug} href={`/cities/${c.slug}`}>{c.name} ({c.listingCount})</Link>)}</div>
        </div>
      </div>
    </div>
  );
}
