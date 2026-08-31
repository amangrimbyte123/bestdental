import Link from 'next/link';
import LegalPage from '../components/LegalPage';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Privacy Policy | Best Dental', alternates: { canonical: '/privacy' } };

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy">
      <p>This policy explains what information Best Dental collects and how it is used. It is provided as a template and should be reviewed by a qualified professional before the site goes live.</p>
      <h2>Information We Collect</h2>
      <p>Best Dental is a directory of publicly listed dental practices. We do not require an account to browse. If you email us or use the contact form, we receive the information you provide (name, email address, message).</p>
      <h2>Analytics and Cookies</h2>
      <p>We may use privacy-respecting analytics to understand aggregate traffic. See our <Link href="/cookies">Cookie Policy</Link> for details.</p>
      <h2>Practice Listings</h2>
      <p>Business information shown in listings — name, address, phone, website, rating and hours — is aggregated from public sources. It is not personal data about you.</p>
      <h2>Your Choices</h2>
      <p>To request removal of a message you sent us, or to ask a question about this policy, email the address in the site footer.</p>
    </LegalPage>
  );
}
