import { getCityBySlug, getCities, getCitiesByStateSlug, getServiceLinks } from '@/app/lib/database';
import { getSiteUrl } from '@/app/lib/site';
import { rankedCity, cityStats, plural, stateCode, digits, opensSaturday, hoursOf, typeList, domainOf } from '@/app/lib/directory';
import JsonLd, { breadcrumbList, itemList } from '@/app/components/JsonLd';
import LeadForm from '@/app/components/bd/LeadForm';
import ElkGroveHub from '@/app/components/bd/ElkGroveHub';
import { EG_CITY } from '@/app/lib/elkgrove';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import ShowMore from '@/app/components/bd/ShowMore';
import CitySections from '@/app/components/bd/CitySections';
import { cityUpdated, getCityContent } from '@/app/lib/cityContent';

export const dynamicParams = false;
export const revalidate = false;

interface PageProps { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const cities = await getCities(5000);
  return cities.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const city = await getCityBySlug(slug);
  if (!city) return { title: 'City not found' };
  const content = getCityContent(city.slug);
  const n = city.listingCount;
  const st = stateCode(city.stateSlug, city.state);
  const title = content ? `Dentists in ${city.name}, ${st}: Directory, Reviews & Hours | Best Dental` : city.seoTitle;
  const description = content
    ? `Directory of ${n} ${plural(n, 'dentist', 'dentists')} in ${city.name}, ${st} with Google ratings, hours and locations, plus emergency care, typical costs, Denti-Cal info and ZIP coverage.`
    : city.seoDescription;
  return {
    title,
    description,
    alternates: { canonical: `/cities/${city.slug}` },
    openGraph: { title: content ? `Dentists in ${city.name}, ${st}` : city.h1Title, description },
  };
}

const satPhrase = (sat: number, n: number) =>
  sat === 0 ? 'none lists Saturday hours' : sat === n && n > 1 ? 'all list Saturday hours' : `${sat} ${sat === 1 ? 'lists' : 'list'} Saturday hours`;

