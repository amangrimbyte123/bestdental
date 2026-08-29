import Link from 'next/link';
import type { City } from '@/app/lib/database';

export default function Breadcrumb({ city }: { city: City }) {
  return (
    <nav className="mb-8 text-sm">
      <ol className="flex flex-wrap items-center gap-2 text-gray-600">
        <li><Link href="/" className="hover:text-black">Home</Link></li>
        <li>/</li>
        <li><Link href="/cities" className="hover:text-black">Cities</Link></li>
        <li>/</li>
        <li><Link href={`/states/${city.stateSlug}`} className="hover:text-black">{city.state}</Link></li>
        <li>/</li>
        <li className="text-black font-medium">{city.name}</li>
      </ol>
    </nav>
  );
}
