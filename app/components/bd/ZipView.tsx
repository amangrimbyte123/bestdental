import Link from 'next/link';
import JsonLd, { breadcrumbList, itemList } from '@/app/components/JsonLd';
import CatCard from '@/app/components/bd/CatCard';
import { HowWeRank, Siblings, Faq, buildFaq } from '@/app/components/bd/CategoryView';
import { getSiteUrl } from '@/app/lib/site';
import { digits, plural } from '@/app/lib/directory';
import { facts, fmt, EG_NAME, EG_CITY, MIN_REVIEWS } from '@/app/lib/elkgrove';
import type { Listing } from '@/app/lib/database';
import ShowMore from '@/app/components/bd/ShowMore';

const BASE = `/cities/${EG_CITY}`;

export async function ZipView({ zip, top, rest, all, N }: { zip: string; top: Listing[]; rest: Listing[]; all: Listing[]; N: number }) {
  const base = await getSiteUrl();
  const f = facts(all);
  const title = `Top ${N} dentists in ${EG_NAME}, CA ${zip}`;
  const faq = buildFaq(`dentists in ${zip}`, all, top);
  return (
    <div className="bd bd-page">
      <JsonLd data={breadcrumbList([
        { name: 'Home', url: `${base}/` }, { name: 'Cities', url: `${base}/cities` },
        { name: EG_NAME, url: `${base}${BASE}` }, { name: zip, url: `${base}${BASE}/zip/${zip}` },
      ])} />
      <JsonLd data={itemList(title, top.map((l) => `${base}/dentist/${l.slug}`))} />
      <div className="w">
        <div className="crumb"><Link href="/">Home</Link> / <Link href="/cities">Cities</Link> / <Link href={BASE}>{EG_NAME}</Link> / {zip}</div>
        <h1>{title}</h1>
        <p className="lede">
          {`We list ${f.n} dental ${plural(f.n, 'practice', 'practices')} in the ${zip} zip code of ${EG_NAME}. `}
          {`Together they hold ${fmt(f.total)} Google reviews, averaging ${f.avg.toFixed(1)} stars. `}
          {f.most ? `${f.most.title} has the most reviews (${fmt(f.most.ratingCount || 0)}). ` : ''}
          {f.hasHours ? `${f.sat.length} of ${f.hasHours} with hours on file ${plural(f.sat.length, 'lists', 'list')} Saturday hours${f.sun.length ? ` and ${f.sun.length} ${plural(f.sun.length, 'lists', 'list')} Sunday hours` : ''}.` : ''}
        </p>
        <div className="grid">
          <main>
            <h2>{title}</h2>
            {top.map((l, i) => <CatCard key={l.slug} l={l} rank={i + 1} eager={i < 3} />)}
            <HowWeRank />
            {rest.length > 0 && (
              <>
                <h2 id="more">More dentists in {zip}</h2>
                <p className="fine">Practices outside the top {N}, or with fewer than {MIN_REVIEWS} Google reviews.</p>
                <ShowMore label="Load more dentists" items={rest.map((l, i) => <CatCard key={l.slug} l={l} rank={N + i + 1} />)} />
              </>
            )}
            <Faq items={faq} />
            {await Siblings({})}
          </main>
          <aside><div className="side"><h3>Need help choosing?</h3><p className="s">Call the top-ranked practice in {zip}, or browse every {EG_NAME} dentist.</p>{top[0]?.phone && <a className="btn full" href={`tel:${digits(top[0].phone)}`}>Call {top[0].title}</a>}<br /><Link className="btn o full" href={BASE}>All {EG_NAME} dentists</Link></div></aside>
        </div>
      </div>
    </div>
  );
}
