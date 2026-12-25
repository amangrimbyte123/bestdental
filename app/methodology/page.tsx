import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Methodology | Best Dental', description: 'How practices are ranked on Best Dental.', alternates: { canonical: '/methodology' } };

export default function Methodology() {
  return (
    <div className="bd bd-page">
      <div className="w n">
        <div className="crumb"><Link href="/">Home</Link> / Methodology</div>
        <h1>How practices are ranked</h1>
        <div className="box">
          <p>Practices are ranked by their patient rating, adjusted for the number of reviews behind it. A practice with 5.0 stars from 3 reviews does not outrank one with 4.9 stars from 900 reviews.</p>
          <p>No practice can pay to rank higher. A paid Featured slot, when offered, is labeled and sits outside the ranked list.</p>
          <p>The 'Verified details' tag means we hold the practice's website and opening hours. It does not mean the owner has confirmed the page. Owner verified pages will carry a separate label.</p>
          <p>Where we do not have a fact, such as accepted insurance, we say so instead of guessing. If something on a page is wrong, <Link href="/report-correction">report a correction</Link>.</p>
        </div>
      </div>
    </div>
  );
}
