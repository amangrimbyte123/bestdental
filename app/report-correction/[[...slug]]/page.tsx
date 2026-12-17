import { getListingBySlug } from '@/app/lib/database';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Report a correction | Best Dental', robots: { index: false, follow: true } };

export default async function Report({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params;
  const l = slug?.[0] ? await getListingBySlug(slug[0]) : null;
  return (
    <div className="bd bd-page">
      <div className="w n">
        <div className="crumb"><Link href="/">Home</Link> / Report a correction</div>
        <h1>Report a correction</h1>
        <p className="lede">{l ? <>Something wrong on the page for <b>{l.title}</b>? Tell us what it should say.</> : 'Spotted a wrong phone number, address or opening hours? Tell us what it should say.'} We check every report before changing a page.</p>
        <form className="box" action="/api/correction" method="post">
          {l && <input type="hidden" name="listing" value={l.slug} />}
          <div className="hp" aria-hidden="true"><label htmlFor="r-hp">Leave this empty</label><input id="r-hp" name="company_url" tabIndex={-1} autoComplete="off" /></div>
          {!l && <><label htmlFor="r-page">Page address or practice name</label><input id="r-page" name="page" maxLength={200} /></>}
          <label htmlFor="r-msg">What is wrong, and what should it say?</label>
          <textarea id="r-msg" name="message" rows={5} maxLength={1000} required />
          <label htmlFor="r-email">Your email (optional, only if we need to ask a question)</label>
          <input id="r-email" name="email" type="email" maxLength={120} />
          <br />
          <button className="btn" type="submit">Send correction</button>
        </form>
      </div>
    </div>
  );
}
