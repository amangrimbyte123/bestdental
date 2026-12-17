import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import ElkGroveHub, { hubModel } from '@/app/components/bd/ElkGroveHub';
import { INDEX_CATEGORY_PAGES, EG_CITY, EG_NAME } from '@/app/lib/elkgrove';

export const dynamicParams = false;
export const revalidate = false;

interface PageProps { params: Promise<{ slug: string; n: string }> }

export async function generateStaticParams() {
  const { pages } = await hubModel();
  return Array.from({ length: Math.max(0, pages - 1) }, (_, i) => ({ slug: EG_CITY, n: String(i + 2) }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { n } = await params;
  return { title: `All dentists in ${EG_NAME}, CA, page ${n}`, alternates: { canonical: `/cities/${EG_CITY}/page/${n}` }, ...(INDEX_CATEGORY_PAGES ? {} : { robots: { index: false, follow: true } }) };
}

export default async function HubPage({ params }: PageProps) {
  const { slug, n } = await params;
  const page = Number(n);
  const { pages } = await hubModel();
  if (slug !== EG_CITY || !Number.isInteger(page) || page < 2 || page > pages) notFound();
  return ElkGroveHub({ page });
}
