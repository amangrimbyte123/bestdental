import Link from 'next/link';
import Image from 'next/image';
import { getBasicInfo, getTopics, getStates } from '../lib/database';

export default async function Footer() {
  const basicInfo = await getBasicInfo();
  const topics = (await getTopics()).slice(0, 6);
  const states = (await getStates(8));

  const siteName = basicInfo?.siteName || 'BestDental';
  const tagline = basicInfo?.tagline || 'Find a trusted dentist near you.';
  const supportEmail = basicInfo?.supportEmail || 'hello@bestdental.example.com';
  const businessAddress = basicInfo?.businessAddress || 'California, United States';
  const footerText = basicInfo?.footerText || `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`;
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const logo = basicInfo?.logo || '';
  const logoMark = basicInfo?.logoMark || '';

  const quickLinks = [
    { href: '/', label: 'Home' },
    { href: '/treatments', label: 'Treatments' },
    { href: '/cities', label: 'Cities' },
    { href: '/states', label: 'States' },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
  ];

  const legalLinks = [
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms of Service' },
    { href: '/cookies', label: 'Cookie Policy' },
  ];

  return (
    <footer className="bg-gray-900 text-white mt-auto">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          <div>
            <Link href="/" className="inline-flex items-center gap-2 mb-4">
              {logo ? (
                <Image src={logo} alt={siteName} width={200} height={48} className="object-contain" unoptimized style={{ maxHeight: '48px', width: 'auto' }} />
              ) : logoMark ? (
                <Image src={logoMark} alt="" width={40} height={40} className="h-9 w-9 object-contain" unoptimized />
              ) : (
                <span className="h-9 w-9 rounded-lg flex items-center justify-center text-white font-bold" style={{ backgroundColor: primaryColor }}>{siteName.charAt(0)}</span>
              )}
              <span className="text-xl font-bold">{siteName}</span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed">{tagline}</p>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Browse</h4>
            <ul className="space-y-3">
              {quickLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-gray-400 hover:text-white transition-colors text-sm">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Popular treatments</h4>
            <ul className="space-y-3">
              {topics.map((t) => (
                <li key={t.slug}>
                  <Link href={`/${t.slug}`} className="text-gray-400 hover:text-white transition-colors text-sm">{t.topic}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Top states</h4>
            <ul className="space-y-3">
              {states.map((s) => (
                <li key={s.slug}>
                  <Link href={`/states/${s.slug}`} className="text-gray-400 hover:text-white transition-colors text-sm">{s.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-gray-800 grid gap-4 md:flex md:items-center md:justify-between">
          <a href={`mailto:${supportEmail}`} className="text-gray-400 hover:text-white text-sm">{supportEmail}</a>
          <span className="text-gray-500 text-sm">{businessAddress}</span>
        </div>
      </div>

      <div className="border-t border-gray-800">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-400 text-sm text-center md:text-left">{footerText}</p>
          <div className="flex flex-wrap justify-center gap-4 md:gap-6">
            {legalLinks.map((l) => (
              <Link key={l.href} href={l.href} className="text-gray-400 hover:text-white transition-colors text-sm">{l.label}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
