import { getListings, getCities } from './database';
import { opensSaturday } from './directory';
import { ranked } from './rank';

/** Aggregates for the home and statistics pages. Everything is computed from listings.json; nothing is typed in by hand. */
export async function computeStats() {
  const all = await getListings(100000);
  const cities = await getCities(5000);
  const nameOf = new Map(cities.map((c) => [c.slug, c.name]));
  const by = new Map<string, typeof all>();
  for (const l of all) {
    if (!l.citySlug) continue;
    const arr = by.get(l.citySlug);
    if (arr) arr.push(l); else by.set(l.citySlug, [l]);
  }
  const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  const rows = [...by.entries()]
    .map(([slug, list]) => ({
      slug,
      name: nameOf.get(slug) || list[0].city || slug,
      n: list.length,
      avg: mean(list.filter((l) => l.rating).map((l) => l.rating as number)),
      reviews: list.reduce((s, l) => s + (l.ratingCount || 0), 0),
      sat: list.filter(opensSaturday).length,
      verified: list.filter((l) => l.verified).length,
    }))
    .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
  const rated = all.filter((l) => l.rating);
  return {
    n: all.length,
    rated: rated.length,
    citiesWithPractices: rows.length,
    citiesTotal: cities.length,
    reviews: all.reduce((s, l) => s + (l.ratingCount || 0), 0),
    avg: mean(rated.map((l) => l.rating as number)),
    sat: all.filter(opensSaturday).length,
    verified: all.filter((l) => l.verified).length,
    top45: rated.filter((l) => (l.rating as number) >= 4.5).length,
    mid: rated.filter((l) => (l.rating as number) >= 4 && (l.rating as number) < 4.5).length,
    low: rated.filter((l) => (l.rating as number) < 4).length,
    rows,
    mostReviewed: all.slice().sort((a, b) => (b.ratingCount || 0) - (a.ratingCount || 0) || a.title.localeCompare(b.title)).slice(0, 10),
    topRanked: ranked(all).slice(0, 6),
  };
}
export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
