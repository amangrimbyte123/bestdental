import Link from 'next/link';
import { getServices } from './lib/database';
import { getSiteUrl } from './lib/site';
import { computeStats } from './lib/stats';
import { guides } from './lib/guides';
import JsonLd from './components/JsonLd';
import HomeSearch from './components/bd/HomeSearch';
import ShowMore from '@/app/components/bd/ShowMore';

export const revalidate = false;

const FAQ: [string, string][] = [
  ['Is Best Dental free to use?', 'Yes. Browsing, comparing and contacting practices costs nothing. We are a directory, not a dental practice or an insurer.'],
  ['Can I book an appointment here?', 'Not yet. Call a practice from its page, or use "Get matched with a dentist" on a city page and up to three practices in your area will contact you.'],
  ['How are practices ranked?', 'By Google rating, adjusted for the number of reviews behind it. No practice can pay to rank higher. The methodology page has the details.'],
  ['Does a practice accept my insurance?', 'We do not list accepted insurance plans yet. Call the practice and ask before you book.'],
];

export default async function Home() {
  const [s, services, siteUrl] = await Promise.all([computeStats(), getServices(), getSiteUrl()]);
  const chips = s.rows.slice(0, 6);
  return (
    <div className="bd bd-page">
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Best Dental', url: `${siteUrl}/` }} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
      <div className="w">
        <h1>Find a dentist in California</h1>
        <p className="lede">Compare {s.n} dental practices in {s.citiesWithPractices} California cities by rating, reviews, opening hours and services.</p>
        <HomeSearch />
        <div className="pills">{chips.map((c) => <Link key={c.slug} href={`/cities/${c.slug}`}>{c.name}</Link>)}</div>

        <div className="chips">
          <div className="chip"><b>{s.n}</b><span>Practices</span></div>
          <div className="chip"><b>{s.citiesWithPractices}</b><span>Cities covered</span></div>
          <div className="chip"><b>{s.reviews.toLocaleString('en-US')}</b><span>Google reviews</span></div>
          <div className="chip"><b>{s.avg.toFixed(1)}</b><span>Avg Google rating</span></div>
        </div>

        <section className="sec">
          <h2>Find a dentist by treatment</h2>
          <div className="idx">
            {services.map((x) => <Link key={x.slug} href={`/services/${x.slug}`}>{x.name}<span>{x.listingCount} {x.listingCount === 1 ? 'practice' : 'practices'}</span></Link>)}
          </div>
        </section>

        <section className="sec">
          <h2>Find a dentist by city</h2>
          <ShowMore as="links" className="idx" step={12} label="Load more cities" items={s.rows.map((c) => <Link key={c.slug} href={`/cities/${c.slug}`}>{c.name}<span>{c.n} {c.n === 1 ? 'practice' : 'practices'}</span></Link>)} />
          <p className="fine"><Link href="/cities">Browse all {s.citiesTotal} California cities</Link>. We are adding practices to more of them.</p>
        </section>

        <section className="sec">
          <h2>Most reviewed practices</h2>
          <div className="box">
            <table>
              <thead><tr><th>Practice</th><th>City</th><th className="num">Rating</th><th className="num">Google reviews</th></tr></thead>
              <tbody>
                {s.mostReviewed.slice(0, 6).map((l) => (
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
        </section>

        <section className="sec">
          <h2>How it works</h2>
          <div className="steps">
            <div><b>1</b>Search by city, treatment or practice name.</div>
            <div><b>2</b>Compare ratings, review counts, opening hours and services.</div>
            <div><b>3</b>Call the practice, or ask us to match you with up to three.</div>
          </div>
        </section>

        <section className="sec">
          <h2>Dental guides</h2>
          <div className="box">
            <div className="links">{guides.map((g) => <Link key={g.slug} href={`/guides/${g.slug}`}>{g.title}</Link>)}</div>
          </div>
        </section>

        <section className="sec">
          <h2>Common questions</h2>
          <div className="box qa">
            {FAQ.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
          </div>
        </section>

        <div className="claimbar">
          <div><b>Run a dental practice?</b><br /><span style={{ fontSize: 14 }}>Owners and licensed dentists can confirm their details here, free.</span></div>
          <Link className="btn o" href="/update-listing">Update your listing</Link>
        </div>
      </div>
    </div>
  );
}
