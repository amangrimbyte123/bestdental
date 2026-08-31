/** Shared formatting/parsing helpers for listing data. */

import type { Listing } from './database';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SCHEMA_DAY: Record<string, string> = {
  Monday: 'Monday', Tuesday: 'Tuesday', Wednesday: 'Wednesday', Thursday: 'Thursday',
  Friday: 'Friday', Saturday: 'Saturday', Sunday: 'Sunday',
};

export function parseOpeningHours(raw?: string | null): Record<string, string> | null {
  if (!raw) return null;
  try {
    const obj = JSON.parse(raw);
    return obj && typeof obj === 'object' ? obj : null;
  } catch {
    return null;
  }
}

/** "9 AM–5:30 PM" -> { open: "09:00", close: "17:30" }; null for Closed / 24h / unparseable. */
export function parseHoursRange(value: string): { open: string; close: string } | null {
  if (!value) return null;
  const v = value.trim();
  if (/closed/i.test(v)) return null;
  if (/24\s*hours/i.test(v)) return { open: '00:00', close: '23:59' };
  const parts = v.split(/[–—-]/).map((p) => p.trim());
  if (parts.length !== 2) return null;
  const to24 = (t: string): string | null => {
    const m = t.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/i);
    if (!m) return null;
    let h = parseInt(m[1], 10);
    const min = m[2] ? m[2] : '00';
    const mer = (m[3] || '').toUpperCase();
    if (mer === 'PM' && h !== 12) h += 12;
    if (mer === 'AM' && h === 12) h = 0;
    return `${String(h).padStart(2, '0')}:${min}`;
  };
  // handle "9–5:30 PM" where meridiem is only on the second value
  let a = parts[0];
  const b = parts[1];
  const bMer = b.match(/(AM|PM)/i);
  if (bMer && !/AM|PM/i.test(a)) a = `${a} ${bMer[1]}`;
  const open = to24(a);
  const close = to24(b);
  return open && close ? { open, close } : null;
}

export function openingHoursSchema(raw?: string | null) {
  const hours = parseOpeningHours(raw);
  if (!hours) return undefined;
  const spec: { '@type': string; dayOfWeek: string; opens: string; closes: string }[] = [];
  for (const day of DAYS) {
    const range = hours[day] ? parseHoursRange(hours[day]) : null;
    if (range) {
      spec.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: SCHEMA_DAY[day], opens: range.open, closes: range.close });
    }
  }
  return spec.length ? spec : undefined;
}

export function listingHref(listing: Pick<Listing, 'slug'>): string {
  return `/dentist/${listing.slug}`;
}

export function formatTypes(types?: string | null): string {
  if (!types) return 'Dental Practice';
  return types.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 3).join(' · ');
}
