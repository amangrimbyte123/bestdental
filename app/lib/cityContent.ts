import data from '@/data/city-content.json';

/** Hand-written copy for /cities/<slug>. Lives outside data/generated because that folder is rebuilt on every dev/build run.
 *  Counts (24-hour, emergency, Saturday, ZIP) are not stored here: CitySections works them out from the listings. */
export interface CityContent {
  lede: string;
  /** Neighbourhoods to name in the areas block. */
  areas?: string;
  /** Slugs of nearby city pages to link. */
  nearby?: string[];
}

const cities = data.cities as Record<string, CityContent>;

export const getCityContent = (slug: string): CityContent | null => cities[slug] ?? null;
export const cityCosts = data.cost;
/** Month of the last listings refresh, shown under each city intro. Change it when the data is refreshed. */
export const cityUpdated = `Updated monthly from public Google data · Last updated ${data.updated}`;
export const cityFaq = (city: string): [string, string][] =>
  data.faq.map(({ q, a }) => [q.replaceAll('{city}', city), a.replaceAll('{city}', city)]);
