import { getListingsByCityId, type Listing } from './database';
import { parseOpeningHours } from './format';

/** Rank score: rating pulled toward 4.3 by a prior worth 25 reviews, so 5.0 from 3 reviews does not beat 4.9 from 900. */
export const adj = (l: Listing) => ((l.rating || 0) * (l.ratingCount || 0) + 4.3 * 25) / ((l.ratingCount || 0) + 25);

export async function rankedCity(citySlug: string): Promise<Listing[]> {
  const list = await getListingsByCityId(citySlug, 100000);
  return list.slice().sort((a, b) => adj(b) - adj(a) || (b.ratingCount || 0) - (a.ratingCount || 0) || a.title.localeCompare(b.title));
}

export const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
export const digits = (s?: string | null) => (s || '').replace(/\D/g, '');
export const stateCode = (stateSlug?: string | null, state?: string | null) => (stateSlug === 'california' ? 'CA' : state || '');

export function domainOf(url?: string | null): string {
  if (!url) return '';
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
}
export function cleanUrl(url?: string | null): string {
  if (!url) return '';
  try { const u = new URL(url); return `${u.origin}${u.pathname}`.replace(/\/$/, '') || u.origin; } catch { return ''; }
}
export const typeList = (l: Listing) => (l.types || '').split(',').map((t) => t.trim()).filter(Boolean);
export const lc = (s: string) => s.toLowerCase();
export const listJoin = (a: string[]) => (a.length < 2 ? a.join('') : a.length === 2 ? a.join(' and ') : `${a.slice(0, -1).join(', ')}, and ${a[a.length - 1]}`);

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export function hoursOf(l: Listing): [string, string][] | null {
  const h = parseOpeningHours(l.openingHours);
  if (!h) return null;
  const rows = DAYS.filter((d) => h[d]).map((d) => [d, h[d]] as [string, string]);
  return rows.length ? rows : null;
}
const isOpen = (t: string) => !/^closed$/i.test(t.trim());
export const opensSaturday = (l: Listing) => !!hoursOf(l)?.some(([d, t]) => d === 'Saturday' && isOpen(t));
export const daysOpen = (l: Listing) => hoursOf(l)?.filter(([, t]) => isOpen(t)).length ?? 0;
export function weekendLine(l: Listing): string {
  const h = hoursOf(l);
  if (!h) return '';
  const open = h.filter(([d, t]) => (d === 'Saturday' || d === 'Sunday') && isOpen(t)).map(([d]) => d);
  return open.length ? `Open ${open.join(' and ')}.` : 'Closed Saturday and Sunday.';
}

export function cityStats(list: Listing[]) {
  const rated = list.filter((l) => l.rating);
  const total = list.reduce((s, l) => s + (l.ratingCount || 0), 0);
  return {
    n: list.length,
    avg: rated.length ? rated.reduce((s, l) => s + (l.rating || 0), 0) / rated.length : 0,
    total,
    top45: list.filter((l) => (l.rating || 0) >= 4.5).length,
    sat: list.filter(opensSaturday).length,
  };
}

/** The 12 facts shown in the completeness block. Only what the data really holds counts; the last four stay unconfirmed until a practice supplies them. */
export function completeness(l: Listing): [string, boolean][] {
  return [
    ['Address', !!l.address],
    ['Phone', !!l.phone],
    ['Website', !!l.website],
    ['Google rating', !!l.rating],
    ['Opening hours', !!hoursOf(l)],
    ['Photo', !!l.thumbnail],
    ['Services', typeList(l).length > 0],
    ['Practice description', !!l.description],
    ['Insurance accepted', false],
    ['Dentists on staff', false],
    ['Languages spoken', false],
    // ponytail: no owner claims exist yet, and listing.verified only means "has website + hours". Wire to approved claims when the claim queue exists.
    ['Owner verified', false],
  ];
}

export function rankIn(list: Listing[], l: Listing) { return list.findIndex((x) => x.slug === l.slug) + 1; }

/** True when a practice opens before 8 AM on at least one weekday. */
export const opensEarly = (l: Listing) =>
  hoursOf(l)?.some(([day, t]) => !/^s(at|un)/i.test(day) && /^[5-7](:\d\d)?(\s*AM|\s*[–-][^,]*AM)/i.test(t)) ?? false;
