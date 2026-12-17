import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Thank you | Best Dental', robots: { index: false, follow: false } };

const MSG: Record<string, [string, string]> = {
  lead: ['Thanks, we have your request', 'Up to three practices in your area will contact you. If it is urgent, call a practice from the list directly.'],
  claim: ['Thanks, we have your details', 'We will check them against the practice records and email you, usually within 1 working day.'],
  invite: ['Thanks, we will invite the owner', 'We will send the owner a short note with a link to confirm the listing.'],
  correction: ['Thanks, we have your correction', 'We check every report before changing a page.'],
  'invite-only': ['Only the owner can claim a listing', 'Managers, associates and marketing agencies cannot claim a listing. Please ask the owner to complete the form, or use the "Invite them instead" form on the update page. Nothing was submitted.'],
  contact: ['Thanks, we have your message', 'We read every message and reply to the email address you gave us.'],
  error: ['We could not read that form', 'Some required details were missing or the form was sent too many times. Please go back, check the fields and try again.'],
};

export function generateStaticParams() {
  return Object.keys(MSG).map((type) => ({ type }));
}

export default async function Thanks({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const m = MSG[type];
  if (!m) notFound();
  return (
    <div className="bd bd-page">
      <div className="w n">
        <h1>{m[0]}</h1>
        <div className="notice">{m[1]}</div>
        <p><Link href="/cities">Browse cities</Link> · <Link href="/">Home</Link></p>
      </div>
    </div>
  );
}
