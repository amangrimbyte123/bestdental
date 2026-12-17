import Link from 'next/link';
import type { Metadata } from 'next';
import { guides } from '@/app/lib/guides';
import { getSiteUrl } from '@/app/lib/site';
import JsonLd, { breadcrumbList } from '@/app/components/JsonLd';

export const revalidate = false;
export const metadata: Metadata = {
  title: 'Dental Guides | Best Dental',
  description: 'Plain-English guides to choosing a dentist, questions to ask before booking, emergency dental visits and dental insurance.',
  alternates: { canonical: '/guides' },
};

export default async function GuidesIndex() {
  const siteUrl = await getSiteUrl();
  return (
    <div className="bd bd-page">
      <JsonLd data={breadcrumbList([{ name: 'Home', url: `${siteUrl}/` }, { name: 'Guides', url: `${siteUrl}/guides` }])} />
      <div className="w n">
        <div className="crumb"><Link href="/">Home</Link> / Guides</div>
        <h1>Dental guides</h1>
        <p className="lede">Short, plain-English guides for choosing a dentist and getting ready for a visit.</p>
        <div className="stack">
          {guides.map((g) => (
            <div className="box" key={g.slug}>
              <h2><Link href={`/guides/${g.slug}`}>{g.title}</Link></h2>
              <p>{g.summary}</p>
              <Link className="btn o" href={`/guides/${g.slug}`}>Read the guide</Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
