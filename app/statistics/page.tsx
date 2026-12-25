import { Fragment } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { computeStats, pct } from '@/app/lib/stats';
import { getSiteUrl } from '@/app/lib/site';
import { getBasicInfo } from '@/app/lib/database';
import JsonLd, { breadcrumbList } from '@/app/components/JsonLd';
import ShowMore from '@/app/components/bd/ShowMore';

export const revalidate = false;
export const metadata: Metadata = {
  title: 'California Dental Statistics | Best Dental',
  description: 'Practices, ratings, review counts and Saturday opening by California city, with a free CSV download.',
  alternates: { canonical: '/statistics' },
};

export default async function Statistics() {
  const [s, siteUrl, info] = await Promise.all([computeStats(), getSiteUrl(), getBasicInfo()]);
  return (
    <div className="bd bd-page">
      <JsonLd data={breadcrumbList([{ name: 'Home', url: `${siteUrl}/` }, { name: 'Statistics', url: `${siteUrl}/statistics` }])} />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'Dataset',
        name: 'California dental practice statistics',
        description: 'Number of dental practices, average rating, review counts and Saturday opening by California city.',
        url: `${siteUrl}/statistics`,
        creator: { '@type': 'Organization', name: info?.siteName || 'Best Dental' },
        spatialCoverage: 'California, United States',
        distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${siteUrl}/statistics/csv` }],
      }} />
      <div className="w">
        <div className="crumb"><Link href="/">Home</Link> / Statistics</div>
        <h1>California dental statistics</h1>
        <p className="lede">{s.n} dental practices in {s.citiesWithPractices} California {s.citiesWithPractices === 1 ? 'city' : 'cities'}, with {s.reviews.toLocaleString('en-US')} Google reviews and an average rating of {s.avg.toFixed(1)}. Use the figures freely and link back to this page.</p>
        <div className="chips">
          <div className="chip"><b>{s.n}</b><span>Practices</span></div>
          <div className="chip"><b>{s.citiesWithPractices}</b><span>Cities covered</span></div>
          <div className="chip"><b>{s.avg.toFixed(1)}</b><span>Avg Google rating</span></div>
          <div className="chip"><b>{pct(s.sat, s.n)}%</b><span>Open Saturdays</span></div>
          <div className="chip"><b>{s.reviews.toLocaleString('en-US')}</b><span>Google reviews</span></div>
        </div>
        <p><a className="btn" href="/statistics/csv" download>Download the data (CSV)</a></p>

        <div className="box">
          <h2>Practices by city</h2>
          <ShowMore as="rows" step={10} label="Load more cities"
            head={<thead><tr><th>City</th><th className="num">Practices</th><th className="num">Avg rating</th><th className="num">Google reviews</th><th className="num">Open Saturday</th></tr></thead>}
            items={s.rows.map((r) => (
                <Fragment key={r.slug}>
                  <td><Link href={`/cities/${r.slug}`}>{r.name}</Link></td>
                  <td className="num">{r.n}</td>
                  <td className="num">{r.avg.toFixed(1)}</td>
                  <td className="num">{r.reviews.toLocaleString('en-US')}</td>
                  <td className="num">{r.sat} of {r.n}</td>
                </Fragment>
            ))}
          />
        </div>

        <div className="box">
          <h2>How ratings are spread</h2>
          <table>
            <thead><tr><th>Google rating</th><th className="num">Practices</th><th className="num">Share</th></tr></thead>
            <tbody>
              <tr><td>4.5 or higher</td><td className="num">{s.top45}</td><td className="num">{pct(s.top45, s.rated)}%</td></tr>
              <tr><td>4.0 to 4.4</td><td className="num">{s.mid}</td><td className="num">{pct(s.mid, s.rated)}%</td></tr>
              <tr><td>Below 4.0</td><td className="num">{s.low}</td><td className="num">{pct(s.low, s.rated)}%</td></tr>
            </tbody>
          </table>
        </div>

        <div className="box">
          <h2>Most reviewed practices</h2>
          <table>
            <thead><tr><th>Practice</th><th>City</th><th className="num">Rating</th><th className="num">Google reviews</th></tr></thead>
            <tbody>
              {s.mostReviewed.map((l) => (
                <tr key={l.slug}>
                  <td><Link href={`/dentist/${l.slug}`}>{l.title}</Link></td>
                  <td>{l.city}</td>
                  <td className="num">{l.rating ? l.rating.toFixed(1) : ''}</td>
                  <td className="num">{(l.ratingCount || 0).toLocaleString('en-US')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="fine">Figures cover the practices listed on this site only, not every dentist in California. See the <Link href="/methodology">methodology</Link>.</p>
      </div>
    </div>
  );
}
