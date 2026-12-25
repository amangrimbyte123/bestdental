import Link from 'next/link';
import JsonLd, { breadcrumbList, itemList } from '@/app/components/JsonLd';
import CatCard from '@/app/components/bd/CatCard';
import { getSiteUrl } from '@/app/lib/site';
import { digits, plural, listJoin } from '@/app/lib/directory';
import { facts, fmt, existingCategories, existingZips, EG_NAME, EG_CITY, MIN_REVIEWS, type CategoryData } from '@/app/lib/elkgrove';
import type { Listing } from '@/app/lib/database';
import ShowMore from '@/app/components/bd/ShowMore';

const BASE = `/cities/${EG_CITY}`;

export function HowWeRank({ insurance }: { insurance?: boolean }) {
  return (
    <div className="box">
      <h2>How we rank</h2>
      <p>Practices are ordered by Google rating adjusted for review count, so a 5.0 from 3 reviews does not beat a 4.9 from 900. Only practices with at least {MIN_REVIEWS} Google reviews are ranked in the top list; the rest are shown below it. Rankings use public Google data and are not paid placements.</p>
      {insurance
        ? <p>A practice is listed here only if its own website names this insurer on a services, insurance or patient-information page. That is what the practice says, not a confirmed contract. Confirm with the office before you book.</p>
        : <p>A practice is included if its Google category matches, or if its own website lists the treatment on a services page. A passing mention elsewhere on a website is not enough.</p>}
    </div>
  );
}

export async function Siblings({ current }: { current?: string }) {
  const cats = await existingCategories();
  const zips = await existingZips();
  return (
    <div className="box">
      <h2>More in {EG_NAME}</h2>
      <div className="links">
        <Link href={BASE}>All {EG_NAME} dentists</Link>
        {cats.filter((c) => c.cat.slug !== current).map((c) => <Link key={c.cat.slug} href={`${BASE}/${c.cat.slug}`}>{c.cat.insurance ? 'Delta Dental' : c.cat.noun.replace(/^./, (x) => x.toUpperCase())} ({c.count})</Link>)}
        {zips.map((z) => <Link key={z.zip} href={`${BASE}/zip/${z.zip}`}>Dentists in {z.zip} ({z.count})</Link>)}
      </div>
    </div>
  );
}

type FaqItem = [string, string];
export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
      <div className="box qa">
        <h2>Common questions</h2>
        {items.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
      </div>
    </>
  );
}

const names = (a: Listing[], max = 3) => (a.length > max ? `${a.slice(0, max).map((x) => x.title).join(', ')} and ${a.length - max} more` : listJoin(a.map((x) => x.title)));

export function buildFaq(subject: string, list: Listing[], top: Listing[], insurance?: boolean): FaqItem[] {
  const f = facts(list);
  const faq: FaqItem[] = [];
  const zipM = subject.match(/^dentists in (\d{5})$/);
  const scope = zipM ? `${subject}, ${EG_NAME}` : `${subject} in ${EG_NAME}`;
  faq.push([(zipM ? `How many dentists are there in ${zipM[1]}, ${EG_NAME}?` : `How many ${subject} are there in ${EG_NAME}?`), `We list ${f.n} ${plural(f.n, 'practice', 'practices')} for this page, with ${fmt(f.total)} Google reviews between them.`]);
  if (top[0]) faq.push([`Which practice ranks highest among ${scope}?`, `${top[0].title} ranks first, with ${top[0].rating?.toFixed(1)} stars from ${fmt(top[0].ratingCount || 0)} Google reviews. The ranking adjusts the rating for review count.`]);
  if (f.most) faq.push([`Which has the most Google reviews?`, `${f.most.title}, with ${fmt(f.most.ratingCount || 0)} reviews${f.most.rating ? ` and a ${f.most.rating.toFixed(1)}-star average` : ''}.`]);
  if (f.hasHours) faq.push([`Is any of them open on Saturday?`, f.sat.length ? `${f.sat.length} of ${f.hasHours} ${plural(f.hasHours, 'practice', 'practices')} with hours on file ${plural(f.sat.length, 'lists', 'list')} Saturday hours: ${names(f.sat)}. Confirm by phone before you go.` : `None of the ${f.hasHours} ${plural(f.hasHours, 'practice', 'practices')} with hours on file lists Saturday hours.`]);
  if (f.h24.length) faq.push([`Is any of them open 24 hours?`, `${names(f.h24)} ${plural(f.h24.length, 'lists', 'list')} 24-hour opening on Google. Call first to confirm.`]);
  if (insurance) faq.push([`Does this mean the practice takes my plan?`, `No. It means the practice's own website names the insurer. Plans and networks change, so ask the office to confirm your exact plan before you book.`]);
  else faq.push([`Does the list show which insurance each practice accepts?`, `Not on this page. Call the office and ask before you book.`]);
  return faq;
}

