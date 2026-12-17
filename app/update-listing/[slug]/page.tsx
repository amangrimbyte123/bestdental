import { getListingBySlug, getListings } from '@/app/lib/database';
import { domainOf } from '@/app/lib/directory';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';

export const dynamicParams = true;
export const revalidate = false;

interface PageProps { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getListings(100000)).map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const l = await getListingBySlug(slug);
  return { title: l ? `Update the listing for ${l.title} | Best Dental` : 'Page not found', robots: { index: false, follow: true } };
}

export default async function UpdateListing({ params }: PageProps) {
  const { slug } = await params;
  const l = await getListingBySlug(slug);
  if (!l) notFound();
  const dom = domainOf(l.website);
  const hp = (id: string) => (
    <div className="hp" aria-hidden="true"><label htmlFor={id}>Leave this empty</label><input id={id} name="company_url" tabIndex={-1} autoComplete="off" /></div>
  );
  return (
    <div className="bd bd-page">
      <div className="w n">
        <div className="crumb"><Link href="/">Home</Link> / <Link href={`/dentist/${l.slug}`}>{l.title}</Link> / Update listing</div>
        <h1>Update your practice listing, free</h1>
        <p className="lede">We encourage practice owners and decision-makers to fill this in: the dentist who owns the practice, or whoever makes the final call on how it appears to patients. Marketing agencies and SEO teams cannot claim a listing. If you work for an agency, please ask the owner to complete this page, or use the invite form below. Updating lets you confirm your hours, insurance, services and photos. It does not change your position in the list, and nobody can pay to rank higher.</p>
        <div className="box"><b>Updating:</b> {l.title}, {l.address}<br /><Link href="/update-listing" style={{ fontSize: 13 }}>Not your practice? Search again</Link></div>

        <form className="box" action="/api/claim" method="post">
          <h2>1. Tell us who you are</h2>
          <input type="hidden" name="listing" value={l.slug} />
          {hp('claim-hp')}
          <label htmlFor="c-name">Your name</label>
          <input id="c-name" name="name" placeholder="Dr. Jane Smith" required maxLength={100} />
          <label htmlFor="c-role">Your role at the practice</label>
          <select id="c-role" name="role" required defaultValue="owner">
            <option value="owner">Owner or dentist-owner</option>
            <option value="associate">Associate dentist</option>
            <option value="manager">Practice manager or front desk</option>
            <option value="agency">I work for a marketing agency</option>
          </select>
          <p className="fine">Only owners and dentist-owners can claim. For other roles, use the invite form in step 2b.</p>
          <label htmlFor="c-email">Work email{dom ? ` (at your practice's website)` : ''}</label>
          <input id="c-email" name="email" type="email" placeholder={dom ? `jane@${dom}` : 'jane@yourpractice.com'} required maxLength={120} />
          <label htmlFor="c-mobile">Mobile (for a one-time code)</label>
          <input id="c-mobile" name="mobile" type="tel" placeholder="(619) 555-0123" maxLength={30} />
          <label className="check"><input type="checkbox" name="consent" required /><span>I am the owner of this practice and agree that {`Best Dental`} may contact me about this listing. <Link href="/privacy">Privacy</Link></span></label>
          <br />
          <button className="btn" type="submit">Send my verification</button>
        </form>

        <div className="box">
          <h2>2. We confirm you own it (usually within 1 working day)</h2>
          <p>We need any two of these three checks:</p>
          <table><tbody>
            <tr><td><b>Email at your practice&apos;s domain</b></td><td>We send a link to an address like you@{dom || 'yourpractice.com'}. Gmail or Yahoo addresses skip this check.</td></tr>
            <tr><td><b>Name matches public records</b></td><td>Your name must match the authorized official on the practice&apos;s federal NPI record, or the licensed dentist at that address. We look this up, so you do not need to type anything extra.</td></tr>
            <tr><td><b>Code to the listed phone</b></td><td>A 6-digit code is sent by text or call to the practice number shown on the listing{l.phone ? `: ${l.phone}` : ''}.</td></tr>
          </tbody></table>
        </div>

        <form className="box" action="/api/invite" method="post">
          <h2>2b. Not the owner? Invite them instead</h2>
          <p>Office managers, associates and marketing agencies cannot claim a listing. Send the owner a short invite and we handle the rest.</p>
          <input type="hidden" name="listing" value={l.slug} />
          {hp('invite-hp')}
          <label htmlFor="i-you">Your name</label>
          <input id="i-you" name="your_name" required maxLength={100} />
          <label htmlFor="i-role">Your role</label>
          <select id="i-role" name="your_role" required defaultValue="manager">
            <option value="associate">Associate dentist</option>
            <option value="manager">Practice manager or front desk</option>
            <option value="agency">Marketing agency</option>
          </select>
          <label htmlFor="i-owner">Owner&apos;s name</label>
          <input id="i-owner" name="owner_name" required maxLength={100} />
          <label htmlFor="i-email">Owner&apos;s email</label>
          <input id="i-email" name="owner_email" type="email" placeholder="owner@practice.com" required maxLength={120} />
          <br />
          <button className="btn o" type="submit">Send the owner an invite</button>
        </form>

        <div className="box">
          <h2>3. After you are verified</h2>
          <p><b>Free:</b> an owner-verified badge, editing of hours, insurance, services, languages and photos, answers in the &quot;what patients ask&quot; section, and a monthly report of how many people viewed your page and tapped call or directions.</p>
          <p><b>Optional, paid:</b> a labeled Featured slot above the ranked list in your city. It never changes your rank or your rating, and slots per city are limited. The price is shown only after you are verified.</p>
        </div>
      </div>
    </div>
  );
}
