import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Listing } from '@/app/lib/database';
import { digits, hoursOf, opensSaturday, typeList } from '@/app/lib/directory';

export function VerifiedTag({ l }: { l: Listing }) {
  // verified = website and opening hours are on file. It does not mean the owner has confirmed the page.
  return l.verified ? <span className="tag v" title="Website and opening hours are on file for this practice">Verified details</span> : null;
}

export default function ListingCard({ l, rank, eager, showCity, note }: { l: Listing; rank: number; eager?: boolean; showCity?: boolean; note?: ReactNode }) {
  const h = hoursOf(l);
  const street = (l.address || '').split(',')[0];
  return (
    <div className="card">
      <Link href={`/dentist/${l.slug}`}>
        {l.thumbnail ? /* eslint-disable-next-line @next/next/no-img-element */ <img className="ph" src={l.thumbnail} alt={`${l.title} exterior`} loading={eager ? 'eager' : 'lazy'} width={150} height={110} /> : <div className="ph" />}
      </Link>
      <div>
        <span className="rank">#{rank}</span>
        <h3><Link href={`/dentist/${l.slug}`}>{l.title}</Link></h3>
        {l.rating ? <span className="rt">{l.rating.toFixed(1)} ★ <small>({(l.ratingCount || 0).toLocaleString('en-US')} Google reviews)</small></span> : null}
        <div className="kv"><b>{street}{showCity && l.city ? `, ${l.city}` : ''}</b>{l.phone ? ` · ${l.phone}` : ''}</div>
        {note ?? (h && <div className="kv">{h[0][0]}: <b>{h[0][1]}</b> · {opensSaturday(l) ? 'Open Saturday' : 'Closed Saturday'}</div>)}
        <div>{typeList(l).slice(0, 4).map((t) => <span className="tag" key={t}>{t}</span>)}<VerifiedTag l={l} /></div>
        <div className="act">{l.phone && <a href={`tel:${digits(l.phone)}`}>Call</a>}<Link href={`/dentist/${l.slug}`}>Reviews, hours &amp; details</Link></div>
      </div>
    </div>
  );
}
