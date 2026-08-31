import LegalPage from '../components/LegalPage';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Terms of Service | Best Dental', alternates: { canonical: '/terms' } };

export default function Terms() {
  return (
    <LegalPage title="Terms of Service">
      <p>These terms govern your use of Best Dental. They are provided as a template and should be reviewed by a qualified professional before the site goes live.</p>
      <h2>Directory, Not Advice</h2>
      <p>Best Dental is an informational directory. It does not provide dental or medical advice, does not endorse any practice, and does not book appointments. Always consult a licensed dentist for care decisions.</p>
      <h2>Accuracy of Listings</h2>
      <p>Listing information is aggregated from third-party sources and may be incomplete or out of date. Confirm all details directly with the practice. Best Dental is not liable for reliance on listing information.</p>
      <h2>Acceptable Use</h2>
      <p>Do not scrape, resell, or misuse the directory, and do not use it to send unsolicited communications to listed practices.</p>
      <h2>Changes</h2>
      <p>We may update these terms. Continued use of the site constitutes acceptance of the current version.</p>
    </LegalPage>
  );
}
