import Link from 'next/link';

const links = [
  { href: '/cities', label: 'Cities' },
  { href: '/treatments', label: 'Treatments' },
  { href: '/services', label: 'Services' },
  { href: '/guides', label: 'Guides' },
  { href: '/statistics', label: 'Statistics' },
  { href: '/update-listing', label: 'For practices' },
];

export default function Header({ basicInfo }: { basicInfo?: { siteName?: string } }) {
  const name = basicInfo?.siteName || 'Best Dental';
  const [first, ...rest] = name.split(' ');
  return (
    <header className="bd bdh">
      <div className="w">
        <Link href="/" className="logo">{first}{rest.length ? <> <b>{rest.join(' ')}</b></> : null}</Link>
        <nav className="desk" aria-label="Main">
          {links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
        </nav>
        <details>
          <summary>Menu</summary>
          <nav aria-label="Main mobile">
            {links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          </nav>
        </details>
      </div>
    </header>
  );
}
