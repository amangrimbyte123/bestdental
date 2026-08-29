import LegalPage from '../components/LegalPage';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Terms of Service | BestDental', alternates: { canonical: '/terms' } };

export default function Terms() {
  return (
    <LegalPage title="Terms of Service">
      <p>These terms govern your use of BestDental. They are provided as a template and should be reviewed by a qualified professional before the site goes live.</p>
      <h2>Directory, not advice</h2>
      <p>BestDental is an informational directory. It does not provide dental or medical advice, does not endorse any practice, and does not book appointments. Always consult a licensed dentist for care decisions.</p>
      <h2>Accuracy of listings</h2>
      <p>Listing information is aggregated from third-party sources and may be incomplete or out of date. Confirm all details directly with the practice. BestDental is not liable for reliance on listing information.</p>
      <h2>Acceptable use</h2>
      <p>Do not scrape, resell, or misuse the directory, and do not use it to send unsolicited communications to listed practices.</p>
      <h2>Changes</h2>
      <p>We may update these terms. Continued use of the site constitutes acceptance of the current version.</p>
    </LegalPage>
  );
}
