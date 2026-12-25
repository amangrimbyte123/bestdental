import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getServiceBySlug, getServices, getServiceLinks, getListingsByServiceSlug } from '@/app/lib/database';
import { getSiteUrl } from '@/app/lib/site';
import { ranked } from '@/app/lib/rank';
import { cityStats, plural } from '@/app/lib/directory';
import JsonLd, { breadcrumbList, itemList } from '@/app/components/JsonLd';
import ListingCard from '@/app/components/bd/ListingCard';
import LeadForm from '@/app/components/bd/LeadForm';
import ServiceSections from '@/app/components/bd/ServiceSections';
import ShowMore from '@/app/components/bd/ShowMore';
import { getServiceContent } from '@/app/lib/serviceContent';

export const dynamicParams = false;
export const revalidate = false;
interface PageProps { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getServices()).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const service = await getServiceBySlug((await params).slug);
  if (!service) return { title: 'Service not found' };
  const c = getServiceContent(service.slug);
  return { title: c?.seoTitle ?? service.seoTitle, description: service.seoDescription, alternates: { canonical: `/services/${service.slug}` }, openGraph: { title: c?.h1 ?? service.h1Title, description: service.seoDescription } };
}

export default async function ServicePage({ params }: PageProps) {
  const service = await getServiceBySlug((await params).slug);
  if (!service) notFound();
  const [raw, links, services, siteUrl] = await Promise.all([getListingsByServiceSlug(service.slug, 500), getServiceLinks({ service: service.slug }), getServices(), getSiteUrl()]);
  const list = ranked(raw);
  const s = cityStats(list);
  const c = getServiceContent(service.slug);
  const h1 = c?.h1 ?? service.h1Title;

  const groups = new Map<string, { name: string; citySlug: string | null; items: typeof links }>();
  for (const l of links) {
    const key = l.citySlug || 'california';
    const g = groups.get(key) || { name: l.targetCity || 'California', citySlug: l.citySlug, items: [] };
    g.items.push(l);
    groups.set(key, g);
  }
  const cityGroups = [...groups.values()].sort((a, b) => Number(!!a.citySlug) - Number(!!b.citySlug) || a.name.localeCompare(b.name));

  return (
    <div className="bd bd-page">
      <JsonLd data={breadcrumbList([{ name: 'Home', url: `${siteUrl}/` }, { name: 'Services', url: `${siteUrl}/services` }, { name: service.name, url: `${siteUrl}/services/${service.slug}` }])} />
      <JsonLd data={itemList(h1, list.slice(0, 25).map((l) => `${siteUrl}/dentist/${l.slug}`))} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Service', name: h1, serviceType: service.name, description: service.description, url: `${siteUrl}/services/${service.slug}`, areaServed: { '@type': 'State', name: 'California' }, provider: { '@type': 'Organization', name: 'Best Dental', url: `${siteUrl}/` } }} />
      <div className="w">
        <div className="crumb"><Link href="/">Home</Link> / <Link href="/services">Services</Link> / {service.name}</div>
        <h1>{h1}</h1>
        <p className="lede">{c?.lede ?? service.introText}</p>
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
                <h2>{c?.listHeading ?? `Top-ranked practices for ${service.name.toLowerCase()}`}</h2>
                {c && <p className="method"><b>How we rank these:</b> {c.method} <Link href="/methodology">Full methodology</Link></p>}
                <ShowMore label="Load more dentists" items={list.slice(0, 50).map((l, i) => <ListingCard key={l.slug} l={l} rank={i + 1} eager={i < 3} showCity />)} />
              </>
            ) : (
              <div className="box">
                <h2>Practices for {service.name.toLowerCase()} are coming soon</h2>
                <p>No practices are listed for this service yet. Try a city page or another service below.</p>
              </div>
            )}
            {c && <ServiceSections c={c} />}
            {cityGroups.length > 0 && (
              <div className="box">
                <h2>{service.name} by city</h2>
                <ShowMore step={4} label="Load more cities" items={cityGroups.map((g) => (
                  <div key={g.citySlug || 'california'}>
                    <h3>{g.citySlug ? <Link href={`/cities/${g.citySlug}`}>{g.name}</Link> : 'All of California'}</h3>
                    <div className="links">{g.items.map((l) => <Link key={l.slug} href={`/${l.slug}`}>{l.name}{l.listingCount > 0 ? ` (${l.listingCount})` : ''}</Link>)}</div>
                  </div>
                ))} />
              </div>
            )}
            <div className="box">
              <h2>Other dental services</h2>
              <div className="links">{services.filter((x) => x.slug !== service.slug).map((x) => <Link key={x.slug} href={`/services/${x.slug}`}>{x.name}</Link>)}</div>
            </div>
          </main>
          <aside><LeadForm citySlug="california" cityName="California" count={Math.max(s.n, 3)} need={service.name} /></aside>
        </div>
      </div>
    </div>
  );
}
