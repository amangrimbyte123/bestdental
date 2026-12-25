import { getListingBySlug, getListings, getBasicInfo, getCityBySlug } from '@/app/lib/database';
import { openingHoursSchema } from '@/app/lib/format';
import { getSiteUrl } from '@/app/lib/site';
import { rankedCity, cityStats, rankIn, completeness, hoursOf, daysOpen, opensSaturday, weekendLine, typeList, lc, listJoin, plural, digits, domainOf, cleanUrl } from '@/app/lib/directory';
import JsonLd, { breadcrumbList } from '@/app/components/JsonLd';
import ServicesBlock from '@/app/components/bd/ServicesBlock';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { VerifiedTag } from '@/app/components/bd/ListingCard';
import type { Metadata } from 'next';

export const dynamicParams = false;
export const revalidate = false;

interface PageProps { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const listings = await getListings(100000);
  return listings.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const l = await getListingBySlug(slug);
  const info = await getBasicInfo();
  if (!l) return { title: 'Page not found' };
  const where = l.city || '';
  return {
    title: `${l.title}${where ? `, ${where}` : ''}: Reviews, Hours & Phone | ${info?.siteName || 'Best Dental'}`,
    description: `${l.title} is a dental practice${where ? ` in ${where}` : ''}.${l.rating ? ` Rated ${l.rating.toFixed(1)} from ${(l.ratingCount || 0).toLocaleString('en-US')} Google reviews.` : ''} See hours, services, phone number and how it compares.`,
    alternates: { canonical: `/dentist/${l.slug}` },
    openGraph: { title: l.title, description: l.address || '', images: l.thumbnail ? [l.thumbnail] : [] },
  };
}

