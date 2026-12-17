import Link from 'next/link';
import type { Metadata } from 'next';
import { getBasicInfo } from '../lib/database';

export const revalidate = false;
export const metadata: Metadata = {
  title: 'Contact | Best Dental',
  description: 'Contact Best Dental with questions or listing corrections.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const info = await getBasicInfo();
  const email = info?.supportEmail || 'info@bestdentalca.com';
  return (
    <div className="bd bd-page">
      <div className="w n">
        <div className="crumb"><Link href="/">Home</Link> / Contact</div>
        <h1>Contact Best Dental</h1>
        <p className="lede">Questions, a correction to a listing, or a practice that should be added? Let us know.</p>
        <div className="box">
          <p><b>Email:</b> <a href={`mailto:${email}`}>{email}</a></p>
          <p className="fine">Best Dental is a directory. We cannot book appointments or answer clinical questions, so contact a practice directly for that. To report a wrong or outdated listing, include the practice name and city, or use <Link href="/report-correction">report a correction</Link>.</p>
        </div>
        <form className="box" action="/api/contact" method="post">
          <h2>Send a message</h2>
          <div className="hp" aria-hidden="true"><label htmlFor="c-hp">Leave this empty</label><input id="c-hp" name="company_url" tabIndex={-1} autoComplete="off" /></div>
          <label htmlFor="c-name">Your name</label>
          <input id="c-name" name="name" maxLength={100} required />
          <label htmlFor="c-email">Email</label>
          <input id="c-email" name="email" type="email" maxLength={120} required />
          <label htmlFor="c-subject">Subject</label>
          <input id="c-subject" name="subject" maxLength={150} />
          <label htmlFor="c-message">Message</label>
          <textarea id="c-message" name="message" rows={6} maxLength={2000} required />
          <br /><br />
          <button className="btn" type="submit">Send message</button>
        </form>
      </div>
    </div>
  );
}
