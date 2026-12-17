import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { guides, guideBySlug, guideNote } from '@/app/lib/guides';
import { getSiteUrl } from '@/app/lib/site';
import JsonLd, { breadcrumbList } from '@/app/components/JsonLd';

export const revalidate = false;
export const dynamicParams = false;
interface PageProps { params: Promise<{ slug: string }> }

export function generateStaticParams() { return guides.map((g) => ({ slug: g.slug })); }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const g = guideBySlug((await params).slug);
  if (!g) return { title: 'Guide not found' };
  return { title: `${g.title} | Best Dental`, description: g.summary, alternates: { canonical: `/guides/${g.slug}` } };
}

export default async function Guide({ params }: PageProps) {
  const g = guideBySlug((await params).slug);
  if (!g) notFound();
  const siteUrl = await getSiteUrl();
  const others = guides.filter((x) => x.slug !== g.slug);
  return (
    <div className="bd bd-page">
      <JsonLd data={breadcrumbList([{ name: 'Home', url: `${siteUrl}/` }, { name: 'Guides', url: `${siteUrl}/guides` }, { name: g.title, url: `${siteUrl}/guides/${g.slug}` }])} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.summary, mainEntityOfPage: `${siteUrl}/guides/${g.slug}` }} />
      <div className="w n">
        <div className="crumb"><Link href="/">Home</Link> / <Link href="/guides">Guides</Link> / {g.title}</div>
        <h1>{g.title}</h1>
        <p className="lede">{g.intro}</p>
        <div className="prose">
          {g.sections.map((s) => (
            <section key={s.h}>
              <h2>{s.h}</h2>
              {s.p?.map((t, i) => <p key={i}>{t}</p>)}
              {s.ul && <ul>{s.ul.map((t) => <li key={t}>{t}</li>)}</ul>}
            </section>
          ))}
        </div>
        <p className="fine">{guideNote}</p>
        <div className="box">
          <h2>Find a dentist</h2>
          <p>Compare California practices by rating, reviews and opening hours.</p>
          <Link className="btn" href="/cities">Browse cities</Link>
        </div>
        <div className="box">
          <h2>More guides</h2>
          <div className="links">{others.map((x) => <Link key={x.slug} href={`/guides/${x.slug}`}>{x.title}</Link>)}</div>
        </div>
      </div>
    </div>
  );
}
