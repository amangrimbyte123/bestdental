import type { MetadataRoute } from 'next';
import { getKeywords, getStates, getCities, getListings, getStats } from './lib/database';
import { getSiteUrl } from './lib/site';

/**
 * Single sitemap. Total URL count (~16k) is well under the 50,000-URL / 50MB
 * limit. If the directory grows past that, split this into `generateSitemaps()`
 * shards by type.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = await getSiteUrl();
  const stats = await getStats();
  const lastModified = String(stats.generatedAt || '2026-08-29');

  const [keywords, states, cities, listings] = await Promise.all([
    getKeywords(100000),
    getStates(1000),
    getCities(100000),
    getListings(100000),
  ]);

  const core: MetadataRoute.Sitemap = ['', '/treatments', '/cities', '/states', '/about', '/contact', '/privacy', '/terms', '/cookies'].map((p) => ({
    url: `${base}${p || '/'}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: p === '' ? 1 : 0.6,
  }));

  return [
    ...core,
    ...keywords.map((k) => ({ url: `${base}/${k.slug}`, lastModified, changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...states.map((s) => ({ url: `${base}/states/${s.slug}`, lastModified, changeFrequency: 'weekly' as const, priority: 0.7 })),
    ...cities.map((c) => ({ url: `${base}/cities/${c.slug}`, lastModified, changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...listings.map((l) => ({ url: `${base}/dentist/${l.slug}`, lastModified, changeFrequency: 'monthly' as const, priority: 0.5 })),
  ];
}
