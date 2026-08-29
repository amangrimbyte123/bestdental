import LegalPage from '../components/LegalPage';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Cookie Policy | BestDental', alternates: { canonical: '/cookies' } };

export default function Cookies() {
  return (
    <LegalPage title="Cookie Policy">
      <p>This policy explains how BestDental uses cookies and similar technologies. It is provided as a template and should be reviewed before the site goes live.</p>
      <h2>Essential cookies</h2>
      <p>The site may set a small number of cookies required for basic functionality, such as remembering interface preferences.</p>
      <h2>Analytics</h2>
      <p>If analytics are enabled, they may set cookies to measure aggregate, anonymized traffic. No personal profiles are built.</p>
      <h2>Managing cookies</h2>
      <p>You can block or delete cookies in your browser settings. Essential functionality may be affected.</p>
    </LegalPage>
  );
}
