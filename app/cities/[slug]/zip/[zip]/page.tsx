import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { INDEX_CATEGORY_PAGES, EG_CITY, EG_NAME, EG_ZIPS, zipData, fmt } from '@/app/lib/elkgrove';
import { ZipView } from '@/app/components/bd/ZipView';

export const dynamicParams = false;
export const revalidate = false;

interface PageProps { params: Promise<{ slug: string; zip: string }> }

export async function generateStaticParams() {
  const out: { slug: string; zip: string }[] = [];
  for (const zip of EG_ZIPS) { const d = await zipData(zip); if (d.N > 0) out.push({ slug: EG_CITY, zip }); }
  return out;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, zip } = await params;
  if (slug !== EG_CITY || !EG_ZIPS.includes(zip)) return { title: 'Page not found' };
  const d = await zipData(zip);
  return {
    title: `Top ${d.N} Dentists in ${EG_NAME}, CA ${zip} | Ranked by Google Reviews`,
    description: `${d.all.length} dental practices in ${EG_NAME}, CA ${zip}, ranked by Google rating and review count (${fmt(d.all.reduce((s, l) => s + (l.ratingCount || 0), 0))} reviews). Hours, phone and address for each.`,
    alternates: { canonical: `/cities/${EG_CITY}/zip/${zip}` },
    ...(INDEX_CATEGORY_PAGES ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function ZipPage({ params }: PageProps) {
  const { slug, zip } = await params;
  if (slug !== EG_CITY || !EG_ZIPS.includes(zip)) notFound();
  const d = await zipData(zip);
  if (d.N === 0) notFound();
  return ZipView({ zip, top: d.top, rest: d.rest, all: d.all, N: d.N });
}