export default async function DentistPage({ params }: PageProps) {
  const { slug } = await params;
  const l = await getListingBySlug(slug);
  if (!l) notFound();
  const siteUrl = await getSiteUrl();
  const city = l.citySlug ? await getCityBySlug(l.citySlug) : null;
  const list = l.citySlug ? await rankedCity(l.citySlug) : [l];
  const s = cityStats(list);
  const rank = rankIn(list, l);
  const others = list.filter((x) => x.slug !== l.slug);
  const moreReviews = others.filter((x) => (x.ratingCount || 0) < (l.ratingCount || 0)).length;
  const hours = hoursOf(l);
  const otherSat = others.filter(opensSaturday).length;
  const types = typeList(l);
  const comp = completeness(l);
  const done = comp.filter(([, ok]) => ok).length;
  const street = (l.address || '').split(',')[0];
  const reviewsTxt = (l.ratingCount || 0).toLocaleString('en-US');
  const near = others.slice(0, 5);

  const summary = [
    `${l.title} is a dental practice${l.city ? ` in ${l.city}` : ''}${street ? ` at ${street}` : ''}${l.rating ? `, with ${reviewsTxt} Google reviews and a ${l.rating.toFixed(1)} star average` : ''}${l.rating && s.n > 1 ? `, the city average being ${s.avg.toFixed(1)}` : ''}.`,
    l.rating && others.length ? `It has more reviews than ${moreReviews} of the other ${others.length} ${plural(others.length, 'practice', 'practices')} we list.` : '',
    types.length ? `It is listed under ${listJoin(types.map(lc))}.` : '',
    weekendLine(l),
  ].filter(Boolean).join(' ');

  const faq: [string, string][] = [];
  if (hours) {
    const open = hours.filter(([, t]) => !/^closed$/i.test(t.trim()));
    faq.push([`What are ${l.title}'s opening hours?`, `${open.map(([d, t]) => `${d.slice(0, 3)} ${t.replace(/\s*[–—-]\s*/g, ' to ')}`).join('; ')}. ${weekendLine(l)}`]);
    faq.push([`Is ${l.title} open on Saturday?`, opensSaturday(l) ? 'Yes, it is open on Saturday. Check the hours above for the times.' : `No, it is closed on Saturday.${otherSat === 1 ? ` Another practice in ${l.city} is open on Saturdays.` : otherSat > 1 ? ` Other practices in ${l.city} are open on Saturdays.` : ''}`]);
  }
  if (types.length) faq.push([`What does ${l.title} treat?`, `It is listed under ${listJoin(types.map(lc))}.`]);
  if (l.rating) faq.push([`How many reviews does ${l.title} have?`, `${reviewsTxt} Google reviews, averaging ${l.rating.toFixed(1)} stars.${others.length ? ` That is more reviews than ${moreReviews} of the other ${others.length} ${plural(others.length, 'practice', 'practices')} we list.` : ''}`]);
  faq.push([`Does ${l.title} accept my insurance?`, `We have not confirmed accepted plans yet.${l.phone ? ` Call ${l.phone} and ask before booking.` : ' Contact the practice and ask before booking.'}`]);

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org', '@type': 'Dentist', name: l.title, url: `${siteUrl}/dentist/${l.slug}`,
    ...(l.website ? { sameAs: cleanUrl(l.website) } : {}),
    ...(l.phone ? { telephone: l.phone } : {}),
    ...(l.thumbnail ? { image: l.thumbnail } : {}),
    ...(l.address ? { address: { '@type': 'PostalAddress', streetAddress: l.address, addressLocality: l.city || undefined, addressRegion: l.state || undefined, postalCode: l.zip || undefined, addressCountry: 'US' } } : {}),
    ...(l.latitude != null && l.longitude != null ? { geo: { '@type': 'GeoCoordinates', latitude: l.latitude, longitude: l.longitude } } : {}),
    ...(l.rating && l.ratingCount ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: l.rating, reviewCount: l.ratingCount } } : {}),
    ...(openingHoursSchema(l.openingHours) ? { openingHoursSpecification: openingHoursSchema(l.openingHours) } : {}),
  };
  const faqSchema = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };

  return (
    <div className="bd bd-page">
      <JsonLd data={schema} />
      <JsonLd data={faqSchema} />
      <JsonLd data={breadcrumbList([
        { name: 'Home', url: `${siteUrl}/` }, { name: 'Cities', url: `${siteUrl}/cities` },
        ...(city ? [{ name: city.name, url: `${siteUrl}/cities/${city.slug}` }] : []),
        { name: l.title, url: `${siteUrl}/dentist/${l.slug}` },
      ])} />
      <div className="w">
        <div className="crumb"><Link href="/">Home</Link> / {city ? <Link href={`/cities/${city.slug}`}>{city.name}</Link> : 'Dentists'} / {l.title}</div>
        <h1>{l.title}{l.city ? `, ${l.city}` : ''}: Reviews, Hours &amp; Phone</h1>
        <div className="kv">{l.address}{s.n > 1 ? ` · Ranked #${rank} of ${s.n} in ${l.city}` : ''} <VerifiedTag l={l} /></div>

        <div className="grid">
          <main>
            {l.thumbnail && /* eslint-disable-next-line @next/next/no-img-element */ <img src={l.thumbnail} alt={`${l.title}`} style={{ width: '100%', maxHeight: 300, objectFit: 'cover', display: 'block' }} width={900} height={300} />}
            <div className="chips">
              {l.rating ? <div className="chip"><b>{l.rating.toFixed(1)}</b><span>Google rating</span></div> : null}
              {l.rating ? <div className="chip"><b>{reviewsTxt}</b><span>Google reviews</span></div> : null}
              {s.n > 1 ? <div className="chip"><b>#{rank} of {s.n}</b><span>In {l.city}</span></div> : null}
              {hours ? <div className="chip"><b>{daysOpen(l)} {plural(daysOpen(l), 'day', 'days')}</b><span>Open per week</span></div> : null}
            </div>

            <div className="box">
              <h2>Our summary</h2>
              <p>{summary}</p>
              <p className="fine">Written from public data.</p>
            </div>

            <div className="box">
              <h2>{hours ? 'Hours, address and phone' : 'Address and phone'}</h2>
              <table className="kvt"><tbody>
                {l.address && <tr><td>Address</td><td>{l.address}</td></tr>}
                {l.phone && <tr><td>Phone</td><td><a href={`tel:${digits(l.phone)}`}>{l.phone}</a></td></tr>}
                {l.website && <tr><td>Website</td><td><a href={cleanUrl(l.website)} rel="nofollow noopener" target="_blank">{domainOf(l.website)}</a></td></tr>}
              </tbody></table>
              {hours && <table className="kvt" style={{ marginTop: 14 }}><tbody>{hours.map(([d, t]) => <tr key={d}><td>{d}</td><td>{t}</td></tr>)}</tbody></table>}
              <p className="fine">Confirm by phone before visiting.</p>
            </div>

            {await ServicesBlock({ l })}

            {near.length > 0 && (
              <div className="box">
                <h2>How {l.title} compares in {l.city}</h2>
                <table>
                  <thead><tr><th>Practice</th><th>Rating</th><th>Reviews</th><th>Saturday</th></tr></thead>
                  <tbody>
                    <tr className="me"><td><b>{l.title}</b></td><td>{l.rating?.toFixed(1)}</td><td>{reviewsTxt}</td><td>{opensSaturday(l) ? 'Yes' : 'No'}</td></tr>
                    {near.map((x) => <tr key={x.slug}><td><Link href={`/dentist/${x.slug}`}>{x.title}</Link></td><td>{x.rating?.toFixed(1)}</td><td>{(x.ratingCount || 0).toLocaleString('en-US')}</td><td>{opensSaturday(x) ? 'Yes' : 'No'}</td></tr>)}
                  </tbody>
                </table>
              </div>
            )}

            <div className="box qa">
              <h2>Common questions</h2>
              {faq.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
            </div>
          </main>

          <aside className="stack">
            <div className="side">
              <h3>Book or ask a question</h3>
              <p className="s">Call {l.title} directly, or let us match you with {others.length >= 2 ? 'up to 3 local practices' : 'a local practice'}.</p>
              {l.phone && <a className="btn full" href={`tel:${digits(l.phone)}`}>Call {l.phone}</a>}
              {l.phone && <br />}
              {city && <Link className="btn o full" href={`/cities/${city.slug}#match`}>Get matched with a dentist</Link>}
              {l.address && <p className="fine">Directions: <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${l.title} ${l.address}`)}`} rel="nofollow noopener" target="_blank">{l.address}</a></p>}
            </div>
            <div className="box">
              <b>See something wrong?</b>
              <p className="fine"><Link href={`/report-correction/${l.slug}`}>Report a correction</Link></p>
            </div>
            <div className="box">
              <b>Do you run this practice?</b>
              <p className="fine">Owners and licensed dentists can confirm insurance, services and photos on this page, free.</p>
              <Link className="btn full" href={`/update-listing/${l.slug}`}>Claim this listing</Link>
            </div>
            <div className="box">
              <b>Profile completeness</b>
              <div className="meter"><i style={{ width: `${Math.floor((done * 100) / comp.length)}%` }} /></div>
              <span className="fine">{done} of {comp.length} facts confirmed</span>
              <table className="kvt" style={{ marginTop: 10 }}><tbody>
                {comp.map(([k, ok]) => <tr key={k}><td>{k}</td><td>{ok ? <span className="ok">Confirmed</span> : <span className="nl">Not listed</span>}</td></tr>)}
              </tbody></table>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
