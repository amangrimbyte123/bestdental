import Link from 'next/link';
import type { Metadata } from 'next';
import { computeStats } from '../lib/stats';

export const revalidate = false;
export const metadata: Metadata = {
  title: 'About | Best Dental',
  description: 'Best Dental is a free directory of dental practices across California: reviews, hours and services in one place.',
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  const s = await computeStats();
  return (
    <div className="bd bd-page">
      <div className="w n">
        <div className="crumb"><Link href="/">Home</Link> / About</div>
        <h1>About Best Dental</h1>
        <p className="lede">A free, no-nonsense directory for finding a dentist in California.</p>
        <div className="chips">
          <div className="chip"><b>{s.n}</b><span>Practices</span></div>
          <div className="chip"><b>{s.citiesWithPractices}</b><span>Cities covered</span></div>
          <div className="chip"><b>{s.avg.toFixed(1)}</b><span>Avg Google rating</span></div>
        </div>
        <div className="prose">
          <h2>What we do</h2>
          <p>Best Dental collects publicly available information about dental practices, such as name, address, phone number, website, Google rating and opening hours. We organize it so you can compare dentists by city and treatment.</p>
          <p>We are a directory, not a booking platform or a dental practice. We do not take appointments or charge patients, and no practice can pay for a higher place in the ranking. When you find a practice you like, you contact it directly.</p>
          <h2>How we rank</h2>
          <p>Practices are ranked by rating, adjusted for the number of reviews. Read the <Link href="/methodology">methodology</Link> for the details.</p>
          <h2>Accuracy</h2>
          <p>Listings can be incomplete or out of date. Confirm hours, services, insurance and availability with the practice before you visit. If something on a page is wrong, <Link href="/report-correction">report a correction</Link> and we will review it.</p>
          <h2>For practices</h2>
          <p>Owners and licensed dentists can confirm the details on their page, free. <Link href="/update-listing">Update your listing</Link>.</p>
        </div>
        <p><Link className="btn" href="/cities">Browse cities</Link>{' '}<Link className="btn o" href="/contact">Contact us</Link></p>
      </div>
    </div>
  );
}
