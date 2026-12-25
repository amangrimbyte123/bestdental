import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getKeywordBySlug, getKeywords, getListingsByKeywordSlug, getServiceBySlug, getServiceLinks, getCityBySlug } from '@/app/lib/database';
import { getSiteUrl } from '@/app/lib/site';
import { ranked } from '@/app/lib/rank';
import { cityStats, plural } from '@/app/lib/directory';
import JsonLd, { breadcrumbList, itemList } from '@/app/components/JsonLd';
import ListingCard from '@/app/components/bd/ListingCard';
import LeadForm from '@/app/components/bd/LeadForm';
import ShowMore from '@/app/components/bd/ShowMore';

export const dynamicParams = false;
export const revalidate = false;
interface PageProps { params: Promise<{ keyword: string }> }

export async function generateStaticParams() {
  return (await getKeywords(5000)).map((k) => ({ keyword: k.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const kw = await getKeywordBySlug((await params).keyword);
  if (!kw) return { title: 'Page not found' };
  return { title: kw.seoTitle, description: kw.seoDescription, alternates: { canonical: `/${kw.slug}` }, openGraph: { title: kw.h1Title, description: kw.seoDescription } };
}

export default async function KeywordPage({ params }: PageProps) {
  const kw = await getKeywordBySlug((await params).keyword);
  if (!kw) notFound();

  const [raw, siteUrl] = await Promise.all([getListingsByKeywordSlug(kw.slug, 500), getSiteUrl()]);
  const list = ranked(raw);
  const s = cityStats(list);
  const service = kw.service ? await getServiceBySlug(kw.service) : null;
  const city = kw.citySlug ? await getCityBySlug(kw.citySlug) : null;
  const isCsvPage = Boolean(kw.listingSlugs);

  const related = isCsvPage ? [] : (await getKeywords(5000)).filter((k) => k.topic === kw.topic && k.slug !== kw.slug).slice(0, 12);
  const sameCity = isCsvPage && kw.citySlug ? (await getServiceLinks({ citySlug: kw.citySlug })).filter((l) => l.slug !== kw.slug).slice(0, 16) : [];
  const otherCities = isCsvPage
    ? (await getServiceLinks({ service: kw.service ?? null }))
        .filter((l) => l.slug !== kw.slug && l.citySlug !== kw.citySlug)
        .filter((l, i, arr) => arr.findIndex((x) => x.citySlug === l.citySlug) === i)
        .slice(0, 16)
    : [];

  const crumbMid = service ? <><Link href="/services">Services</Link> / <Link href={`/services/${service.slug}`}>{service.name}</Link> / </> : city ? <><Link href="/cities">Cities</Link> / <Link href={`/cities/${city.slug}`}>{city.name}</Link> / </> : <><Link href="/treatments">Treatments</Link> / </>;

  return (
    <div className="bd bd-page">
      <JsonLd data={breadcrumbList([{ name: 'Home', url: `${siteUrl}/` }, { name: kw.h1Title, url: `${siteUrl}/${kw.slug}` }])} />
      {s.n > 0 && <JsonLd data={itemList(kw.h1Title, list.slice(0, 25).map((l) => `${siteUrl}/dentist/${l.slug}`))} />}
      <div className="w">
        <div className="crumb"><Link href="/">Home</Link> / {crumbMid}{kw.h1Title}</div>
        <h1>{kw.h1Title}</h1>
        <p className="lede">{s.n > 0 ? kw.introText : `We are adding practices for “${kw.rawKeyword}”. Meanwhile, browse the related searches below.`}</p>
        {s.n > 0 && (
          <div className="chips">
            <div className="chip"><b>{s.n}</b><span>{plural(s.n, 'Practice', 'Practices')}</span></div>
            <div className="chip"><b>{s.avg.toFixed(1)}</b><span>Avg Google rating</span></div>
            <div className="chip"><b>{s.top45}</b><span>Rated 4.5+</span></div>
            <div className="chip"><b>{s.total.toLocaleString('en-US')}</b><span>Google reviews</span></div>
          </div>
        )}
        <div className="grid">
          <main>
            {s.n > 0 ? (
              <>
                <h2>Top-ranked practices</h2>
                <ShowMore label="Load more dentists" items={list.slice(0, 50).map((l, i) => <ListingCard key={l.slug} l={l} rank={i + 1} eager={i < 3} showCity />)} />
              </>
            ) : (
              <div className="box">
                <h2>Practices for this search are coming soon</h2>
                <p>No practices are listed yet for &ldquo;{kw.rawKeyword}&rdquo;. Try a nearby city or a related treatment below.</p>
              </div>
            )}
            {related.length > 0 && (
              <div className="box">
                <h2>Related {kw.topic} searches</h2>
                <ShowMore as="links" className="links" step={8} label="Load more searches" items={related.map((k) => <Link key={k.slug} href={`/${k.slug}`}>{k.name}{k.listingCount > 0 ? ` (${k.listingCount})` : ''}</Link>)} />
              </div>
            )}
            {sameCity.length > 0 && (
              <div className="box">
                <h2>More dental searches in {kw.targetCity}</h2>
                <ShowMore as="links" className="links" step={8} label="Load more searches" items={sameCity.map((l) => <Link key={l.slug} href={`/${l.slug}`}>{l.name}{l.listingCount > 0 ? ` (${l.listingCount})` : ''}</Link>)} />
                {city && <p><Link href={`/cities/${city.slug}`}>All dentists in {city.name}</Link></p>}
              </div>
            )}
            {otherCities.length > 0 && (
              <div className="box">
                <h2>{service ? `${service.name} in other California cities` : 'Dentists in other California cities'}</h2>
                <ShowMore as="links" className="links" step={8} label="Load more cities" items={otherCities.map((l) => <Link key={l.slug} href={`/${l.slug}`}>{l.name}{l.listingCount > 0 ? ` (${l.listingCount})` : ''}</Link>)} />
              </div>
            )}
          </main>
          <aside><LeadForm citySlug={kw.citySlug || 'california'} cityName={kw.targetCity || 'California'} count={Math.max(s.n, 3)} /></aside>
        </div>
      </div>
    </div>
  );
}
