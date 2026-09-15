import type { MetadataRoute } from 'next';
import { getKeywords, getCities, getListings, getStats, getServices } from './lib/database';
import { getSiteUrl } from './lib/site';

/**
 * Single sitemap: core pages + keyword, city and dentist URLs. Well under the
 * 50,000-URL / 50MB limit. If the directory grows past that, split this into
 * `generateSitemaps()` shards by type.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = await getSiteUrl();
  const stats = await getStats();
  const lastModified = String(stats.generatedAt || '2026-08-29');

  const [keywords, cities, listings, services] = await Promise.all([
    getKeywords(100000),
    getCities(100000),
    getListings(100000),
    getServices(),
  ]);

  const core: MetadataRoute.Sitemap = ['', '/treatments', '/services', '/cities', '/about', '/contact', '/privacy', '/terms', '/cookies'].map((p) => ({
    url: `${base}${p || '/'}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: p === '' ? 1 : 0.6,
  }));

  return [
    ...core,
    ...services.map((s) => ({ url: `${base}/services/${s.slug}`, lastModified, changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...keywords.map((k) => ({ url: `${base}/${k.slug}`, lastModified, changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...cities.map((c) => ({ url: `${base}/cities/${c.slug}`, lastModified, changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...listings.map((l) => ({ url: `${base}/dentist/${l.slug}`, lastModified, changeFrequency: 'monthly' as const, priority: 0.5 })),
  ];
}
