import Link from 'next/link';
import type { Listing } from '@/app/lib/database';
import ListingCard from '@/app/components/bd/ListingCard';
import { hoursOf } from '@/app/lib/directory';

/** Compact weekly hours: groups consecutive days with identical hours, e.g. "Mon–Fri 8 AM–5 PM · Sat Closed". */
export function hoursLine(l: Listing): string {
  const h = hoursOf(l);
  if (!h) return '';
  const out: string[] = [];
  let i = 0;
  while (i < h.length) {
    let j = i;
    while (j + 1 < h.length && h[j + 1][1] === h[i][1]) j++;
    const a = h[i][0].slice(0, 3), b = h[j][0].slice(0, 3);
    out.push(`${i === j ? a : `${a}–${b}`} ${h[i][1]}`);
    i = j + 1;
  }
  return out.join(' · ');
}

export default function CatCard({ l, rank, eager, evidence, evLabel }: { l: Listing; rank: number; eager?: boolean; evidence?: string[]; evLabel?: string }) {
  const hl = hoursLine(l);
  const note = (
    <>
      {hl && <div className="kv">Hours: {hl}</div>}
      {l.address && <div className="kv">{l.address}</div>}
      {evidence && evidence.length > 0 && (
        <div className="kv">{evLabel || 'Listed on practice website'}: <a href={evidence[0]} rel="nofollow noopener" target="_blank">source page</a></div>
      )}
    </>
  );
  return <ListingCard l={l} rank={rank} eager={eager} note={note} />;
}
export { Link };
