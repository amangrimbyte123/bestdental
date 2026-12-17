import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Page not found | Best Dental', robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <div className="bd bd-page">
      <div className="w n">
        <h1>Page not found</h1>
        <p className="lede">The page you are looking for does not exist or has moved.</p>
        <p><Link className="btn" href="/cities">Browse cities</Link>{' '}<Link className="btn o" href="/">Go to the home page</Link></p>
      </div>
    </div>
  );
}
