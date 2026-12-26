import { Fragment } from 'react';
import Link from 'next/link';
import JsonLd from '@/app/components/JsonLd';
import { getCities, type Listing } from '@/app/lib/database';
import { hoursOf, listJoin, opensEarly, opensSaturday, plural, typeList } from '@/app/lib/directory';
import { cityCosts, cityFaq, getCityContent } from '@/app/lib/cityContent';

interface Props {
  city: { slug: string; name: string };
  list: Listing[];
  /** City-specific questions shown before the shared ones. */
  dataFaq?: [string, string][];
  /** Overrides the Google-category count when a city has its own emergency page. */
  emergency?: { count: number; href: string };
}

/** Editorial blocks below the practice list on a city page: emergency, costs, Saturday, insurance, areas, FAQ. */
export default async function CitySections({ city, list, dataFaq = [], emergency }: Props) {
  const content = getCityContent(city.slug);
  if (!content) return null;
  const { name } = city;

  const h24 = list.filter((l) => hoursOf(l)?.some(([, t]) => /24 hours/i.test(t)));
  const urgent = emergency?.count ?? list.filter((l) => typeList(l).includes('Emergency dental service')).length;
  const withHours = list.filter((l) => hoursOf(l)).length;
  const sat = list.filter(opensSaturday).length;
  const early = list.filter(opensEarly).length;

  const zipCounts = new Map<string, number>();
  for (const l of list) if (l.zip) zipCounts.set(l.zip, (zipCounts.get(l.zip) || 0) + 1);
  const zips = [...zipCounts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const nearby = content.nearby ? (await getCities(5000)).filter((c) => content.nearby!.includes(c.slug)) : [];

  const faq = [...dataFaq, ...cityFaq(name)];

  return (
    <>
      <div className="box">
        <h2>Emergency &amp; 24-hour dentists in {name}</h2>
        <p className="method">
          {h24.length > 0 ? (
            <>{h24.length} {name} {plural(h24.length, 'practice lists', 'practices list')} 24 hour opening on Google: {h24.map((l, i) => <Fragment key={l.slug}>{i > 0 && (i === h24.length - 1 ? ' and ' : ', ')}<Link href={`/dentist/${l.slug}`}>{l.title}</Link></Fragment>)}. </>
          ) : `No ${name} practice currently lists 24 hour opening on Google. `}
          {urgent > 0 && <>{emergency ? <Link href={emergency.href}>{urgent} {plural(urgent, 'office', 'offices')}</Link> : `${urgent} ${plural(urgent, 'office', 'offices')}`} {plural(urgent, 'lists', 'list')} emergency dental service. </>}
          For severe pain, a knocked out tooth or swelling, call ahead so they can triage you.
        </p>
        <ul className="ticks">
          <li>Call first. &ldquo;Emergency&rdquo; hours vary and same day slots fill fast.</li>
          <li>For a knocked out tooth, keep it moist and aim to be seen within the hour.</li>
          <li>Severe facial swelling or trouble breathing or swallowing is an ER visit, not a dental one.</li>
        </ul>
      </div>

      <div className="box">
        <h2>What a dentist costs in {name}</h2>
        <p className="method">Without insurance, a new patient exam with X-rays in California typically runs <b>{cityCosts[0].price.replace('-', ' to ')}</b>, and most offices quote fees over the phone. Here are typical ranges:</p>
        <table>
          <thead><tr><th scope="col">Treatment</th><th scope="col">Typical cost (no insurance)</th></tr></thead>
          <tbody>{cityCosts.map((c) => <tr key={c.treatment}><td>{c.treatment}</td><td><b>{c.price}</b></td></tr>)}</tbody>
        </table>
        <p className="fine">Ranges are typical California prices for comparison, not quotes. Many offices offer cash discounts or in house membership plans, so ask when you call.</p>
      </div>

      <div className="box">
        <h2>Saturday &amp; after-hours dentists</h2>
        <p className="method">
          {sat > 0
            ? `${withHours === 1 ? `The ${name} practice with hours on file lists` : `${sat} of the ${withHours} ${name} practices with hours on file ${plural(sat, 'lists', 'list')}`} Saturday opening${early > 2 ? ', and several open early on weekdays for before work visits' : ''}. Weekend slots book up first, so call early in the week.`
            : `No ${name} practice lists Saturday hours on Google right now${early > 2 ? ', though several open early on weekdays for before work visits' : ''}. If you need a weekend or evening appointment, call and ask what they can offer.`}
        </p>
      </div>

      <div className="box">
        <h2>Denti-Cal &amp; insurance in {name}</h2>
        <p className="method">Some California offices accept <b>Medi-Cal Dental (Denti-Cal)</b>, and many take major PPO plans such as Delta Dental, Cigna, MetLife and Guardian. Open panels and accepted plans change often, so we don&rsquo;t mark insurance per practice, to avoid sending you on a wasted trip. Call the office and confirm your specific plan before you book.</p>
      </div>

      <div className="box">
        <h2>Areas &amp; ZIP codes we cover in {name}</h2>
        <p className="method">
          {content.areas && `This page covers all of ${name}, including the ${content.areas} areas. `}
          {zips.length === 1
            ? `${list.length === 1 ? 'The practice' : 'The practices'} listed here ${plural(list.length, 'is', 'are')} in ZIP code ${zips[0][0]}.`
            : `The practices listed here are in ZIP codes ${listJoin(zips.map(([z, n]) => `${z} (${n})`))}.`}
          {list.length === 1 ? ' Call to check availability.' : ' Pick one close to you, then call to check availability.'}
        </p>
        {nearby.length > 0 && <div className="links"><b>Nearby cities: </b>{nearby.map((c) => <Link key={c.slug} href={`/cities/${c.slug}`}>{c.name}</Link>)}</div>}
      </div>

      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
      <div className="box">
        <h2>Frequently Asked Questions</h2>
        {faq.map(([q, a], i) => <details className="faq" key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
      </div>
    </>
  );
}