export default async function CityPage({ params }: PageProps) {
  const { slug } = await params;
  const city = await getCityBySlug(slug);
  if (!city) notFound();
  if (slug === EG_CITY) return ElkGroveHub({ page: 1 });

  const list = await rankedCity(city.slug);
  const siteUrl = await getSiteUrl();
  const st = stateCode(city.stateSlug, city.state);
  const s = cityStats(list);
  const serviceLinks = (await getServiceLinks({ citySlug: city.slug })).slice(0, 30);
  const nearby = s.n === 0 ? (await getCitiesByStateSlug(city.stateSlug)).filter((c) => c.listingCount > 0 && c.slug !== city.slug).slice(0, 8) : [];
  const top = list[0];
  const content = getCityContent(city.slug);

  return (
    <div className="bd bd-page">
      <JsonLd data={breadcrumbList([
        { name: 'Home', url: `${siteUrl}/` },
        { name: 'Cities', url: `${siteUrl}/cities` },
        { name: city.name, url: `${siteUrl}/cities/${city.slug}` },
      ])} />
      {s.n > 0 && <JsonLd data={itemList(city.h1Title, list.slice(0, 25).map((l) => `${siteUrl}/dentist/${l.slug}`))} />}
      <div className="w">
        <div className="crumb"><Link href="/">Home</Link> / <Link href="/cities">Cities</Link> / {city.name}</div>

        {s.n === 0 ? (
          <>
            <h1>Dentists in {city.name}, {st}</h1>
            <p className="lede">We are adding dental practices in {city.name}. Browse a nearby city or a treatment page in the meantime.</p>
            {nearby.length > 0 && (
              <div className="box">
                <h2>Nearby cities with listings</h2>
                <div className="links">{nearby.map((c) => <Link key={c.slug} href={`/cities/${c.slug}`}>{c.name} ({c.listingCount})</Link>)}</div>
              </div>
            )}
          </>
        ) : (
          <>
            <h1>{content ? `Dentists in ${city.name}, ${st}` : `Dentists in ${city.name}, ${st}: ${s.n} ${plural(s.n, 'practice', 'practices')}, reviews and hours`}</h1>
            <p className="lede">
              {content ? content.lede : s.n === 1
                ? `${city.name} has 1 dental practice in our directory. It holds ${s.avg.toFixed(1)} stars across ${s.total.toLocaleString('en-US')} Google reviews.`
                : `${s.n} dental practices in ${city.name}. The average practice holds ${s.avg.toFixed(1)} stars across ${s.total.toLocaleString('en-US')} Google reviews; ${s.top45} ${plural(s.top45, 'is', 'are')} rated 4.5 or higher and ${satPhrase(s.sat, s.n)}. Ranked by rating, adjusted for review count.`}
            </p>
            {content && <p className="fine">{cityUpdated}</p>}
            <div className="chips">
              <div className="chip"><b>{s.n}</b><span>{plural(s.n, 'Practice', 'Practices')}</span></div>
              <div className="chip"><b>{s.avg.toFixed(1)}</b><span>Avg Google rating</span></div>
              <div className="chip"><b>{s.top45}</b><span>Rated 4.5+</span></div>
              <div className="chip"><b>{s.sat}</b><span>Open Saturdays</span></div>
              <div className="chip"><b>{s.total.toLocaleString('en-US')}</b><span>Google reviews</span></div>
            </div>
            <a className="btn" href="#match">Get matched with a dentist</a>{' '}
            {top?.phone && <a className="btn o" href={`tel:${digits(top.phone)}`}>Call top-rated: {top.title}</a>}

            <div className="grid">
              <main>
                <h2>Top Rated Dentists in {city.name}</h2>
                <p className="method"><b>How this directory is ordered:</b> by Google rating adjusted for review count, so practices with a strong record of reviews appear first. Listings use public Google data and are not paid placements. <Link href="/methodology">Full methodology</Link></p>
                <ShowMore label="Load more dentists" items={list.map((l, i) => {
                  const h = hoursOf(l);
                  return (
                    <div className="card" key={l.slug}>
                      <Link href={`/dentist/${l.slug}`}>
                        {l.thumbnail ? /* eslint-disable-next-line @next/next/no-img-element */ <img className="ph" src={l.thumbnail} alt={`${l.title} exterior`} loading={i < 3 ? 'eager' : 'lazy'} width={150} height={110} /> : <div className="ph" />}
                      </Link>
                      <div>
                        <span className="rank">#{i + 1}</span>
                        <h3><Link href={`/dentist/${l.slug}`}>{l.title}</Link></h3>
                        {l.rating ? <span className="rt">{l.rating.toFixed(1)} ★ <small>({(l.ratingCount || 0).toLocaleString('en-US')} Google reviews)</small></span> : null}
                        <div className="kv"><b>{(l.address || '').split(',')[0]}</b>{l.phone ? ` · ${l.phone}` : ''}</div>
                        {h && <div className="kv">{h[0][0]}: <b>{h[0][1]}</b> · {opensSaturday(l) ? 'Open Saturday' : 'Closed Saturday'}</div>}
                        <div>{typeList(l).slice(0, 4).map((t) => <span className="tag" key={t}>{t}</span>)}</div>
                        <div className="act">{l.phone && <a href={`tel:${digits(l.phone)}`}>Call</a>}<Link href={`/dentist/${l.slug}`}>Reviews, hours &amp; details</Link></div>
                      </div>
                    </div>
                  );
                })} />

                {s.n > 1 && (
                  <div className="box">
                    <h2>Compare the top {Math.min(8, s.n)}</h2>
                    <table>
                      <thead><tr><th>Practice</th><th>Rating</th><th>Reviews</th><th>Saturday</th><th>Website</th></tr></thead>
                      <tbody>
                        {list.slice(0, 8).map((l, i) => (
                          <tr key={l.slug}>
                            <td>{i + 1}. <Link href={`/dentist/${l.slug}`}>{l.title}</Link></td>
                            <td>{l.rating ? l.rating.toFixed(1) : ''}</td>
                            <td>{(l.ratingCount || 0).toLocaleString('en-US')}</td>
                            <td>{opensSaturday(l) ? 'Yes' : 'No'}</td>
                            <td>{domainOf(l.website)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {content && <CitySections city={city} list={list} />}

                {serviceLinks.length > 0 && (
                  <div className="box">
                    <h2>Dental services in {city.name}</h2>
                    <ShowMore as="links" className="links" step={12} label="Load more services" items={serviceLinks.map((x) => <Link key={x.slug} href={`/${x.slug}`}>{x.name}</Link>)} />
                  </div>
                )}

                <div className="claimbar">
                  <div><b>Run a practice in {city.name}?</b><br /><span style={{ fontSize: 14 }}>Owners and licensed dentists can confirm their details here, free.</span></div>
                  <Link className="btn o" href="/update-listing">Update your listing</Link>
                </div>
              </main>
              <aside><LeadForm citySlug={city.slug} cityName={city.name} count={s.n} /></aside>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
