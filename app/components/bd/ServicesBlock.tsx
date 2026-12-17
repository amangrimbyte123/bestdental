import Link from 'next/link';
import type { Listing } from '@/app/lib/database';
import { typeList } from '@/app/lib/directory';
import { CATEGORIES, EG_CITY, GOOGLE_TO_CAT, TAG_LABELS, TAG_TO_CAT, existingCategories, membership, siteTagsFor, looseEvidence } from '@/app/lib/elkgrove';

/** "Services & specialties": every tag we have a source for. Google categories come from the practice's Google Business profile;
 *  website tags come from reading the practice's own site. A tag links to the Elk Grove category page only when the practice
 *  actually qualifies on that page under the stricter inclusion rule. */
export default async function ServicesBlock({ l }: { l: Listing }) {
  const google = typeList(l);
  const wt = siteTagsFor(l);
  const tags = Object.keys(wt);
  if (!google.length && !tags.length) return null;
  const isEG = l.citySlug === EG_CITY;
  const live = new Set((await existingCategories()).map((c) => c.cat.slug));
  const qualifies = (slug: string) => {
    const cat = CATEGORIES.find((c) => c.slug === slug);
    return isEG && !!cat && live.has(slug) && !!membership(l, cat);
  };
  const gHref = (t: string) => { const s = GOOGLE_TO_CAT[t]; return s && qualifies(s) ? `/cities/${EG_CITY}/${s}` : null; };
  const tHref = (t: string) => { const s = TAG_TO_CAT[t]; return s && qualifies(s) ? `/cities/${EG_CITY}/${s}` : null; };
  const insurers = tags.filter((t) => t.startsWith('ins_'));
  const services = tags.filter((t) => !t.startsWith('ins_'));
  const chip = (label: string, href: string | null, key: string) => href ? <Link key={key} className="tag" href={href}>{label}</Link> : <span className="tag" key={key}>{label}</span>;
  return (
    <div className="box">
      <h2>Services &amp; specialties</h2>
      {google.length > 0 && (
        <>
          <p className="fine"><b>Google categories</b> (chosen by the practice on its Google profile)</p>
          <div>{google.map((t) => chip(t, gHref(t), `g-${t}`))}</div>
        </>
      )}
      {services.length > 0 && (
        <>
          <p className="fine" style={{ marginTop: 12 }}><b>Mentioned on the practice website</b></p>
          <div>{services.map((t) => chip(TAG_LABELS[t] || t, tHref(t), `w-${t}`))}</div>
        </>
      )}
      {insurers.length > 0 && (
        <>
          <p className="fine" style={{ marginTop: 12 }}><b>Insurance names on the practice website.</b> Listed on practice website, confirm with the office.</p>
          <div>{insurers.map((t) => chip(TAG_LABELS[t] || t, tHref(t), `i-${t}`))}</div>
        </>
      )}
      {tags.length > 0 && looseEvidence(l, tags[0]).length > 0 && <p className="fine">Website tags come from reading the practice&apos;s own pages. Confirm with the office.</p>}
    </div>
  );
}
