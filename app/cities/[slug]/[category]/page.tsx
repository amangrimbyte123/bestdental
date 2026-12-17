import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { CATEGORIES, INDEX_CATEGORY_PAGES, EG_CITY, EG_NAME, categoryData, fmt } from '@/app/lib/elkgrove';
import { CategoryView } from '@/app/components/bd/CategoryView';

export const dynamicParams = false;
export const revalidate = false;

interface PageProps { params: Promise<{ slug: string; category: string }> }

export async function generateStaticParams() {
  const out: { slug: string; category: string }[] = [];
  for (const c of CATEGORIES) { const d = await categoryData(c.slug); if (d && d.N > 0) out.push({ slug: EG_CITY, category: c.slug }); }
  return out;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, category } = await params;
  const d = slug === EG_CITY ? await categoryData(category) : null;
  if (!d) return { title: 'Page not found' };
  const title = `Top ${d.N} ${d.cat.noun} in ${EG_NAME}, CA`;
  return {
    title: `${title} | Ranked by Google Reviews`,
    description: `${d.members.length} ${d.members.length === 1 ? 'practice' : 'practices'} in ${EG_NAME}, CA ranked by Google rating and review count (${fmt(d.members.reduce((s, m) => s + (m.l.ratingCount || 0), 0))} reviews). Hours, phone and address for each.`,
    alternates: { canonical: `/cities/${EG_CITY}/${category}` },
    ...(INDEX_CATEGORY_PAGES ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug, category } = await params;
  if (slug !== EG_CITY) notFound();
  const d = await categoryData(category);
  if (!d || d.N === 0) notFound();
  return CategoryView({ d });
}