export async function CategoryView({ d }: { d: CategoryData }) {
  const { cat, members, top, rest, N } = d;
  const list = members.map((m) => m.l);
  const f = facts(list);
  const subject = cat.noun;
  const title = `Top ${N} ${subject} in ${EG_NAME}, CA`;
  const base = await getSiteUrl();
  const evLabel = cat.insurance ? 'Listed on practice website, confirm with the office' : 'Listed on practice website';
  const topIds = new Set(top.map((m) => m.l.slug));
  const also = rest.filter((m) => !topIds.has(m.l.slug));
  const faq = buildFaq(subject, list, top.map((m) => m.l), cat.insurance);
  return (
    <div className="bd bd-page">
      <JsonLd data={breadcrumbList([
        { name: 'Home', url: `${base}/` }, { name: 'Cities', url: `${base}/cities` },
        { name: EG_NAME, url: `${base}${BASE}` }, { name: cat.insurance ? 'Delta Dental' : subject, url: `${base}${BASE}/${cat.slug}` },
      ])} />
      <JsonLd data={itemList(title, top.map((m) => `${base}/dentist/${m.l.slug}`))} />
      <div className="w">
        <div className="crumb"><Link href="/">Home</Link> / <Link href="/cities">Cities</Link> / <Link href={BASE}>{EG_NAME}</Link> / {cat.insurance ? 'Delta Dental' : subject}</div>
        <h1>{title}</h1>
        <p className="lede">
          {cat.insurance ? `${EG_NAME} has ${f.n} ${plural(f.n, 'practice', 'practices')} in our directory whose own website lists Delta Dental. ` : `We list ${f.n} ${plural(f.n, 'practice', 'practices')} in ${EG_NAME} that qualify as ${subject}. `}
          {`Together they hold ${fmt(f.total)} Google reviews, averaging ${f.avg.toFixed(1)} stars. `}
          {f.most ? `${f.most.title} has the most reviews (${fmt(f.most.ratingCount || 0)}). ` : ''}
          {f.hasHours ? `${f.sat.length} of ${f.hasHours} with hours on file ${plural(f.sat.length, 'lists', 'list')} Saturday hours` : ''}{f.hasHours && f.sun.length ? ` and ${f.sun.length} ${plural(f.sun.length, 'lists', 'list')} Sunday hours` : ''}{f.hasHours ? '. ' : ''}
          {cat.blurb}
        </p>
        {cat.insurance && <p className="fine"><b>Listed on practice website, confirm with the office.</b> We include a practice only if its own website names this insurer on a services or insurance page.</p>}

        <div className="grid">
          <main>
            <h2>{title}</h2>
            {top.map((m, i) => <CatCard key={m.l.slug} l={m.l} rank={i + 1} eager={i < 3} evidence={cat.insurance || m.via === 'website' ? m.evidence : undefined} evLabel={evLabel} />)}
            <HowWeRank insurance={cat.insurance} />
            {also.length > 0 && (
              <>
                <h2 id="also">Also offering {cat.offer}</h2>
                <p className="fine">These practices qualify but are outside the top {N}{also.some((m) => (m.l.ratingCount || 0) < MIN_REVIEWS) ? `, or have fewer than ${MIN_REVIEWS} Google reviews` : ''}.</p>
                <ShowMore label="Load more dentists" items={also.map((m, i) => <CatCard key={m.l.slug} l={m.l} rank={N + i + 1} evidence={cat.insurance || m.via === 'website' ? m.evidence : undefined} evLabel={evLabel} />)} />
              </>
            )}
            <Faq items={faq} />
            {await Siblings({ current: cat.slug })}
            <div className="box"><Link href={BASE}>← All {EG_NAME} dentists</Link></div>
          </main>
          <aside><div className="side"><h3>Need help choosing?</h3><p className="s">Call the top-ranked practice, or browse every {EG_NAME} dentist.</p>{top[0]?.l.phone && <a className="btn full" href={`tel:${digits(top[0].l.phone)}`}>Call {top[0].l.title}</a>}<br /><Link className="btn o full" href={BASE}>All {EG_NAME} dentists</Link></div></aside>
        </div>
      </div>
    </div>
  );
}
