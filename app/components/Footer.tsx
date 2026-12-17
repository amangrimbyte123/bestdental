import Link from 'next/link';
import { getBasicInfo } from '../lib/database';

export default async function Footer() {
  const info = await getBasicInfo();
  const name = info?.siteName || 'Best Dental';
  return (
    <footer className="bd bdf">
      <div className="w">
        <div className="links">
          Rankings cannot be bought.
          {' '}<Link href="/methodology">Methodology</Link>{" "}
          <Link href="/report-correction">Report a correction</Link>{" "}
          <Link href="/update-listing">For practices</Link>
        </div>
        <div className="links">
          <Link href="/about">About</Link>{" "}
          <Link href="/guides">Guides</Link>{" "}
          <Link href="/statistics">Statistics</Link>{" "}
          <Link href="/contact">Contact</Link>{" "}
          <Link href="/privacy">Privacy</Link>{" "}
          <Link href="/terms">Terms</Link>{" "}
          <Link href="/cookies">Cookies</Link>
        </div>
        <div>© {new Date().getFullYear()} {name}. California, United States.</div>
      </div>
    </footer>
  );
}
