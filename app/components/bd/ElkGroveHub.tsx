import Link from 'next/link';
import JsonLd, { breadcrumbList, itemList } from '@/app/components/JsonLd';
import CatCard from '@/app/components/bd/CatCard';
import Pager from '@/app/components/bd/Pager';
import LeadForm from '@/app/components/bd/LeadForm';
import { HowWeRank, buildFaq } from '@/app/components/bd/CategoryView';
import { getSiteUrl } from '@/app/lib/site';
import { getCityBySlug } from '@/app/lib/database';
import { digits, plural } from '@/app/lib/directory';
import { facts, fmt, egListings, eligible, existingCategories, existingZips, EG_NAME, EG_CITY, PAGE_SIZE } from '@/app/lib/elkgrove';
import ShowMore from '@/app/components/bd/ShowMore';
import CitySections from '@/app/components/bd/CitySections';
import { cityUpdated, getCityContent } from '@/app/lib/cityContent';

const BASE = `/cities/${EG_CITY}`;

export async function hubModel() {
  const all = await egListings();
  const top = all.filter(eligible).slice(0, 10);
  const ids = new Set(top.map((l) => l.slug));
  const rest = all.filter((l) => !ids.has(l.slug));
  return { all, top, rest, pages: Math.max(1, Math.ceil(rest.length / PAGE_SIZE)) };
}

export default async function ElkGroveHub({ page }: { page: number }) {
  const { all, top, rest, pages } = await hubModel();
  const base = await getSiteUrl();
  const cats = await existingCategories();
  const zips = await existingZips();
  const f = facts(all);
  const slice = rest.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const start = top.length + (page - 1) * PAGE_SIZE;
  // The shared city FAQ already covers insurance in more detail.
  const faq = buildFaq('dentists', all, top).filter(([q]) => !q.includes('insurance'));
  const city = await getCityBySlug(EG_CITY);
  const content = getCityContent(EG_CITY);
  const emergency = cats.find((c) => c.cat.slug === 'emergency-dentists');
  return (
    <div className="bd bd-page">
      <JsonLd data={breadcrumbList([{ name: 'Home', url: `${base}/` }, { name: 'Cities', url: `${base}/cities` }, { name: EG_NAME, url: `${base}${BASE}` }])} />
      {page === 1 && <JsonLd data={itemList(`Top 10 dentists in ${EG_NAME}, CA`, top.map((l) => `${base}/dentist/${l.slug}`))} />}
      <div className="w">
        <div className="crumb"><Link href="/">Home</Link> / <Link href="/cities">Cities</Link> / {EG_NAME}</div>
        <h1>{page === 1 ? `Dentists in ${EG_NAME}, CA` : `All dentists in ${EG_NAME}, CA, page ${page} of ${pages}`}</h1>
        <p className="lede">
          {page === 1 && content ? content.lede : `${f.n} dental practices in ${EG_NAME}. The average practice holds ${f.avg.toFixed(1)} stars across ${fmt(f.total)} Google reviews; ${all.filter((l) => (l.rating || 0) >= 4.5).length} are rated 4.5 or higher and ${f.sat.length} ${plural(f.sat.length, 'lists', 'list')} Saturday hours. `}
          {!(page === 1 && content) && f.most ? `${f.most.title} has the most reviews (${fmt(f.most.ratingCount || 0)}).` : ''}
        </p>
        {page === 1 && content && <p className="fine">{cityUpdated}</p>}
        <div className="chips">
          <div className="chip"><b>{f.n}</b><span>Practices</span></div>
          <div className="chip"><b>{f.avg.toFixed(1)}</b><span>Avg Google rating</span></div>
          <div className="chip"><b>{f.sat.length}</b><span>Open Saturdays</span></div>
          <div className="chip"><b>{fmt(f.total)}</b><span>Google reviews</span></div>
        </div>

        <div className="box">
          <h2>Browse {EG_NAME} dentists by type</h2>
          <div className="links">
            {cats.map((c) => <Link key={c.cat.slug} href={`${BASE}/${c.cat.slug}`}>{c.cat.insurance ? 'Delta Dental' : c.cat.noun.replace(/^./, (x) => x.toUpperCase())} ({c.count})</Link>)}
            {zips.map((z) => <Link key={z.zip} href={`${BASE}/zip/${z.zip}`}>Dentists in {z.zip} ({z.count})</Link>)}
          </div>
        </div>

        <div className="grid">
          <main>
            {page === 1 && (
              <>
                <h2>Top 10 dentists in {EG_NAME}, CA</h2>
                {top.map((l, i) => <CatCard key={l.slug} l={l} rank={i + 1} eager={i < 3} />)}
                <HowWeRank />
              </>
            )}
            <h2 id="all">{page === 1 ? `All other ${EG_NAME} dentists` : `More ${EG_NAME} dentists`}</h2>
            <ShowMore label="Load more dentists" items={slice.map((l, i) => <CatCard key={l.slug} l={l} rank={start + i + 1} />)} />
            <Pager base={BASE} page={page} pages={pages} />
            {page === 1 && city && <CitySections city={city} list={all} dataFaq={faq} emergency={emergency && { count: emergency.count, href: `${BASE}/emergency-dentists` }} />}
          </main>
          <aside><LeadForm citySlug={EG_CITY} cityName={EG_NAME} count={f.n} /></aside>
        </div>
      </div>
    </div>
  );
}
