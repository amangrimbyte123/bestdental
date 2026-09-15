'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import Image from 'next/image';

interface HeaderProps {
  basicInfo?: {
    siteName?: string;
    logo?: string;
    logoMark?: string;
    logoAlt?: string;
    primaryColor?: string;
    secondaryColor?: string;
  };
}

export default function Header({ basicInfo }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const siteName = basicInfo?.siteName || 'Best Dental';
  const logo = basicInfo?.logo || '';
  const logoMark = basicInfo?.logoMark || '';
  const logoAlt = basicInfo?.logoAlt || `${siteName} logo`;
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/services', label: 'Services' },
    { href: '/treatments', label: 'Treatments' },
    { href: '/cities', label: 'Cities' },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-200/50'
          : 'bg-white/85 backdrop-blur-sm border-b border-gray-200'
      }`}
    >
      <div className="container mx-auto px-4 lg:px-6 max-w-7xl">
        <div className="flex items-center justify-between h-[72px]">
          <Link href="/" className="flex items-center gap-2 group flex-shrink-0 h-full">
            {logo ? (
              <div className="relative flex items-center h-full py-2">
                <Image src={logo} alt={logoAlt} width={320} height={64} className="object-contain object-left" priority unoptimized style={{ height: '100%', width: 'auto', maxHeight: '48px' }} />
              </div>
            ) : (
              <>
                {logoMark ? (
                  <Image src={logoMark} alt={logoAlt} width={40} height={40} className="h-9 w-9 object-contain" priority unoptimized />
                ) : (
                  <span className="h-9 w-9 rounded-lg flex items-center justify-center text-white font-bold text-lg" style={{ backgroundColor: primaryColor }}>
                    {siteName.charAt(0)}
                  </span>
                )}
                <span className="text-xl font-extrabold tracking-tight" style={{ color: primaryColor }}>{siteName}</span>
              </>
            )}
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} className="relative px-3 py-2 text-sm font-medium text-gray-700 hover:text-black transition-colors group">
                {link.label}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 transition-all duration-300 group-hover:w-full" style={{ backgroundColor: secondaryColor }} />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <Link href="/cities" className="hidden md:flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-white shadow-md hover:shadow-lg transform hover:scale-105 transition-all" style={{ backgroundColor: secondaryColor }}>
              Find a Dentist
            </Link>
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="md:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100" aria-label="Toggle menu">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isMobileMenuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
              </svg>
            </button>
          </div>
        </div>

        <div className={`md:hidden overflow-hidden transition-all duration-300 ${isMobileMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
          <nav className="py-4 space-y-2 border-t border-gray-200 mt-2">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 text-gray-700 hover:text-black hover:bg-gray-50 rounded-lg transition-colors font-medium">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
